/**
 * EXSPEEDITE Unbilled Lumper, Layover & TONU Revenue Recovery Calculator Widget
 * Zero external dependencies, Shadow DOM isolated dark-glassmorphism HUD.
 * Quantifies monthly unbilled accessorial leakage, annual revenue recovered,
 * and 3-year margin protected via instant BOL/lumper imaging & Pre-Billing Margin Shield.
 * Usage:
 *   <div data-exspeedite-widget="lumper-accessorial-leak"></div>
 *   <script src="https://exspeedite.com/widgets/lumper-accessorial-leak-widget.js" defer></script>
 */
(function () {
  "use strict";

  var PRESETS = {
    reeferGrocery: {
      monthlyLoads: 220,
      eventPct: 38,
      avgAccessorial: 265,
      unbilledPct: 25
    },
    dryVanRegional: {
      monthlyLoads: 340,
      eventPct: 22,
      avgAccessorial: 210,
      unbilledPct: 20
    },
    brokerage3pl: {
      monthlyLoads: 500,
      eventPct: 26,
      avgAccessorial: 245,
      unbilledPct: 24
    }
  };

  function round2(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  function fmtMoney(n) {
    var v = isFinite(n) ? n : 0;
    return "$" + Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function evaluateAccessorialLeak(s) {
    var loads = Math.max(0, Math.round(s.monthlyLoads));
    var eventPct = Math.max(0, Math.min(100, s.eventPct));
    var avgAcc = Math.max(0, s.avgAccessorial);
    var unbilledPct = Math.max(0, Math.min(100, s.unbilledPct));

    var monthlyEvents = round2(loads * (eventPct / 100));
    var totalAccessorialVol = round2(monthlyEvents * avgAcc);
    var monthlyLeak = round2(totalAccessorialVol * (unbilledPct / 100));
    var annualRecovered = round2(monthlyLeak * 12);
    var threeYearProtected = round2(annualRecovered * 3);
    var leakPerLoad = loads > 0 ? round2(monthlyLeak / loads) : 0;

    var status = "RECOVERY READY";
    var pillClass = "pill-CLEAR";
    var barClass = "CLEAR";
    var headline = "Capturing missed lumper, layover & TONU receipts recovers " + fmtMoney(annualRecovered) + "/yr (" + fmtMoney(threeYearProtected) + " over 3 years).";

    if (monthlyLeak === 0) {
      status = "ZERO LEAKAGE";
      pillClass = "pill-CLEAR";
      barClass = "CLEAR";
      headline = "100% of lumper, layover & TONU accessorials are billed — zero unbilled leakage.";
    } else if (annualRecovered >= 50000) {
      status = "HIGH MARGIN LEAK";
      pillClass = "pill-FLAG";
      barClass = "FLAG";
      headline = fmtMoney(monthlyLeak) + "/mo (" + fmtMoney(annualRecovered) + "/yr) in unbilled lumper, layover & TONU fees — enforce Pre-Billing Margin Shield.";
    } else if (monthlyLeak > 0) {
      status = "ACCESSORIAL LEAK";
      pillClass = "pill-WARN";
      barClass = "WARN";
      headline = fmtMoney(monthlyLeak) + "/mo lost to late lumper/TONU receipts = " + fmtMoney(threeYearProtected) + " over 3 years.";
    }

    var steps = [
      { n: 1, label: "Monthly Lumper, Layover & TONU Events", status: Math.round(monthlyEvents) + " EVENTS (" + fmtMoney(totalAccessorialVol) + ")" },
      { n: 2, label: "Unbilled Leakage Due to Late Receipts / Manual Entry", status: unbilledPct.toFixed(0) + "% = " + fmtMoney(monthlyLeak) + " / MO" },
      { n: 3, label: "Instant Mobile Lumper Receipt & BOL/POD Imaging", status: "AUTO-ATTACHED TO LOAD" },
      { n: 4, label: "Pre-Billing Margin Shield Accessorial Audit Gate", status: fmtMoney(annualRecovered) + " / YR RECOVERED" },
      { n: 5, label: "3-Year Cumulative Net Margin Protected", status: fmtMoney(threeYearProtected) + " PROTECTED" }
    ];

    return {
      monthlyEvents: Math.round(monthlyEvents),
      monthlyLeak: monthlyLeak,
      annualRecovered: annualRecovered,
      threeYearProtected: threeYearProtected,
      leakPerLoad: leakPerLoad,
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
      '<div class="card" role="region" aria-label="EXSPEEDITE Unbilled Lumper Layover and TONU Revenue Recovery Calculator">' +
      '  <div class="head">' +
      '    <div>' +
      '      <div class="kicker">EXSPEEDITE Pre-Billing Margin Shield &middot; Accessorial Recovery</div>' +
      '      <div class="title">Unbilled Lumper, Layover &amp; TONU Revenue Recovery Calculator</div>' +
      '    </div>' +
      '    <div class="presets">' +
      '      <button type="button" class="pre-btn active" data-pre="reeferGrocery">Reefer Grocery</button>' +
      '      <button type="button" class="pre-btn" data-pre="dryVanRegional">Dry Van Regional</button>' +
      '      <button type="button" class="pre-btn" data-pre="brokerage3pl">3PL Brokerage</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="grid-4">' +
      '    <div><label class="fld" for="la-lds">Monthly Loads</label><input id="la-lds" type="number" min="0" step="10" value="220"></div>' +
      '    <div><label class="fld" for="la-ep">% w/ Event</label><input id="la-ep" type="number" min="0" max="100" step="2" value="38"></div>' +
      '    <div><label class="fld" for="la-avg">Avg Accessorial ($)</label><input id="la-avg" type="number" min="0" step="10" value="265"></div>' +
      '    <div><label class="fld" for="la-unb">% Unbilled Now</label><input id="la-unb" type="number" min="0" max="100" step="1" value="25"></div>' +
      '  </div>' +
      '  <div id="status-bar" class="status-bar FLAG">' +
      '    <div><span id="status-pill" class="pill pill-FLAG">HIGH MARGIN LEAK</span> <strong id="status-msg" style="margin-left:8px;font-size:12.5px;"></strong></div>' +
      '    <span id="status-tag" style="font-family:\'IBM Plex Mono\',monospace;font-size:11px;color:#38bdf8;"></span>' +
      '  </div>' +
      '  <div class="kpi-row">' +
      '    <div class="kpi"><div class="kpi-k">Monthly Leak</div><div class="kpi-v" id="k-mo" style="color:#f87171;">$5,538.50</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Annual Recovered</div><div class="kpi-v" id="k-yr" style="color:#34d399;">$66,462.00</div></div>' +
      '    <div class="kpi"><div class="kpi-k">3-Yr Protected</div><div class="kpi-v" id="k-3yr" style="color:#34d399;">$199,386.00</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Events / Mo</div><div class="kpi-v" id="k-ev" style="color:#38bdf8;">84 loads</div></div>' +
      '  </div>' +
      '  <div class="pkt-box">' +
      '    <div class="pkt-hdr">EXSPEEDITE Lumper, Layover &amp; TONU Capture Checklist</div>' +
      '    <div id="out-steps"></div>' +
      '  </div>' +
      '  <div class="foot">' +
      '    <span>BOL/POD Imaging &middot; Lumper Pass-Through &middot; Pre-Billing Margin Shield</span>' +
      '    <span><a href="https://exspeedite.com/case-math" target="_blank" rel="noopener">Powered by EXSPEEDITE TMS &mdash; Accessorial Revenue Recovery</a></span>' +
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
        monthlyLoads: Math.max(0, parseFloat($("la-lds").value) || 0),
        eventPct: Math.max(0, parseFloat($("la-ep").value) || 0),
        avgAccessorial: Math.max(0, parseFloat($("la-avg").value) || 0),
        unbilledPct: Math.max(0, parseFloat($("la-unb").value) || 0)
      };
    }

    function render() {
      var res = evaluateAccessorialLeak(readState());
      $("status-bar").className = "status-bar " + res.barClass;
      $("status-pill").className = "pill " + res.pillClass;
      $("status-pill").textContent = res.status;
      $("status-msg").textContent = res.headline;
      $("status-tag").textContent = fmtMoney(res.leakPerLoad) + " LEAK / LOAD";

      $("k-mo").textContent = fmtMoney(res.monthlyLeak);
      $("k-yr").textContent = fmtMoney(res.annualRecovered);
      $("k-3yr").textContent = fmtMoney(res.threeYearProtected);
      $("k-ev").textContent = res.monthlyEvents + " loads";

      $("out-steps").innerHTML = res.steps.map(function (st) {
        return '<div class="pkt-row"><span>' + st.n + ". " + st.label + '</span><span class="pkt-st">' + st.status + "</span></div>";
      }).join("");
    }

    function applyPreset(key) {
      var p = PRESETS[key];
      if (!p) return;
      setActivePreset(key);
      $("la-lds").value = String(p.monthlyLoads);
      $("la-ep").value = String(p.eventPct);
      $("la-avg").value = String(p.avgAccessorial);
      $("la-unb").value = String(p.unbilledPct);
      render();
    }

    ["la-lds", "la-ep", "la-avg", "la-unb"].forEach(function (id) {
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

    applyPreset("reeferGrocery");
  }

  function initAll() {
    var nodes = document.querySelectorAll('[data-exspeedite-widget="lumper-accessorial-leak"], #exspeedite-lumper-accessorial-leak-widget');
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
