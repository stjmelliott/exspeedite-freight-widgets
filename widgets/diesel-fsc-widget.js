/**
 * EXSPEEDITE DOE Diesel Fuel Surcharge (FSC) Calculator Widget
 * Zero external dependencies, Shadow DOM isolated dark-glassmorphism HUD.
 * Calculates FSC $/mi, total load FSC $, and % of linehaul from DOE diesel peg & fleet MPG.
 * Usage:
 *   <div data-exspeedite-widget="diesel-fsc"></div>
 *   <script src="https://exspeedite.com/widgets/diesel-fsc-widget.js" defer></script>
 */
(function () {
  "use strict";

  var PRESETS = {
    dryVan: {
      label: "Dry Van (6.0 MPG)",
      doePrice: 3.65,
      basePeg: 1.25,
      mpg: 6.0,
      miles: 850,
      linehaul: 2125
    },
    reefer: {
      label: "Reefer (5.5 MPG)",
      doePrice: 3.65,
      basePeg: 1.25,
      mpg: 5.5,
      miles: 1120,
      linehaul: 3150
    },
    heavyHaul: {
      label: "Heavy Haul (4.5 MPG)",
      doePrice: 3.65,
      basePeg: 1.25,
      mpg: 4.5,
      miles: 640,
      linehaul: 2880
    }
  };

  function roundN(n, digits) {
    var factor = Math.pow(10, digits);
    return Math.round((n + Number.EPSILON) * factor) / factor;
  }

  function fmtMoney(n, digits) {
    var d = typeof digits === "number" ? digits : 2;
    var v = isFinite(n) ? n : 0;
    var sign = v < 0 ? "-" : "";
    return sign + "$" + Math.abs(v).toLocaleString("en-US", {
      minimumFractionDigits: d,
      maximumFractionDigits: d
    });
  }

  function fmtPct(n) {
    var v = isFinite(n) ? n : 0;
    return v.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "%";
  }

  function evaluateFsc(s) {
    var doe = Math.max(0, s.doePrice);
    var peg = Math.max(0, s.basePeg);
    var mpg = Math.max(0.5, s.mpg);
    var miles = Math.max(0, s.miles);
    var linehaul = Math.max(0, s.linehaul);

    var spread = Math.max(0, doe - peg);
    var fscPerMile = spread / mpg;
    var totalFsc = fscPerMile * miles;
    var pctOfLinehaul = linehaul > 0 ? (totalFsc / linehaul) * 100 : 0;
    var allInTotal = linehaul + totalFsc;
    var fscPerMileRounded = roundN(fscPerMile, 3);

    var status = "FSC ACTIVE";
    var pillClass = "pill-CLEAR";
    var barClass = "CLEAR";
    var headline = "DOE spread of " + fmtMoney(spread, 3) + "/gal at " + mpg.toFixed(1) + " MPG yields " + fmtMoney(fscPerMileRounded, 3) + "/mi.";

    if (doe <= peg) {
      status = "BELOW BASE PEG";
      pillClass = "pill-WARN";
      barClass = "WARN";
      headline = "DOE diesel (" + fmtMoney(doe, 2) + ") is at or below base peg (" + fmtMoney(peg, 2) + ") — $0.00 fuel surcharge triggered.";
    } else if (pctOfLinehaul >= 28) {
      status = "HIGH FSC RATIO";
      pillClass = "pill-WARN";
      barClass = "WARN";
      headline = "Fuel surcharge is " + fmtPct(pctOfLinehaul) + " of linehaul — verify shipper tariff cap and DOE weekly reset date.";
    }

    var alerts = [];
    if (doe > peg) {
      alerts.push({
        code: "DOE_WEEKLY_INDEX_FORMULA",
        sev: "INFO",
        msg: "(" + fmtMoney(doe, 2) + " DOE - " + fmtMoney(peg, 2) + " Peg) / " + mpg.toFixed(1) + " MPG = " + fmtMoney(fscPerMileRounded, 3) + "/mi x " + miles.toLocaleString("en-US") + " mi = " + fmtMoney(roundN(totalFsc, 2), 2) + "."
      });
    }
    if (mpg <= 5.5 && doe > peg) {
      alerts.push({
        code: "EQUIPMENT_MPG_SHIELD",
        sev: "WARN",
        msg: "At " + mpg.toFixed(1) + " MPG (reefer/heavy haul), using a 6.0 MPG dry-van table would under-bill by " + fmtMoney(roundN((spread / mpg - spread / 6.0) * miles, 2), 2) + " on this load."
      });
    }

    var steps = [
      { n: 1, label: "Automated Weekly EIA / DOE Monday Diesel Sync", status: fmtMoney(doe, 2) + " / GAL" },
      { n: 2, label: "Customer-Specific Base Peg & MPG Tariff Matrix", status: fmtMoney(peg, 2) + " PEG | " + mpg.toFixed(1) + " MPG" },
      { n: 3, label: "Per-Mile vs. Percentage-of-Linehaul Audit", status: fmtMoney(fscPerMileRounded, 3) + "/MI (" + fmtPct(pctOfLinehaul) + ")" },
      { n: 4, label: "Owner-Operator 100% FSC Pass-Through Settlement", status: fmtMoney(roundN(totalFsc, 2), 2) + " READY" },
      { n: 5, label: "Touchless Nightly Batch Invoice & ERP Sync", status: fmtMoney(roundN(allInTotal, 2), 2) + " ALL-IN" }
    ];

    return {
      fscPerMile: fscPerMileRounded,
      totalFsc: roundN(totalFsc, 2),
      pctOfLinehaul: roundN(pctOfLinehaul, 1),
      allInTotal: roundN(allInTotal, 2),
      spread: roundN(spread, 3),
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
      ".grid-5 { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; margin-bottom: 10px; }",
      "@media (max-width: 640px) { .grid-5 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }",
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
      ".kpi-v { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 16px; font-weight: 800; margin-top: 2px; color: #f8fafc; }",
      ".alert-list { margin: 0 0 10px; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px; }",
      ".alert-item { font-size: 11.5px; padding: 7px 10px; border-radius: 8px; background: rgba(56, 189, 248, 0.10); border: 1px solid rgba(56, 189, 248, 0.35); color: #e0f2fe; }",
      ".alert-item.WARN { background: rgba(245, 158, 11, 0.12); border-color: rgba(251, 191, 36, 0.45); color: #fef3c7; }",
      ".alert-item code { color: #38bdf8; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-weight: 700; }",
      ".alert-item.WARN code { color: #fbbf24; }",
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
      '<div class="card" role="region" aria-label="EXSPEEDITE DOE Diesel Fuel Surcharge Calculator">' +
      '  <div class="head">' +
      '    <div>' +
      '      <div class="kicker">EXSPEEDITE Dynamic Rating &middot; DOE Diesel Index</div>' +
      '      <div class="title">DOE Diesel Fuel Surcharge (FSC) Calculator</div>' +
      '    </div>' +
      '    <div class="presets">' +
      '      <button type="button" class="pre-btn active" data-pre="dryVan">Dry Van 6.0 MPG</button>' +
      '      <button type="button" class="pre-btn" data-pre="reefer">Reefer 5.5 MPG</button>' +
      '      <button type="button" class="pre-btn" data-pre="heavyHaul">Heavy Haul 4.5 MPG</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="grid-5">' +
      '    <div><label class="fld" for="f-doe">DOE Diesel ($/gal)</label><input id="f-doe" type="number" min="0" step="0.01" value="3.65"></div>' +
      '    <div><label class="fld" for="f-peg">Base Peg ($/gal)</label><input id="f-peg" type="number" min="0" step="0.05" value="1.25"></div>' +
      '    <div><label class="fld" for="f-mpg">Baseline MPG</label><input id="f-mpg" type="number" min="1" step="0.1" value="6.0"></div>' +
      '    <div><label class="fld" for="f-mi">Loaded Miles</label><input id="f-mi" type="number" min="0" step="10" value="850"></div>' +
      '    <div><label class="fld" for="f-lh">Linehaul ($)</label><input id="f-lh" type="number" min="0" step="25" value="2125"></div>' +
      '  </div>' +
      '  <div id="status-bar" class="status-bar CLEAR">' +
      '    <div><span id="status-pill" class="pill pill-CLEAR">FSC ACTIVE</span> <strong id="status-msg" style="margin-left:8px;font-size:12.5px;"></strong></div>' +
      '    <span id="status-tag" style="font-family:\'IBM Plex Mono\',monospace;font-size:11px;color:#38bdf8;"></span>' +
      '  </div>' +
      '  <div class="kpi-row">' +
      '    <div class="kpi"><div class="kpi-k">FSC Rate ($/mi)</div><div class="kpi-v" id="k-cpm" style="color:#38bdf8;">$0.400</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Total Load FSC</div><div class="kpi-v" id="k-tot" style="color:#34d399;">$340.00</div></div>' +
      '    <div class="kpi"><div class="kpi-k">% of Linehaul</div><div class="kpi-v" id="k-pct" style="color:#fbbf24;">16.0%</div></div>' +
      '    <div class="kpi"><div class="kpi-k">All-In Invoice</div><div class="kpi-v" id="k-all">$2,465.00</div></div>' +
      '  </div>' +
      '  <ul class="alert-list" id="out-alerts"></ul>' +
      '  <div class="pkt-box">' +
      '    <div class="pkt-hdr">EXSPEEDITE Automated DOE Fuel Surcharge &amp; Billing Workflow</div>' +
      '    <div id="out-steps"></div>' +
      '  </div>' +
      '  <div class="foot">' +
      '    <span>Multi-Matrix Tariffs &middot; Weekly DOE Indexing &middot; Touchless Invoicing</span>' +
      '    <span><a href="https://exspeedite.com/2026-us-diesel-fuel-surcharge-index-report" target="_blank" rel="noopener">Powered by EXSPEEDITE TMS &mdash; Carrier-Built Since 2008</a></span>' +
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
        doePrice: Math.max(0, parseFloat($("f-doe").value) || 0),
        basePeg: Math.max(0, parseFloat($("f-peg").value) || 0),
        mpg: Math.max(0.5, parseFloat($("f-mpg").value) || 6.0),
        miles: Math.max(0, parseFloat($("f-mi").value) || 0),
        linehaul: Math.max(0, parseFloat($("f-lh").value) || 0)
      };
    }

    function render() {
      var res = evaluateFsc(readState());
      $("status-bar").className = "status-bar " + res.barClass;
      $("status-pill").className = "pill " + res.pillClass;
      $("status-pill").textContent = res.status;
      $("status-msg").textContent = res.headline;
      $("status-tag").textContent = "SPREAD " + fmtMoney(res.spread, 2) + "/GAL";

      $("k-cpm").textContent = fmtMoney(res.fscPerMile, 3);
      $("k-tot").textContent = fmtMoney(res.totalFsc, 2);
      $("k-pct").textContent = fmtPct(res.pctOfLinehaul);
      $("k-all").textContent = fmtMoney(res.allInTotal, 2);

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
      $("f-doe").value = String(p.doePrice);
      $("f-peg").value = String(p.basePeg);
      $("f-mpg").value = String(p.mpg);
      $("f-mi").value = String(p.miles);
      $("f-lh").value = String(p.linehaul);
      render();
    }

    ["f-doe", "f-peg", "f-mpg", "f-mi", "f-lh"].forEach(function (id) {
      $(id).addEventListener("input", function () {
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

    applyPreset("dryVan");
  }

  function initAll() {
    var nodes = document.querySelectorAll('[data-exspeedite-widget="diesel-fsc"], #exspeedite-diesel-fsc-widget');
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
