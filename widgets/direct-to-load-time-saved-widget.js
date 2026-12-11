/**
 * EXSPEEDITE Dispatcher Keystroke & Direct-to-Load Time-Saved Calculator Widget
 * Zero external dependencies, Shadow DOM isolated dark-glassmorphism HUD.
 * Quantifies dispatcher hours reclaimed per week/year and annual capacity value
 * by eliminating manual shipment-to-load conversion keystrokes.
 * Usage:
 *   <div data-exspeedite-widget="direct-to-load-time-saved"></div>
 *   <script src="https://exspeedite.com/widgets/direct-to-load-time-saved-widget.js" defer></script>
 */
(function () {
  "use strict";

  var PRESETS = {
    fleet30: {
      weeklyShipments: 180,
      dispatchers: 3,
      minsPerLoad: 4.5,
      hourlyRate: 38
    },
    carrier100: {
      weeklyShipments: 580,
      dispatchers: 8,
      minsPerLoad: 4.5,
      hourlyRate: 42
    },
    hybrid3pl: {
      weeklyShipments: 1250,
      dispatchers: 16,
      minsPerLoad: 5.0,
      hourlyRate: 44
    }
  };

  function round1(n) {
    return Math.round((n + Number.EPSILON) * 10) / 10;
  }

  function round2(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  function fmtMoney(n) {
    var v = isFinite(n) ? n : 0;
    return "$" + Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function evaluateDirectToLoad(s) {
    var weeklyShipments = Math.max(0, Math.round(s.weeklyShipments));
    var dispatchers = Math.max(1, Math.round(s.dispatchers));
    var minsPerLoad = Math.max(0, s.minsPerLoad);
    var hourlyRate = Math.max(0, s.hourlyRate);

    var hrsPerWeek = round1((weeklyShipments * minsPerLoad) / 60);
    var hrsPerYear = round1(hrsPerWeek * 52);
    var annualValue = round2(hrsPerYear * hourlyRate);
    var hrsPerDispWk = round1(hrsPerWeek / dispatchers);
    var fteEquiv = round2(hrsPerYear / 2080);

    var status = "CAPACITY RECLAIMED";
    var pillClass = "pill-CLEAR";
    var barClass = "CLEAR";
    var headline = "Direct-to-Load reclaims " + hrsPerWeek.toLocaleString("en-US") + " hrs/wk (" + hrsPerYear.toLocaleString("en-US") + " hrs/yr) = " + fmtMoney(annualValue) + " in annual dispatch capacity.";

    if (hrsPerWeek === 0) {
      status = "ENTER VOLUME";
      pillClass = "pill-WARN";
      barClass = "WARN";
      headline = "Enter weekly truckload shipments and manual conversion minutes to calculate dispatch capacity reclaimed.";
    } else if (fteEquiv >= 1.0) {
      status = fteEquiv.toFixed(1) + " FTE RECLAIMED";
      pillClass = "pill-CLEAR";
      barClass = "CLEAR";
      headline = "Reclaims " + fteEquiv.toFixed(1) + " full-time dispatcher equivalents (" + fmtMoney(annualValue) + "/yr) without adding headcount.";
    }

    var steps = [
      { n: 1, label: "Fast Shipments -> Direct-to-Load 1-Click Dispatch", status: weeklyShipments.toLocaleString("en-US") + " LOADS / WK" },
      { n: 2, label: "Manual Screen-Hopping & Re-Keying Eliminated", status: minsPerLoad.toFixed(1) + " MIN / LOAD SAVED" },
      { n: 3, label: "Weekly Dispatch Floor Hours Reclaimed", status: hrsPerWeek.toLocaleString("en-US") + " HRS (" + hrsPerDispWk + "h / DISP)" },
      { n: 4, label: "Annualized Dispatch Hours & FTE Equivalent", status: hrsPerYear.toLocaleString("en-US") + " HRS (" + fteEquiv.toFixed(2) + " FTE)" },
      { n: 5, label: "Annual Dispatch Capacity Value Reclaimed", status: fmtMoney(annualValue) + " / YR" }
    ];

    return {
      hrsPerWeek: hrsPerWeek,
      hrsPerYear: hrsPerYear,
      annualValue: annualValue,
      hrsPerDispWk: hrsPerDispWk,
      fteEquiv: fteEquiv,
      status: status,
      pillClass: pillClass,
      barClass: barClass,
      headline: headline,
      steps: steps
    };
  }

  function buildStyles() {
    return [
      ":host { display: block; width: 100%; max-width: 760px; font-family: 'Manrope', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #f8fafc; }",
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
      ".pill { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 999px; }",
      ".pill-CLEAR { background: rgba(16, 185, 129, 0.2); color: #34d399; border: 1px solid #34d399; }",
      ".pill-WARN { background: rgba(245, 158, 11, 0.2); color: #fbbf24; border: 1px solid #fbbf24; }",
      ".kpi-row { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin-bottom: 10px; }",
      "@media (max-width: 620px) { .kpi-row { grid-template-columns: repeat(2, minmax(0, 1fr)); } }",
      ".kpi { background: #020617; border: 1px solid #1e293b; border-radius: 9px; padding: 9px 10px; }",
      ".kpi-k { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 10px; color: #94a3b8; text-transform: uppercase; }",
      ".kpi-v { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 15px; font-weight: 800; margin-top: 2px; color: #f8fafc; }",
      ".kpi-sub { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 10px; color: #94a3b8; margin-top: 2px; }",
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
      '<div class="card" role="region" aria-label="EXSPEEDITE Dispatcher Keystroke and Direct-to-Load Time-Saved Calculator">' +
      '  <div class="head">' +
      '    <div>' +
      '      <div class="kicker">EXSPEEDITE Fast Dispatch &middot; Direct-to-Load Velocity</div>' +
      '      <div class="title">Dispatcher Keystroke &amp; Direct-to-Load Time-Saved Calculator</div>' +
      '    </div>' +
      '    <div class="presets">' +
      '      <button type="button" class="pre-btn active" data-pre="fleet30">30-Truck Fleet</button>' +
      '      <button type="button" class="pre-btn" data-pre="carrier100">100-Truck Carrier</button>' +
      '      <button type="button" class="pre-btn" data-pre="hybrid3pl">Multi-Branch 3PL</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="grid-4">' +
      '    <div><label class="fld" for="dtl-wk">Shipments / Wk</label><input id="dtl-wk" type="number" min="0" step="10" value="180"></div>' +
      '    <div><label class="fld" for="dtl-dsp">Dispatchers (#)</label><input id="dtl-dsp" type="number" min="1" step="1" value="3"></div>' +
      '    <div><label class="fld" for="dtl-min">Manual Min / Load</label><input id="dtl-min" type="number" min="0" step="0.5" value="4.5"></div>' +
      '    <div><label class="fld" for="dtl-hr">Loaded Rate ($/hr)</label><input id="dtl-hr" type="number" min="0" step="1" value="38"></div>' +
      '  </div>' +
      '  <div id="status-bar" class="status-bar CLEAR">' +
      '    <div><span id="status-pill" class="pill pill-CLEAR">CAPACITY RECLAIMED</span> <strong id="status-msg" style="margin-left:8px;font-size:12.5px;"></strong></div>' +
      '    <span id="status-tag" style="font-family:\'IBM Plex Mono\',monospace;font-size:11px;color:#38bdf8;"></span>' +
      '  </div>' +
      '  <div class="kpi-row">' +
      '    <div class="kpi"><div class="kpi-k">Reclaimed / Wk</div><div class="kpi-v" id="k-wk" style="color:#38bdf8;">13.5 hrs</div><div class="kpi-sub" id="k-disp">4.5 hrs / disp</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Reclaimed / Yr</div><div class="kpi-v" id="k-yr" style="color:#34d399;">702.0 hrs</div><div class="kpi-sub" id="k-fte">0.34 FTE equiv.</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Annual Capacity $</div><div class="kpi-v" id="k-val" style="color:#34d399;">$26,676.00</div><div class="kpi-sub">reclaimed floor value</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Conversion Clicks</div><div class="kpi-v" style="color:#fbbf24;">1-Click</div><div class="kpi-sub">Direct-to-Load</div></div>' +
      '  </div>' +
      '  <div class="pkt-box">' +
      '    <div class="pkt-hdr">EXSPEEDITE Fast Dispatch &amp; Direct-to-Load Capacity Audit</div>' +
      '    <div id="out-steps"></div>' +
      '  </div>' +
      '  <div class="foot">' +
      '    <span>Fast Dispatch &middot; Fast Shipments &middot; Hybrid 3PL + Asset TMS</span>' +
      '    <span><a href="https://exspeedite.com/hybrid-3pl-asset-tms" target="_blank" rel="noopener">Powered by EXSPEEDITE TMS &mdash; Fast Dispatch &amp; Direct-to-Load</a></span>' +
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
        weeklyShipments: Math.max(0, parseFloat($("dtl-wk").value) || 0),
        dispatchers: Math.max(1, parseFloat($("dtl-dsp").value) || 1),
        minsPerLoad: Math.max(0, parseFloat($("dtl-min").value) || 0),
        hourlyRate: Math.max(0, parseFloat($("dtl-hr").value) || 0)
      };
    }

    function render() {
      var res = evaluateDirectToLoad(readState());
      $("status-bar").className = "status-bar " + res.barClass;
      $("status-pill").className = "pill " + res.pillClass;
      $("status-pill").textContent = res.status;
      $("status-msg").textContent = res.headline;
      $("status-tag").textContent = res.fteEquiv.toFixed(2) + " FTE SAVED";

      $("k-wk").textContent = res.hrsPerWeek.toLocaleString("en-US") + " hrs";
      $("k-disp").textContent = res.hrsPerDispWk + " hrs / disp";
      $("k-yr").textContent = res.hrsPerYear.toLocaleString("en-US") + " hrs";
      $("k-fte").textContent = res.fteEquiv.toFixed(2) + " FTE equiv.";
      $("k-val").textContent = fmtMoney(res.annualValue);

      $("out-steps").innerHTML = res.steps.map(function (st) {
        return '<div class="pkt-row"><span>' + st.n + ". " + st.label + '</span><span class="pkt-st">' + st.status + "</span></div>";
      }).join("");
    }

    function applyPreset(key) {
      var p = PRESETS[key];
      if (!p) return;
      setActivePreset(key);
      $("dtl-wk").value = String(p.weeklyShipments);
      $("dtl-dsp").value = String(p.dispatchers);
      $("dtl-min").value = String(p.minsPerLoad);
      $("dtl-hr").value = String(p.hourlyRate);
      render();
    }

    ["dtl-wk", "dtl-dsp", "dtl-min", "dtl-hr"].forEach(function (id) {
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

    applyPreset("fleet30");
  }

  function initAll() {
    var nodes = document.querySelectorAll('[data-exspeedite-widget="direct-to-load-time-saved"], #exspeedite-direct-to-load-time-saved-widget');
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
