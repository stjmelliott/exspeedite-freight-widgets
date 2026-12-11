/**
 * EXSPEEDITE Intermodal Chassis Per-Diem & Street-Turn Savings Calculator Widget
 * Zero external dependencies, Shadow DOM isolated dark-glassmorphism HUD.
 * Reconciles chassis out-gate to in-gate days, free days, daily pool rate,
 * and monthly/annual street-turn savings across port & rail drayage ramps.
 * Usage:
 *   <div data-exspeedite-widget="chassis-pool-reconcile"></div>
 *   <script src="https://exspeedite.com/widgets/chassis-pool-reconcile-widget.js" defer></script>
 */
(function () {
  "use strict";

  var PRESETS = {
    portLaLb: {
      outDays: 6,
      freeDays: 2,
      dailyRate: 42,
      stDaysSaved: 2,
      monthlyBoxes: 120
    },
    portSavannah: {
      outDays: 5,
      freeDays: 2,
      dailyRate: 38,
      stDaysSaved: 1.5,
      monthlyBoxes: 95
    },
    chicagoRail: {
      outDays: 7,
      freeDays: 3,
      dailyRate: 45,
      stDaysSaved: 2,
      monthlyBoxes: 150
    }
  };

  function round2(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  function fmtMoney(n) {
    var v = isFinite(n) ? n : 0;
    return "$" + Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function evaluateChassis(s) {
    var outDays = Math.max(0, s.outDays);
    var freeDays = Math.max(0, s.freeDays);
    var dailyRate = Math.max(0, s.dailyRate);
    var stDaysSaved = Math.max(0, s.stDaysSaved);
    var monthlyBoxes = Math.max(0, Math.round(s.monthlyBoxes));

    var chargeableDays = Math.max(0, round2(outDays - freeDays));
    var costPerBox = round2(chargeableDays * dailyRate);
    var monthlySpend = round2(costPerBox * monthlyBoxes);
    var annualSpend = round2(monthlySpend * 12);

    var effectiveSavedDays = Math.min(chargeableDays, stDaysSaved);
    var monthlySavings = round2(effectiveSavedDays * dailyRate * monthlyBoxes);
    var annualSavings = round2(monthlySavings * 12);
    var netAnnualSpend = round2(Math.max(0, annualSpend - annualSavings));

    var status = "CHASSIS RECONCILED";
    var pillClass = "pill-CLEAR";
    var barClass = "CLEAR";
    var headline = chargeableDays + " chargeable chassis day" + (chargeableDays === 1 ? "" : "s") + "/box — street-turning saves " + fmtMoney(annualSavings) + "/yr.";

    if (chargeableDays === 0) {
      status = "ZERO PER-DIEM";
      pillClass = "pill-CLEAR";
      barClass = "CLEAR";
      headline = "All chassis returned within " + freeDays + " free days — $0.00 billable chassis per-diem.";
    } else if (chargeableDays >= 4 && annualSavings < annualSpend * 0.3) {
      status = "HIGH CHASSIS LEAK";
      pillClass = "pill-FLAG";
      barClass = "FLAG";
      headline = fmtMoney(annualSpend) + "/yr in chassis per-diem exposure across " + monthlyBoxes + " boxes/mo — audit IEP invoices against EDI 322 gate timestamps.";
    } else if (chargeableDays > 0) {
      status = "PER-DIEM ACTIVE";
      pillClass = "pill-WARN";
      barClass = "WARN";
      headline = fmtMoney(monthlySpend) + "/mo (" + fmtMoney(annualSpend) + "/yr) chassis spend; street-turn matching recovers " + fmtMoney(monthlySavings) + "/mo (" + fmtMoney(annualSavings) + "/yr).";
    }

    var steps = [
      { n: 1, label: "Gate Moves TIR & EDI 322 Out-Gate / In-Gate Match", status: outDays + "d OUT / " + freeDays + "d FREE" },
      { n: 2, label: "IEP Chassis Pool Daily Rate Reconciliation", status: chargeableDays + "d @ " + fmtMoney(dailyRate) + " = " + fmtMoney(costPerBox) + "/BOX" },
      { n: 3, label: "Monthly & Annual Gross Chassis Exposure", status: fmtMoney(monthlySpend) + "/MO (" + fmtMoney(annualSpend) + "/YR)" },
      { n: 4, label: "Street-Turn Triangulation Savings", status: fmtMoney(monthlySavings) + "/MO (" + fmtMoney(annualSavings) + "/YR)" },
      { n: 5, label: "Net Annual Chassis Spend After Street-Turns", status: fmtMoney(netAnnualSpend) + " / YR" }
    ];

    return {
      chargeableDays: chargeableDays,
      monthlySpend: monthlySpend,
      annualSpend: annualSpend,
      monthlySavings: monthlySavings,
      annualSavings: annualSavings,
      netAnnualSpend: netAnnualSpend,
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
      ".grid-5 { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; margin-bottom: 10px; }",
      "@media (max-width: 640px) { .grid-5 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }",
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
      '<div class="card" role="region" aria-label="EXSPEEDITE Intermodal Chassis Per-Diem and Street-Turn Savings Calculator">' +
      '  <div class="head">' +
      '    <div>' +
      '      <div class="kicker">EXSPEEDITE Drayage Watch &middot; Chassis Pool Reconciliation</div>' +
      '      <div class="title">Intermodal Chassis Per-Diem &amp; Street-Turn Savings Calculator</div>' +
      '    </div>' +
      '    <div class="presets">' +
      '      <button type="button" class="pre-btn active" data-pre="portLaLb">Port of LA/LB</button>' +
      '      <button type="button" class="pre-btn" data-pre="portSavannah">Port of Savannah</button>' +
      '      <button type="button" class="pre-btn" data-pre="chicagoRail">Chicago Rail Ramp</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="grid-5">' +
      '    <div><label class="fld" for="c-out">Out-to-In (days)</label><input id="c-out" type="number" min="0" step="0.5" value="6"></div>' +
      '    <div><label class="fld" for="c-free">Free Days</label><input id="c-free" type="number" min="0" step="0.5" value="2"></div>' +
      '    <div><label class="fld" for="c-rt">Chassis ($/day)</label><input id="c-rt" type="number" min="0" step="1" value="42"></div>' +
      '    <div><label class="fld" for="c-st">Street-Turn (d)</label><input id="c-st" type="number" min="0" step="0.5" value="2"></div>' +
      '    <div><label class="fld" for="c-vol">Boxes / Mo</label><input id="c-vol" type="number" min="0" step="5" value="120"></div>' +
      '  </div>' +
      '  <div id="status-bar" class="status-bar WARN">' +
      '    <div><span id="status-pill" class="pill pill-WARN">PER-DIEM ACTIVE</span> <strong id="status-msg" style="margin-left:8px;font-size:12.5px;"></strong></div>' +
      '    <span id="status-tag" style="font-family:\'IBM Plex Mono\',monospace;font-size:11px;color:#38bdf8;"></span>' +
      '  </div>' +
      '  <div class="kpi-row">' +
      '    <div class="kpi"><div class="kpi-k">Chargeable Days</div><div class="kpi-v" id="k-days" style="color:#38bdf8;">4.0 d/box</div><div class="kpi-sub">billable per-diem</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Monthly Spend</div><div class="kpi-v" id="k-mo" style="color:#fbbf24;">$20,160.00</div><div class="kpi-sub">gross pool cost</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Annual Spend</div><div class="kpi-v" id="k-yr" style="color:#f87171;">$241,920.00</div><div class="kpi-sub">before street-turns</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Street-Turn Saved</div><div class="kpi-v" id="k-sav" style="color:#34d399;">$120,960.00</div><div class="kpi-sub" id="k-sav-mo">$10,080.00 / mo</div></div>' +
      '  </div>' +
      '  <div class="pkt-box">' +
      '    <div class="pkt-hdr">EXSPEEDITE IEP Chassis Pool Audit &amp; Street-Turn Reconciliation</div>' +
      '    <div id="out-steps"></div>' +
      '  </div>' +
      '  <div class="foot">' +
      '    <span>EDI 322 Gate Match &middot; TIR Audit &middot; IEP Per-Diem Reconciliation</span>' +
      '    <span><a href="https://exspeedite.com/yard-spotter-drayage" target="_blank" rel="noopener">Powered by EXSPEEDITE TMS &mdash; Drayage Watch &amp; Chassis Pool Audit</a></span>' +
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
        outDays: Math.max(0, parseFloat($("c-out").value) || 0),
        freeDays: Math.max(0, parseFloat($("c-free").value) || 0),
        dailyRate: Math.max(0, parseFloat($("c-rt").value) || 0),
        stDaysSaved: Math.max(0, parseFloat($("c-st").value) || 0),
        monthlyBoxes: Math.max(0, parseFloat($("c-vol").value) || 0)
      };
    }

    function render() {
      var res = evaluateChassis(readState());
      $("status-bar").className = "status-bar " + res.barClass;
      $("status-pill").className = "pill " + res.pillClass;
      $("status-pill").textContent = res.status;
      $("status-msg").textContent = res.headline;
      $("status-tag").textContent = "NET " + fmtMoney(res.netAnnualSpend) + "/YR";

      $("k-days").textContent = res.chargeableDays + " d/box";
      $("k-mo").textContent = fmtMoney(res.monthlySpend);
      $("k-yr").textContent = fmtMoney(res.annualSpend);
      $("k-sav").textContent = fmtMoney(res.annualSavings);
      $("k-sav-mo").textContent = fmtMoney(res.monthlySavings) + " / mo";

      $("out-steps").innerHTML = res.steps.map(function (st) {
        return '<div class="pkt-row"><span>' + st.n + ". " + st.label + '</span><span class="pkt-st">' + st.status + "</span></div>";
      }).join("");
    }

    function applyPreset(key) {
      var p = PRESETS[key];
      if (!p) return;
      setActivePreset(key);
      $("c-out").value = String(p.outDays);
      $("c-free").value = String(p.freeDays);
      $("c-rt").value = String(p.dailyRate);
      $("c-st").value = String(p.stDaysSaved);
      $("c-vol").value = String(p.monthlyBoxes);
      render();
    }

    ["c-out", "c-free", "c-rt", "c-st", "c-vol"].forEach(function (id) {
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

    applyPreset("portLaLb");
  }

  function initAll() {
    var nodes = document.querySelectorAll('[data-exspeedite-widget="chassis-pool-reconcile"], #exspeedite-chassis-pool-reconcile-widget');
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
