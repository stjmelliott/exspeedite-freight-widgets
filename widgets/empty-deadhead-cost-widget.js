/**
 * EXSPEEDITE Empty / Deadhead Mile Cost & Backhaul Breakeven Calculator Widget
 * Zero external dependencies, Shadow DOM isolated dark-glassmorphism HUD.
 * Computes monthly & annual deadhead fuel + variable burn, breakeven backhaul $/mile,
 * and annual savings from a 3-percentage-point deadhead reduction.
 * Usage:
 *   <div data-exspeedite-widget="empty-deadhead-cost"></div>
 *   <script src="https://exspeedite.com/widgets/empty-deadhead-cost-widget.js" defer></script>
 */
(function () {
  "use strict";

  var PRESETS = {
    regionalDryVan: {
      trucks: 35,
      weeklyMi: 2200,
      deadheadPct: 14,
      mpg: 6.5,
      dieselPrice: 3.65,
      varCpm: 0.92
    },
    longHaulReefer: {
      trucks: 50,
      weeklyMi: 2650,
      deadheadPct: 11,
      mpg: 5.8,
      dieselPrice: 3.65,
      varCpm: 0.98
    },
    flatbedHeavy: {
      trucks: 20,
      weeklyMi: 1950,
      deadheadPct: 18,
      mpg: 5.0,
      dieselPrice: 3.65,
      varCpm: 1.15
    }
  };

  function round2(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  function fmtMoney(n) {
    var v = isFinite(n) ? n : 0;
    return "$" + Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function evaluateDeadhead(s) {
    var trucks = Math.max(1, Math.round(s.trucks));
    var weeklyMi = Math.max(0, s.weeklyMi);
    var dhPct = Math.max(0, Math.min(100, s.deadheadPct));
    var mpg = Math.max(1, s.mpg);
    var diesel = Math.max(0, s.dieselPrice);
    var varCpm = Math.max(0, s.varCpm);

    var fuelCpm = diesel / mpg;
    var breakevenCpm = round2(fuelCpm + varCpm);
    var annualTotalMiles = trucks * weeklyMi * 52;
    var annualDhMiles = Math.round(annualTotalMiles * (dhPct / 100));
    var annualDhBurn = round2(annualDhMiles * (fuelCpm + varCpm));
    var monthlyDhBurn = round2(annualDhBurn / 12);

    var cutPct = Math.min(dhPct, 3);
    var savedMiles3Pct = Math.round(annualTotalMiles * (cutPct / 100));
    var annualSavings3Pct = round2(savedMiles3Pct * (fuelCpm + varCpm));

    var status = "DEADHEAD TRACKED";
    var pillClass = "pill-CLEAR";
    var barClass = "CLEAR";
    var headline = "Breakeven backhaul is " + fmtMoney(breakevenCpm) + "/mi — cutting deadhead by " + cutPct.toFixed(1) + "% saves " + fmtMoney(annualSavings3Pct) + "/yr.";

    if (dhPct >= 15) {
      status = "HIGH DEADHEAD DRAG";
      pillClass = "pill-FLAG";
      barClass = "FLAG";
      headline = dhPct.toFixed(1) + "% empty miles burns " + fmtMoney(annualDhBurn) + "/yr (" + annualDhMiles.toLocaleString("en-US") + " empty mi) — optimize reloads.";
    } else if (dhPct >= 11) {
      status = "DEADHEAD WATCH";
      pillClass = "pill-WARN";
      barClass = "WARN";
      headline = fmtMoney(monthlyDhBurn) + "/mo empty burn (" + fmtMoney(annualDhBurn) + "/yr); a 3% deadhead cut saves " + fmtMoney(annualSavings3Pct) + "/yr.";
    }

    var steps = [
      { n: 1, label: "Variable Fuel + Driver/Maint Breakeven Backhaul", status: fmtMoney(round2(fuelCpm)) + " FUEL + " + fmtMoney(varCpm) + " VAR = " + fmtMoney(breakevenCpm) + "/MI" },
      { n: 2, label: "Annual Fleet Empty / Deadhead Miles", status: annualDhMiles.toLocaleString("en-US") + " EMPTY MI / YR" },
      { n: 3, label: "Monthly Deadhead Fuel + Variable Burn", status: fmtMoney(monthlyDhBurn) + " / MO" },
      { n: 4, label: "Annual Deadhead Fuel + Variable Burn", status: fmtMoney(annualDhBurn) + " / YR" },
      { n: 5, label: "Annual Savings From 3% Deadhead Reduction", status: fmtMoney(annualSavings3Pct) + " (" + savedMiles3Pct.toLocaleString("en-US") + " MI)" }
    ];

    return {
      breakevenCpm: breakevenCpm,
      monthlyDhBurn: monthlyDhBurn,
      annualDhBurn: annualDhBurn,
      annualSavings3Pct: annualSavings3Pct,
      annualDhMiles: annualDhMiles,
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
      ".grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-bottom: 8px; }",
      "@media (max-width: 620px) { .grid-3 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }",
      "label.fld { display: block; font-size: 11px; font-weight: 600; color: #94a3b8; margin-bottom: 3px; }",
      "input[type='number'] { width: 100%; background: #020617; color: #f8fafc; border: 1px solid #334155; border-radius: 7px; padding: 6px 8px; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 12px; }",
      "input[type='number']:focus { outline: none; border-color: #38bdf8; }",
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
      '<div class="card" role="region" aria-label="EXSPEEDITE Empty Deadhead Mile Cost and Backhaul Breakeven Calculator">' +
      '  <div class="head">' +
      '    <div>' +
      '      <div class="kicker">EXSPEEDITE Fleet Utilization &middot; Deadhead &amp; Backhaul Economics</div>' +
      '      <div class="title">Empty / Deadhead Mile Cost &amp; Backhaul Breakeven Calculator</div>' +
      '    </div>' +
      '    <div class="presets">' +
      '      <button type="button" class="pre-btn active" data-pre="regionalDryVan">Regional Dry Van</button>' +
      '      <button type="button" class="pre-btn" data-pre="longHaulReefer">Long-Haul Reefer</button>' +
      '      <button type="button" class="pre-btn" data-pre="flatbedHeavy">Flatbed / Heavy</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="grid-3">' +
      '    <div><label class="fld" for="dh-tr">Fleet Trucks (#)</label><input id="dh-tr" type="number" min="1" step="1" value="35"></div>' +
      '    <div><label class="fld" for="dh-mi">Weekly Mi / Truck</label><input id="dh-mi" type="number" min="0" step="50" value="2200"></div>' +
      '    <div><label class="fld" for="dh-pct">Deadhead (%)</label><input id="dh-pct" type="number" min="0" max="100" step="0.5" value="14"></div>' +
      '  </div>' +
      '  <div class="grid-3">' +
      '    <div><label class="fld" for="dh-mpg">Fleet Avg MPG</label><input id="dh-mpg" type="number" min="1" step="0.1" value="6.5"></div>' +
      '    <div><label class="fld" for="dh-dsl">Diesel ($/gal)</label><input id="dh-dsl" type="number" min="0" step="0.05" value="3.65"></div>' +
      '    <div><label class="fld" for="dh-var">Driver+Maint ($/mi)</label><input id="dh-var" type="number" min="0" step="0.02" value="0.92"></div>' +
      '  </div>' +
      '  <div id="status-bar" class="status-bar WARN">' +
      '    <div><span id="status-pill" class="pill pill-WARN">DEADHEAD WATCH</span> <strong id="status-msg" style="margin-left:8px;font-size:12.5px;"></strong></div>' +
      '    <span id="status-tag" style="font-family:\'IBM Plex Mono\',monospace;font-size:11px;color:#38bdf8;"></span>' +
      '  </div>' +
      '  <div class="kpi-row">' +
      '    <div class="kpi"><div class="kpi-k">Monthly DH Burn</div><div class="kpi-v" id="k-mo" style="color:#fbbf24;">$69,138.94</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Annual DH Burn</div><div class="kpi-v" id="k-yr" style="color:#f87171;">$829,667.27</div></div>' +
      '    <div class="kpi"><div class="kpi-k">3% DH Cut Saves</div><div class="kpi-v" id="k-sav" style="color:#34d399;">$177,785.84</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Backhaul Breakeven</div><div class="kpi-v" id="k-be" style="color:#38bdf8;">$1.48/mi</div></div>' +
      '  </div>' +
      '  <div class="pkt-box">' +
      '    <div class="pkt-hdr">EXSPEEDITE Deadhead &amp; Reload Optimization Breakdown</div>' +
      '    <div id="out-steps"></div>' +
      '  </div>' +
      '  <div class="foot">' +
      '    <span>Fast Dispatch &middot; Live HOS Clocks &middot; Backhaul Margin Analytics</span>' +
      '    <span><a href="https://exspeedite.com/compare-live" target="_blank" rel="noopener">Powered by EXSPEEDITE TMS &mdash; Compare Live Platform</a></span>' +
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
        trucks: Math.max(1, parseFloat($("dh-tr").value) || 1),
        weeklyMi: Math.max(0, parseFloat($("dh-mi").value) || 0),
        deadheadPct: Math.max(0, parseFloat($("dh-pct").value) || 0),
        mpg: Math.max(1, parseFloat($("dh-mpg").value) || 6.5),
        dieselPrice: Math.max(0, parseFloat($("dh-dsl").value) || 0),
        varCpm: Math.max(0, parseFloat($("dh-var").value) || 0)
      };
    }

    function render() {
      var res = evaluateDeadhead(readState());
      $("status-bar").className = "status-bar " + res.barClass;
      $("status-pill").className = "pill " + res.pillClass;
      $("status-pill").textContent = res.status;
      $("status-msg").textContent = res.headline;
      $("status-tag").textContent = res.annualDhMiles.toLocaleString("en-US") + " EMPTY MI/YR";

      $("k-mo").textContent = fmtMoney(res.monthlyDhBurn);
      $("k-yr").textContent = fmtMoney(res.annualDhBurn);
      $("k-sav").textContent = fmtMoney(res.annualSavings3Pct);
      $("k-be").textContent = fmtMoney(res.breakevenCpm) + "/mi";

      $("out-steps").innerHTML = res.steps.map(function (st) {
        return '<div class="pkt-row"><span>' + st.n + ". " + st.label + '</span><span class="pkt-st">' + st.status + "</span></div>";
      }).join("");
    }

    function applyPreset(key) {
      var p = PRESETS[key];
      if (!p) return;
      setActivePreset(key);
      $("dh-tr").value = String(p.trucks);
      $("dh-mi").value = String(p.weeklyMi);
      $("dh-pct").value = String(p.deadheadPct);
      $("dh-mpg").value = String(p.mpg);
      $("dh-dsl").value = String(p.dieselPrice);
      $("dh-var").value = String(p.varCpm);
      render();
    }

    ["dh-tr", "dh-mi", "dh-pct", "dh-mpg", "dh-dsl", "dh-var"].forEach(function (id) {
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

    applyPreset("regionalDryVan");
  }

  function initAll() {
    var nodes = document.querySelectorAll('[data-exspeedite-widget="empty-deadhead-cost"], #exspeedite-empty-deadhead-cost-widget');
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
