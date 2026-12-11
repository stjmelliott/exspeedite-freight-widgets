/**
 * EXSPEEDITE Reefer Pre-Cool, Cold-Storage Detention & Lumper Recovery Calculator Widget
 * Zero external dependencies, Shadow DOM isolated dark-glassmorphism HUD.
 * Quantifies monthly and annual cold-chain detention & lumper recovery via CheckPoint GPS Proof Packets.
 * Usage:
 *   <div data-exspeedite-widget="reefer-detention-lumper"></div>
 *   <script src="https://exspeedite.com/widgets/reefer-detention-lumper-widget.js" defer></script>
 */
(function () {
  "use strict";

  var PRESETS = {
    coldStorage: {
      loadsPerMo: 90,
      dwellHrs: 1.5,
      detRate: 95,
      lumperPerLoad: 45
    },
    groceryDc: {
      loadsPerMo: 180,
      dwellHrs: 2.0,
      detRate: 100,
      lumperPerLoad: 65
    },
    pharmaTemp: {
      loadsPerMo: 55,
      dwellHrs: 1.2,
      detRate: 110,
      lumperPerLoad: 35
    }
  };

  function round2(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  function fmtMoney(n) {
    var v = isFinite(n) ? n : 0;
    return "$" + Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function evaluateReefer(s) {
    var loads = Math.max(0, Math.round(s.loadsPerMo));
    var dwellHrs = Math.max(0, s.dwellHrs);
    var detRate = Math.max(0, s.detRate);
    var lumper = Math.max(0, s.lumperPerLoad);

    var monthlyDetention = round2(loads * dwellHrs * detRate);
    var monthlyLumper = round2(loads * lumper);
    var monthlyTotal = round2(monthlyDetention + monthlyLumper);
    var annualTotal = round2(monthlyTotal * 12);
    var perLoadRecovery = loads > 0 ? round2(monthlyTotal / loads) : 0;

    var status = "RECOVERY READY";
    var pillClass = "pill-CLEAR";
    var barClass = "CLEAR";
    var headline = "1-Click CheckPoint GPS Proof Packets recover " + fmtMoney(monthlyTotal) + "/mo (" + fmtMoney(annualTotal) + "/yr) in cold-chain accessorials.";

    if (monthlyTotal === 0) {
      status = "ENTER REEFER VOLUME";
      pillClass = "pill-WARN";
      barClass = "WARN";
      headline = "Enter monthly reefer loads, unbilled cold-storage dwell hours, and unrecovered lumper/pre-cool costs.";
    } else if (annualTotal >= 150000) {
      status = "MAJOR COLD-CHAIN LEAK";
      pillClass = "pill-FLAG";
      barClass = "FLAG";
      headline = fmtMoney(annualTotal) + "/year in unbilled cold-storage detention & lumper receipts — automate geofence proof packets now.";
    }

    var steps = [
      { n: 1, label: "Pre-Cool & Reefer Setpoint Verification at Dispatch", status: loads.toLocaleString("en-US") + " LOADS / MO" },
      { n: 2, label: "CheckPoint App-Less GPS Geofence Arrival / Departure", status: dwellHrs.toFixed(1) + " HRS @ " + fmtMoney(detRate) + "/HR" },
      { n: 3, label: "Cold-Storage Detention Proof Packet (Auto-Attached)", status: fmtMoney(monthlyDetention) + " / MO" },
      { n: 4, label: "Lumper Receipt & Pre-Cool Pass-Through Capture", status: fmtMoney(monthlyLumper) + " / MO" },
      { n: 5, label: "Annualized Cold-Chain Revenue Recovered", status: fmtMoney(annualTotal) + " / YR" }
    ];

    return {
      monthlyDetention: monthlyDetention,
      monthlyLumper: monthlyLumper,
      monthlyTotal: monthlyTotal,
      annualTotal: annualTotal,
      perLoadRecovery: perLoadRecovery,
      status: status,
      pillClass: pillClass,
      barClass: barClass,
      headline: headline,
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
      ".grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin-bottom: 10px; }",
      "@media (max-width: 620px) { .grid-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }",
      "label.fld { display: block; font-size: 11px; font-weight: 600; color: #94a3b8; margin-bottom: 3px; }",
      "input[type='number'] { width: 100%; background: #020617; color: #f8fafc; border: 1px solid #334155; border-radius: 7px; padding: 6px 8px; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 12px; }",
      "input[type='number']:focus { outline: none; border-color: #38bdf8; }",
      ".status-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding: 11px 14px; border-radius: 10px; margin-bottom: 10px; border: 1px solid #1e293b; background: #030712; }",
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
      ".kpi-v { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 15.5px; font-weight: 800; margin-top: 2px; color: #f8fafc; }",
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
      '<div class="card" role="region" aria-label="EXSPEEDITE Reefer Pre-Cool Cold-Storage Detention and Lumper Recovery Calculator">' +
      '  <div class="head">' +
      '    <div>' +
      '      <div class="kicker">EXSPEEDITE Reefer Cold-Chain &middot; CheckPoint GPS Proof Packets</div>' +
      '      <div class="title">Reefer Pre-Cool, Cold-Storage Detention &amp; Lumper Recovery Calculator</div>' +
      '    </div>' +
      '    <div class="presets">' +
      '      <button type="button" class="pre-btn active" data-pre="coldStorage">Cold-Storage Produce</button>' +
      '      <button type="button" class="pre-btn" data-pre="groceryDc">Grocery DC Dedicated</button>' +
      '      <button type="button" class="pre-btn" data-pre="pharmaTemp">Temp-Controlled Protein</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="grid-4">' +
      '    <div><label class="fld" for="r-lds">Reefer Loads / Mo</label><input id="r-lds" type="number" min="0" step="5" value="90"></div>' +
      '    <div><label class="fld" for="r-hrs">Unbilled Dwell (hrs)</label><input id="r-hrs" type="number" min="0" step="0.25" value="1.5"></div>' +
      '    <div><label class="fld" for="r-rt">Detention ($/hr)</label><input id="r-rt" type="number" min="0" step="5" value="95"></div>' +
      '    <div><label class="fld" for="r-lmp">Unrec. Lumper ($/ld)</label><input id="r-lmp" type="number" min="0" step="5" value="45"></div>' +
      '  </div>' +
      '  <div id="status-bar" class="status-bar FLAG">' +
      '    <div><span id="status-pill" class="pill pill-FLAG">MAJOR COLD-CHAIN LEAK</span> <strong id="status-msg" style="margin-left:8px;font-size:12.5px;"></strong></div>' +
      '    <span id="status-tag" style="font-family:\'IBM Plex Mono\',monospace;font-size:11px;color:#38bdf8;"></span>' +
      '  </div>' +
      '  <div class="kpi-row">' +
      '    <div class="kpi"><div class="kpi-k">Detention / Mo</div><div class="kpi-v" id="k-det" style="color:#38bdf8;">$12,825.00</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Lumper / Mo</div><div class="kpi-v" id="k-lmp" style="color:#fbbf24;">$4,050.00</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Monthly Recovery</div><div class="kpi-v" id="k-mo" style="color:#34d399;">$16,875.00</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Annual Recovery</div><div class="kpi-v" id="k-yr" style="color:#34d399;">$202,500.00</div></div>' +
      '  </div>' +
      '  <div class="pkt-box">' +
      '    <div class="pkt-hdr">EXSPEEDITE Cold-Chain Detention &amp; Lumper Proof Packet Workflow</div>' +
      '    <div id="out-steps"></div>' +
      '  </div>' +
      '  <div class="foot">' +
      '    <span>1-Click CheckPoint GPS Proof &middot; Lumper Imaging &middot; Auto-Accessorials</span>' +
      '    <span><a href="https://exspeedite.com/case-math" target="_blank" rel="noopener">Powered by EXSPEEDITE TMS &mdash; CheckPoint GPS Proof Packets</a></span>' +
      '  </div>' +
      "</div>";

    var $ = function (id) { return root.getElementById(id); };

    function setActivePreset(key) {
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
        loadsPerMo: Math.max(0, parseFloat($("r-lds").value) || 0),
        dwellHrs: Math.max(0, parseFloat($("r-hrs").value) || 0),
        detRate: Math.max(0, parseFloat($("r-rt").value) || 0),
        lumperPerLoad: Math.max(0, parseFloat($("r-lmp").value) || 0)
      };
    }

    function render() {
      var res = evaluateReefer(readState());
      $("status-bar").className = "status-bar " + res.barClass;
      $("status-pill").className = "pill " + res.pillClass;
      $("status-pill").textContent = res.status;
      $("status-msg").textContent = res.headline;
      $("status-tag").textContent = fmtMoney(res.perLoadRecovery) + " / LOAD";

      $("k-det").textContent = fmtMoney(res.monthlyDetention);
      $("k-lmp").textContent = fmtMoney(res.monthlyLumper);
      $("k-mo").textContent = fmtMoney(res.monthlyTotal);
      $("k-yr").textContent = fmtMoney(res.annualTotal);

      $("out-steps").innerHTML = res.steps.map(function (st) {
        return '<div class="pkt-row"><span>' + st.n + ". " + st.label + '</span><span class="pkt-st">' + st.status + "</span></div>";
      }).join("");
    }

    function applyPreset(key) {
      var p = PRESETS[key];
      if (!p) return;
      setActivePreset(key);
      $("r-lds").value = String(p.loadsPerMo);
      $("r-hrs").value = String(p.dwellHrs);
      $("r-rt").value = String(p.detRate);
      $("r-lmp").value = String(p.lumperPerLoad);
      render();
    }

    ["r-lds", "r-hrs", "r-rt", "r-lmp"].forEach(function (id) {
      $(id).addEventListener("input", function () {
        setActivePreset(null);
        render();
      });
    });

    var preBtns = root.querySelectorAll(".pre-btn");
    for (var i = 0; i < preBtns.length; i++) {
      preBtns[i].addEventListener("click", function () {
        applyPreset(this.getAttribute("data-pre"));
      });
    }

    applyPreset("coldStorage");
  }

  function initAll() {
    var nodes = document.querySelectorAll('[data-exspeedite-widget="reefer-detention-lumper"], #exspeedite-reefer-detention-lumper-widget');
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
