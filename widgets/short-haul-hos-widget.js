/**
 * EXSPEEDITE FMCSA 150 Air-Mile Short-Haul HOS & Yard Spotter Eligibility Checker Widget
 * Zero external dependencies, Shadow DOM isolated dark-glassmorphism HUD.
 * Evaluates 49 CFR § 395.1(e)(1) short-haul exemption, 8-in-30 ELD trigger, and 53' drop-trailer yard spotter rules.
 * Usage:
 *   <div data-exspeedite-widget="short-haul-hos"></div>
 *   <script src="https://exspeedite.com/widgets/short-haul-hos-widget.js" defer></script>
 */
(function () {
  "use strict";

  var STATUTE_PER_AIR_MILE = 1.15077945;

  var PRESETS = {
    dropShuttle: {
      airMiles: 95,
      dutyHours: 11.5,
      driveHours: 8.5,
      exceedDays30: 2,
      sameLoc: "yes",
      opMode: "shorthaul"
    },
    yardSpotter: {
      airMiles: 2,
      dutyHours: 12.0,
      driveHours: 4.0,
      exceedDays30: 0,
      sameLoc: "yes",
      opMode: "yardPrivate"
    },
    eldTrigger: {
      airMiles: 165,
      dutyHours: 14.5,
      driveHours: 10.5,
      exceedDays30: 9,
      sameLoc: "yes",
      opMode: "shorthaul"
    }
  };

  function round1(n) {
    return Math.round((n + Number.EPSILON) * 10) / 10;
  }

  function evaluateShortHaul(s) {
    var airMiles = Math.max(0, s.airMiles);
    var statuteMiles = round1(airMiles * STATUTE_PER_AIR_MILE);
    var dutyHours = Math.max(0, s.dutyHours);
    var driveHours = Math.max(0, s.driveHours);
    var exceedDays30 = Math.max(0, Math.round(s.exceedDays30));
    var sameLoc = s.sameLoc === "yes";
    var opMode = s.opMode || "shorthaul";

    var withinRadius = airMiles <= 150;
    var withinDuty = dutyHours <= 14;
    var withinDrive = driveHours <= 11;
    var eldCushion = Math.max(0, 8 - exceedDays30);
    var dutyBuffer = round1(14 - dutyHours);

    var violations = [];
    if (!withinRadius) violations.push("Exceeds 150 air-mile radius (" + airMiles + " air-mi / " + statuteMiles + " statute mi).");
    if (!withinDuty) violations.push("Exceeds 14-hour consecutive duty window (" + dutyHours + " hrs).");
    if (!withinDrive) violations.push("Exceeds 11-hour maximum driving limit (" + driveHours + " hrs).");
    if (!sameLoc) violations.push("Driver does not return to the same normal work reporting location.");

    var status = "SHORT-HAUL EXEMPT";
    var pillClass = "pill-CLEAR";
    var barClass = "CLEAR";
    var headline = "Qualifies under 49 CFR § 395.1(e)(1) — timecard record allowed, no ELD/RODS required today.";

    if (opMode === "yardPrivate" && withinDuty && sameLoc) {
      status = "YARD SPOTTER EXEMPT";
      pillClass = "pill-CLEAR";
      barClass = "CLEAR";
      headline = "Private-property yard spotter moves are non-public-roadway operations (On-Duty Not Driving / Yard Move category).";
    } else if (!withinDrive) {
      status = "HOS DRIVE VIOLATION";
      pillClass = "pill-FLAG";
      barClass = "FLAG";
      headline = "Driving time (" + driveHours + "h) exceeds the 11-hour FMCSA federal limit — stop dispatch immediately.";
    } else if (exceedDays30 > 8) {
      status = "ELD MANDATORY";
      pillClass = "pill-FLAG";
      barClass = "FLAG";
      headline = exceedDays30 + " non-qualifying days in 30 days exceeds the 8-in-30 threshold (49 CFR § 395.8) — ELD required.";
    } else if (violations.length > 0) {
      status = "RODS REQUIRED TODAY";
      pillClass = "pill-WARN";
      barClass = "WARN";
      headline = "Driver exits short-haul exemption today (" + violations.length + " rule exceeded) — log RODS today (" + eldCushion + " of 8 days left before ELD mandate).";
    }

    var alerts = [];
    if (violations.length > 0 && opMode !== "yardPrivate") {
      alerts.push({
        code: "CFR_395_1_E_1_EXIT",
        sev: exceedDays30 > 8 || !withinDrive ? "FLAG" : "WARN",
        msg: violations.join(" ")
      });
    }
    if (opMode === "yardPublic") {
      alerts.push({
        code: "PUBLIC_ROAD_SHUTTLE_RULE",
        sev: "INFO",
        msg: "Shuttle moves crossing public streets between 53' drop-trailer lots require CMV timecard or ELD tracking under 49 CFR § 395.1(e)(1)."
      });
    } else if (opMode === "yardPrivate") {
      alerts.push({
        code: "PRIVATE_YARD_SPOTTER_NOTE",
        sev: "INFO",
        msg: "Private-property yard jockeys stay off public highways; log total shift hours if the driver later operates a CMV on public roads."
      });
    } else {
      alerts.push({
        code: "AIR_MILE_CONVERSION",
        sev: "INFO",
        msg: "150 air-miles = 172.6 statute miles straight-line radius. Your " + airMiles + " air-mi radius equals " + statuteMiles + " statute miles."
      });
    }

    var steps = [
      { n: 1, label: "49 CFR § 395.1(e)(1) 150 Air-Mile Geofence Check", status: withinRadius ? airMiles + " / 150 AIR-MI PASS" : airMiles + " AIR-MI EXCEEDED" },
      { n: 2, label: "14-Hour Consecutive Duty & 11-Hour Drive Gate", status: withinDuty && withinDrive ? dutyHours + "h / " + driveHours + "h PASS" : "LIMIT EXCEEDED" },
      { n: 3, label: "Rolling 8-in-30 Day ELD Mandate Counter", status: exceedDays30 + " / 8 DAYS USED (" + eldCushion + " LEFT)" },
      { n: 4, label: "53' Drop-Trailer Pool & Yard Spotter Staging", status: opMode === "yardPrivate" ? "PRIVATE YARD POOL" : "SHUTTLE / DROP READY" },
      { n: 5, label: "EXSPEEDITE Live ELD & Timecard Audit Trail", status: "SAMSARA / MOTIVE / GEOTAB" }
    ];

    return {
      statuteMiles: statuteMiles,
      dutyBuffer: dutyBuffer,
      eldCushion: eldCushion,
      exceedDays30: exceedDays30,
      status: status,
      pillClass: pillClass,
      barClass: barClass,
      headline: headline,
      alerts: alerts,
      steps: steps
    };
  }

  function buildStyles() {
    return [
      ":host { display: block; width: 100%; max-width: 740px; font-family: 'Manrope', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #f8fafc; }",
      "* { box-sizing: border-box; }",
      ".card { background: linear-gradient(180deg, #0b1326 0%, #050a14 100%); border: 1px solid rgba(56, 189, 248, 0.42); border-radius: 14px; padding: 20px; box-shadow: 0 18px 44px rgba(0, 0, 0, 0.48); }",
      ".head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: 12px; border-bottom: 1px solid #1e293b; margin-bottom: 12px; }",
      ".kicker { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: #38bdf8; }",
      ".title { font-size: 17px; font-weight: 800; color: #f8fafc; margin: 2px 0 0; }",
      ".presets { display: flex; flex-wrap: wrap; gap: 6px; }",
      ".pre-btn { background: #0f172a; color: #cbd5e1; border: 1px solid #334155; border-radius: 7px; padding: 5px 9px; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 10.5px; font-weight: 600; cursor: pointer; }",
      ".pre-btn:hover, .pre-btn.active { border-color: #38bdf8; color: #f8fafc; background: rgba(56, 189, 248, 0.12); }",
      ".grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-bottom: 8px; }",
      "@media (max-width: 620px) { .grid-3 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }",
      "label.fld { display: block; font-size: 11px; font-weight: 600; color: #94a3b8; margin-bottom: 3px; }",
      "input[type='number'], select { width: 100%; background: #020617; color: #f8fafc; border: 1px solid #334155; border-radius: 7px; padding: 6px 8px; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 12px; }",
      "input[type='number']:focus, select:focus { outline: none; border-color: #38bdf8; }",
      ".status-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding: 11px 14px; border-radius: 10px; margin: 10px 0; border: 1px solid #1e293b; background: #030712; }",
      ".status-bar.CLEAR { border-color: rgba(52, 211, 153, 0.55); background: rgba(16, 185, 129, 0.09); }",
      ".status-bar.WARN { border-color: rgba(251, 191, 36, 0.6); background: rgba(245, 158, 11, 0.10); }",
      ".status-bar.FLAG { border-color: rgba(248, 113, 113, 0.62); background: rgba(248, 113, 113, 0.11); }",
      ".pill { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 999px; }",
      ".pill-CLEAR { background: rgba(16, 185, 129, 0.2); color: #34d399; border: 1px solid #34d399; }",
      ".pill-WARN { background: rgba(245, 158, 11, 0.2); color: #fbbf24; border: 1px solid #fbbf24; }",
      ".pill-FLAG { background: rgba(248, 113, 113, 0.22); color: #f87171; border: 1px solid #f87171; }",
      ".kpi-row { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin-bottom: 10px; }",
      "@media (max-width: 620px) { .kpi-row { grid-template-columns: repeat(2, minmax(0, 1fr)); } }",
      ".kpi { background: #020617; border: 1px solid #1e293b; border-radius: 9px; padding: 9px 10px; }",
      ".kpi-k { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 10px; color: #94a3b8; text-transform: uppercase; }",
      ".kpi-v { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 15px; font-weight: 800; margin-top: 2px; color: #f8fafc; }",
      ".alert-list { margin: 0 0 10px; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px; }",
      ".alert-item { font-size: 11.5px; padding: 7px 10px; border-radius: 8px; background: rgba(56, 189, 248, 0.10); border: 1px solid rgba(56, 189, 248, 0.35); color: #e0f2fe; }",
      ".alert-item.WARN { background: rgba(245, 158, 11, 0.12); border-color: rgba(251, 191, 36, 0.45); color: #fef3c7; }",
      ".alert-item.FLAG { background: rgba(248, 113, 113, 0.12); border-color: rgba(248, 113, 113, 0.45); color: #fecaca; }",
      ".alert-item code { color: #38bdf8; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-weight: 700; }",
      ".alert-item.WARN code, .alert-item.FLAG code { color: #fbbf24; }",
      ".pkt-box { background: rgba(15, 23, 42, 0.82); border: 1px solid #1e293b; border-radius: 9px; padding: 10px 12px; }",
      ".pkt-hdr { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 10.5px; font-weight: 700; color: #38bdf8; margin-bottom: 6px; text-transform: uppercase; }",
      ".pkt-row { display: flex; justify-content: space-between; gap: 8px; font-size: 11.5px; padding: 4px 0; border-bottom: 1px solid rgba(30, 41, 59, 0.7); }",
      ".pkt-row:last-child { border-bottom: none; }",
      ".pkt-st { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 10.5px; color: #34d399; font-weight: 700; text-align: right; }",
      ".foot { margin-top: 12px; padding-top: 10px; border-top: 1px solid #1e293b; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px; font-size: 11.5px; color: #94a3b8; }",
      ".foot a { color: #38bdf8; text-decoration: none; font-weight: 700; }",
      ".foot a:hover { text-decoration: underline; }"
    ].join("\n");
  }

  function mountWidget(host) {
    if (!host || host.getAttribute("data-exp-mounted") === "1") return;
    host.setAttribute("data-exp-mounted", "1");

    var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
    root.innerHTML =
      "<style>" + buildStyles() + "</style>" +
      '<div class="card" role="region" aria-label="EXSPEEDITE FMCSA 150 Air-Mile Short-Haul HOS and Yard Spotter Eligibility Checker">' +
      '  <div class="head">' +
      '    <div>' +
      '      <div class="kicker">EXSPEEDITE Short-Haul &amp; 53&prime; Drop-Trailer Suite &middot; 49 CFR &sect; 395.1(e)(1)</div>' +
      '      <div class="title">FMCSA 150 Air-Mile Short-Haul HOS &amp; Yard Spotter Checker</div>' +
      '    </div>' +
      '    <div class="presets">' +
      '      <button type="button" class="pre-btn active" data-pre="dropShuttle">53&prime; Drop Shuttle</button>' +
      '      <button type="button" class="pre-btn" data-pre="yardSpotter">Yard Spotter</button>' +
      '      <button type="button" class="pre-btn" data-pre="eldTrigger">ELD Trigger (9/30d)</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="grid-3">' +
      '    <div><label class="fld" for="s-air">Air-Mile Radius (max 150)</label><input id="s-air" type="number" min="0" step="5" value="95"></div>' +
      '    <div><label class="fld" for="s-duty">Shift Duty Window (hrs)</label><input id="s-duty" type="number" min="0" step="0.5" value="11.5"></div>' +
      '    <div><label class="fld" for="s-drv">Driving Time (hrs)</label><input id="s-drv" type="number" min="0" step="0.5" value="8.5"></div>' +
      '  </div>' +
      '  <div class="grid-3">' +
      '    <div><label class="fld" for="s-exc">Exceed Days in 30d (max 8)</label><input id="s-exc" type="number" min="0" max="30" step="1" value="2"></div>' +
      '    <div><label class="fld" for="s-loc">Same Reporting Terminal?</label><select id="s-loc"><option value="yes">Yes — Same Location</option><option value="no">No — Away Overnight</option></select></div>' +
      '    <div><label class="fld" for="s-mode">Operation Type</label><select id="s-mode"><option value="shorthaul">150 Air-Mile Short-Haul</option><option value="yardPrivate">Private Yard Spotter</option><option value="yardPublic">Public-Road Drop Shuttle</option></select></div>' +
      '  </div>' +
      '  <div id="status-bar" class="status-bar CLEAR">' +
      '    <div><span id="status-pill" class="pill pill-CLEAR">SHORT-HAUL EXEMPT</span> <strong id="status-msg" style="margin-left:8px;font-size:12.5px;"></strong></div>' +
      '    <span id="status-tag" style="font-family:\'IBM Plex Mono\',monospace;font-size:11px;color:#38bdf8;"></span>' +
      '  </div>' +
      '  <div class="kpi-row">' +
      '    <div class="kpi"><div class="kpi-k">Statute Mi Equiv.</div><div class="kpi-v" id="k-stat" style="color:#38bdf8;">109.3 mi</div></div>' +
      '    <div class="kpi"><div class="kpi-k">14h Duty Buffer</div><div class="kpi-v" id="k-buf" style="color:#34d399;">+2.5 hrs</div></div>' +
      '    <div class="kpi"><div class="kpi-k">8-in-30 ELD Cushion</div><div class="kpi-v" id="k-eld" style="color:#34d399;">6 days left</div></div>' +
      '    <div class="kpi"><div class="kpi-k">CFR Rule Status</div><div class="kpi-v" id="k-cfr">395.1(e)(1)</div></div>' +
      '  </div>' +
      '  <ul class="alert-list" id="out-alerts"></ul>' +
      '  <div class="pkt-box">' +
      '    <div class="pkt-hdr">EXSPEEDITE Short-Haul, Drop-Trailer Pool &amp; Yard Spotter Checklist</div>' +
      '    <div id="out-steps"></div>' +
      '  </div>' +
      '  <div class="foot">' +
      '    <span>Short-Haul Timecards &middot; 53&prime; Drop Pools &middot; Yard Spotter Dispatch</span>' +
      '    <span><a href="https://exspeedite.com/trailer-yard-inventory-staging-tracker" target="_blank" rel="noopener">Powered by EXSPEEDITE TMS &mdash; Carrier-Built Since 2008</a></span>' +
      '  </div>' +
      "</div>";

    var $ = function (id) { return root.getElementById(id); };

    function setActiveButton(key) {
      var btns = root.querySelectorAll(".pre-btn");
      for (var i = 0; i < btns.length; i++) {
        if (key && btns[i].getAttribute("data-pre") === key) {
          btns[i].classList.add("active");
        } else {
          btns[i].classList.remove("active");
        }
      }
    }

    function readState() {
      return {
        airMiles: Math.max(0, parseFloat($("s-air").value) || 0),
        dutyHours: Math.max(0, parseFloat($("s-duty").value) || 0),
        driveHours: Math.max(0, parseFloat($("s-drv").value) || 0),
        exceedDays30: Math.max(0, parseFloat($("s-exc").value) || 0),
        sameLoc: $("s-loc").value,
        opMode: $("s-mode").value
      };
    }

    function render() {
      var res = evaluateShortHaul(readState());
      $("status-bar").className = "status-bar " + res.barClass;
      $("status-pill").className = "pill " + res.pillClass;
      $("status-pill").textContent = res.status;
      $("status-msg").textContent = res.headline;
      $("status-tag").textContent = res.statuteMiles + " STATUTE MI";

      $("k-stat").textContent = res.statuteMiles + " mi";
      $("k-buf").textContent = (res.dutyBuffer >= 0 ? "+" : "") + res.dutyBuffer + " hrs";
      $("k-buf").style.color = res.dutyBuffer >= 0 ? "#34d399" : "#f87171";
      $("k-eld").textContent = res.eldCushion + " days left";
      $("k-eld").style.color = res.exceedDays30 > 8 ? "#f87171" : res.eldCushion <= 2 ? "#fbbf24" : "#34d399";
      $("k-cfr").textContent = res.exceedDays30 > 8 ? "ELD REQ" : "395.1(e)(1)";

      $("out-alerts").innerHTML = res.alerts.map(function (a) {
        return '<li class="alert-item ' + a.sev + '"><code>' + a.code + '</code> &mdash; ' + a.msg + "</li>";
      }).join("");

      $("out-steps").innerHTML = res.steps.map(function (st) {
        return '<div class="pkt-row"><span>' + st.n + ". " + st.label + '</span><span class="pkt-st">' + st.status + "</span></div>";
      }).join("");
    }

    function applyPreset(key) {
      var p = PRESETS[key];
      if (!p) return;
      setActiveButton(key);
      $("s-air").value = String(p.airMiles);
      $("s-duty").value = String(p.dutyHours);
      $("s-drv").value = String(p.driveHours);
      $("s-exc").value = String(p.exceedDays30);
      $("s-loc").value = p.sameLoc;
      $("s-mode").value = p.opMode;
      render();
    }

    ["s-air", "s-duty", "s-drv", "s-exc"].forEach(function (id) {
      $(id).addEventListener("input", function () {
        setActiveButton(null);
        render();
      });
    });
    ["s-loc", "s-mode"].forEach(function (id) {
      $(id).addEventListener("change", function () {
        setActiveButton(null);
        render();
      });
    });

    var preBtns = root.querySelectorAll(".pre-btn");
    for (var i = 0; i < preBtns.length; i++) {
      preBtns[i].addEventListener("click", function () {
        applyPreset(this.getAttribute("data-pre"));
      });
    }

    applyPreset("dropShuttle");
  }

  function initAll() {
    var nodes = document.querySelectorAll('[data-exspeedite-widget="short-haul-hos"], #exspeedite-short-haul-hos-widget');
    for (var i = 0; i < nodes.length; i++) {
      mountWidget(nodes[i]);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
})();
