/**
 * EXSPEEDITE Driver Settlement & Payroll Split Estimator Widget
 * Zero external dependencies, Shadow DOM isolated dark-glassmorphism HUD.
 * Supports Loaded + Empty Mileage Splits OR % of Linehaul, Stop Pay, Detention,
 * Fuel Card Advances, and Recurring Escrow/Lease Deductions.
 * Usage:
 *   <div data-exspeedite-widget="driver-settlement-split"></div>
 *   <script src="https://exspeedite.com/widgets/driver-settlement-split-widget.js" defer></script>
 */
(function () {
  "use strict";

  var PRESETS = {
    companyMileage: {
      mode: "mileage",
      loadedMi: 1050,
      loadedRate: 0.62,
      emptyMi: 120,
      emptyRate: 0.45,
      linehaul: 2950,
      pctShare: 28,
      stops: 2,
      stopRate: 50,
      detention: 75,
      fuelAdv: 0,
      escrow: 50
    },
    ownerOpPct: {
      mode: "percentage",
      loadedMi: 1080,
      loadedRate: 0.65,
      emptyMi: 100,
      emptyRate: 0.45,
      linehaul: 3400,
      pctShare: 75,
      stops: 1,
      stopRate: 50,
      detention: 150,
      fuelAdv: 680,
      escrow: 275
    },
    regionalMulti: {
      mode: "mileage",
      loadedMi: 420,
      loadedRate: 0.68,
      emptyMi: 65,
      emptyRate: 0.50,
      linehaul: 1450,
      pctShare: 30,
      stops: 5,
      stopRate: 45,
      detention: 100,
      fuelAdv: 0,
      escrow: 0
    }
  };

  function round2(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  function fmtMoney(n) {
    var v = isFinite(n) ? n : 0;
    var sign = v < 0 ? "-" : "";
    return sign + "$" + Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function evaluateSettlement(s) {
    var mode = s.mode === "percentage" ? "percentage" : "mileage";
    var loadedMi = Math.max(0, s.loadedMi);
    var emptyMi = Math.max(0, s.emptyMi);
    var totalMi = loadedMi + emptyMi;

    var basePay = mode === "percentage"
      ? round2(Math.max(0, s.linehaul) * (Math.max(0, Math.min(100, s.pctShare)) / 100))
      : round2(loadedMi * Math.max(0, s.loadedRate) + emptyMi * Math.max(0, s.emptyRate));

    var stopPay = round2(Math.max(0, s.stops) * Math.max(0, s.stopRate));
    var detentionPay = round2(Math.max(0, s.detention));
    var grossPay = round2(basePay + stopPay + detentionPay);

    var fuelAdv = round2(Math.max(0, s.fuelAdv));
    var escrow = round2(Math.max(0, s.escrow));
    var totalDeductions = round2(fuelAdv + escrow);

    var netPay = round2(grossPay - totalDeductions);
    var effectiveNetCpm = totalMi > 0 ? round2(netPay / totalMi) : 0;
    var effectiveGrossCpm = totalMi > 0 ? round2(grossPay / totalMi) : 0;

    var status = "SETTLEMENT READY";
    var pillClass = "pill-CLEAR";
    var barClass = "CLEAR";
    var headline = (mode === "percentage"
      ? s.pctShare + "% of " + fmtMoney(s.linehaul) + " linehaul"
      : loadedMi + " loaded + " + emptyMi + " empty mi") +
      " + " + fmtMoney(stopPay + detentionPay) + " accessorials - " + fmtMoney(totalDeductions) + " deductions.";

    if (netPay < 0) {
      status = "NEGATIVE SETTLEMENT";
      pillClass = "pill-FLAG";
      barClass = "FLAG";
      headline = "Deductions (" + fmtMoney(totalDeductions) + ") exceed gross pay (" + fmtMoney(grossPay) + ") — hold or split recurring escrow.";
    } else if (totalDeductions > grossPay * 0.45 && grossPay > 0) {
      status = "HIGH DEDUCTION RATIO";
      pillClass = "pill-WARN";
      barClass = "WARN";
      headline = "Fuel card advances & escrow consume " + Math.round((totalDeductions / grossPay) * 100) + "% of gross pay — verify fuel FTP import.";
    }

    var steps = [
      { n: 1, label: mode === "percentage" ? "Percentage-of-Linehaul Base Pay" : "Loaded / Empty Mileage Split Base Pay", status: fmtMoney(basePay) },
      { n: 2, label: "Extra Stop Pay & Verified Detention Pass-Through", status: "+" + fmtMoney(stopPay + detentionPay) },
      { n: 3, label: "Automated Fuel Card FTP Advance Reconciliation", status: fuelAdv > 0 ? "-" + fmtMoney(fuelAdv) : "$0.00" },
      { n: 4, label: "Recurring Maintenance Escrow & Lease Deductions", status: escrow > 0 ? "-" + fmtMoney(escrow) : "$0.00" },
      { n: 5, label: "1-Click PDF Pay Stub & QuickBooks / Sage Post", status: fmtMoney(netPay) + " NET" }
    ];

    return {
      mode: mode,
      totalMi: totalMi,
      basePay: basePay,
      grossPay: grossPay,
      totalDeductions: totalDeductions,
      netPay: netPay,
      effectiveNetCpm: effectiveNetCpm,
      effectiveGrossCpm: effectiveGrossCpm,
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
      ".mode-bar { display: flex; gap: 8px; margin-bottom: 10px; }",
      ".mode-btn { flex: 1; background: #0f172a; color: #94a3b8; border: 1px solid #334155; border-radius: 8px; padding: 7px 10px; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 11px; font-weight: 700; cursor: pointer; }",
      ".mode-btn.active { background: rgba(56, 189, 248, 0.16); color: #f8fafc; border-color: #38bdf8; }",
      ".grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin-bottom: 8px; }",
      "@media (max-width: 620px) { .grid-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }",
      "label.fld { display: block; font-size: 11px; font-weight: 600; color: #94a3b8; margin-bottom: 3px; }",
      "input[type='number'] { width: 100%; background: #020617; color: #f8fafc; border: 1px solid #334155; border-radius: 7px; padding: 6px 8px; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 12px; }",
      "input[type='number']:focus { outline: none; border-color: #38bdf8; }",
      ".hidden { display: none !important; }",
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
      ".kpi-v { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 16px; font-weight: 800; margin-top: 2px; color: #f8fafc; }",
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
      '<div class="card" role="region" aria-label="EXSPEEDITE Driver Settlement and Payroll Split Estimator">' +
      '  <div class="head">' +
      '    <div>' +
      '      <div class="kicker">EXSPEEDITE Driver Settlements &middot; Company &amp; Owner-Operator</div>' +
      '      <div class="title">Driver Settlement &amp; Payroll Split Estimator</div>' +
      '    </div>' +
      '    <div class="presets">' +
      '      <button type="button" class="pre-btn active" data-pre="companyMileage">Company Mileage</button>' +
      '      <button type="button" class="pre-btn" data-pre="ownerOpPct">Owner-Op 75%</button>' +
      '      <button type="button" class="pre-btn" data-pre="regionalMulti">Multi-Stop Regional</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="mode-bar">' +
      '    <button type="button" class="mode-btn active" id="m-mi">Loaded + Empty Mileage Split</button>' +
      '    <button type="button" class="mode-btn" id="m-pct">% of Linehaul Revenue</button>' +
      '  </div>' +
      '  <div id="row-mi" class="grid-4">' +
      '    <div><label class="fld" for="d-lmi">Loaded Miles</label><input id="d-lmi" type="number" min="0" step="10" value="1050"></div>' +
      '    <div><label class="fld" for="d-lrt">Loaded ($/mi)</label><input id="d-lrt" type="number" min="0" step="0.01" value="0.62"></div>' +
      '    <div><label class="fld" for="d-emi">Empty Miles</label><input id="d-emi" type="number" min="0" step="10" value="120"></div>' +
      '    <div><label class="fld" for="d-ert">Empty ($/mi)</label><input id="d-ert" type="number" min="0" step="0.01" value="0.45"></div>' +
      '  </div>' +
      '  <div id="row-pct" class="grid-4 hidden">' +
      '    <div><label class="fld" for="d-lh">Linehaul Rev ($)</label><input id="d-lh" type="number" min="0" step="50" value="3400"></div>' +
      '    <div><label class="fld" for="d-pct">Driver Share (%)</label><input id="d-pct" type="number" min="0" max="100" step="1" value="75"></div>' +
      '    <div><label class="fld" for="d-pmi">Loaded Miles (CPM)</label><input id="d-pmi" type="number" min="0" step="10" value="1080"></div>' +
      '    <div><label class="fld" for="d-pemi">Empty Miles (CPM)</label><input id="d-pemi" type="number" min="0" step="10" value="100"></div>' +
      '  </div>' +
      '  <div class="grid-4">' +
      '    <div><label class="fld" for="d-stp">Extra Stops (#)</label><input id="d-stp" type="number" min="0" step="1" value="2"></div>' +
      '    <div><label class="fld" for="d-srt">Stop Pay ($/stop)</label><input id="d-srt" type="number" min="0" step="5" value="50"></div>' +
      '    <div><label class="fld" for="d-det">Detention Pay ($)</label><input id="d-det" type="number" min="0" step="25" value="75"></div>' +
      '    <div><label class="fld" for="d-fuel">Fuel Advance ($)</label><input id="d-fuel" type="number" min="0" step="25" value="0"></div>' +
      '  </div>' +
      '  <div class="grid-4" style="grid-template-columns: repeat(2, minmax(0, 1fr));">' +
      '    <div><label class="fld" for="d-esc">Recurring Escrow / Lease Deduction ($)</label><input id="d-esc" type="number" min="0" step="25" value="50"></div>' +
      '    <div style="display:flex;align-items:flex-end;font-size:11px;color:#94a3b8;padding-bottom:6px;">Effective $/mi divides Net Settlement by Total Miles (loaded + empty).</div>' +
      '  </div>' +
      '  <div id="status-bar" class="status-bar CLEAR">' +
      '    <div><span id="status-pill" class="pill pill-CLEAR">SETTLEMENT READY</span> <strong id="status-msg" style="margin-left:8px;font-size:12.5px;"></strong></div>' +
      '    <span id="status-tag" style="font-family:\'IBM Plex Mono\',monospace;font-size:11px;color:#38bdf8;"></span>' +
      '  </div>' +
      '  <div class="kpi-row">' +
      '    <div class="kpi"><div class="kpi-k">Gross Driver Pay</div><div class="kpi-v" id="k-gross" style="color:#38bdf8;">$880.00</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Deductions</div><div class="kpi-v" id="k-ded" style="color:#fbbf24;">$50.00</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Net Settlement</div><div class="kpi-v" id="k-net" style="color:#34d399;">$830.00</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Effective Net $/mi</div><div class="kpi-v" id="k-cpm">$0.71/mi</div></div>' +
      '  </div>' +
      '  <div class="pkt-box">' +
      '    <div class="pkt-hdr">EXSPEEDITE Settlement Breakdown &amp; 1-Click Pay Stub Summary</div>' +
      '    <div id="out-steps"></div>' +
      '  </div>' +
      '  <div class="foot">' +
      '    <span>Mileage Splits &middot; % Pay &middot; Fuel Card FTP &middot; Recurring Escrow</span>' +
      '    <span><a href="https://exspeedite.com/driver-settlement-payroll-split-calculator" target="_blank" rel="noopener">Powered by EXSPEEDITE TMS &mdash; 1-Click Pay Stubs</a></span>' +
      '  </div>' +
      "</div>";

    var $ = function (id) { return root.getElementById(id); };
    var currentMode = "mileage";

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

    function setMode(mode) {
      currentMode = mode === "percentage" ? "percentage" : "mileage";
      $("m-mi").classList.toggle("active", currentMode === "mileage");
      $("m-pct").classList.toggle("active", currentMode === "percentage");
      $("row-mi").classList.toggle("hidden", currentMode !== "mileage");
      $("row-pct").classList.toggle("hidden", currentMode !== "percentage");
      render();
    }

    function readState() {
      var lmi = currentMode === "percentage" ? parseFloat($("d-pmi").value) : parseFloat($("d-lmi").value);
      var emi = currentMode === "percentage" ? parseFloat($("d-pemi").value) : parseFloat($("d-emi").value);
      return {
        mode: currentMode,
        loadedMi: Math.max(0, lmi || 0),
        loadedRate: Math.max(0, parseFloat($("d-lrt").value) || 0),
        emptyMi: Math.max(0, emi || 0),
        emptyRate: Math.max(0, parseFloat($("d-ert").value) || 0),
        linehaul: Math.max(0, parseFloat($("d-lh").value) || 0),
        pctShare: Math.max(0, parseFloat($("d-pct").value) || 0),
        stops: Math.max(0, parseFloat($("d-stp").value) || 0),
        stopRate: Math.max(0, parseFloat($("d-srt").value) || 0),
        detention: Math.max(0, parseFloat($("d-det").value) || 0),
        fuelAdv: Math.max(0, parseFloat($("d-fuel").value) || 0),
        escrow: Math.max(0, parseFloat($("d-esc").value) || 0)
      };
    }

    function render() {
      var res = evaluateSettlement(readState());
      $("status-bar").className = "status-bar " + res.barClass;
      $("status-pill").className = "pill " + res.pillClass;
      $("status-pill").textContent = res.status;
      $("status-msg").textContent = res.headline;
      $("status-tag").textContent = res.totalMi.toLocaleString("en-US") + " TOTAL MI";

      $("k-gross").textContent = fmtMoney(res.grossPay);
      $("k-ded").textContent = fmtMoney(res.totalDeductions);
      $("k-net").textContent = fmtMoney(res.netPay);
      $("k-net").style.color = res.netPay >= 0 ? "#34d399" : "#f87171";
      $("k-cpm").textContent = fmtMoney(res.effectiveNetCpm) + "/mi";

      $("out-steps").innerHTML = res.steps.map(function (st) {
        return '<div class="pkt-row"><span>' + st.n + ". " + st.label + '</span><span class="pkt-st">' + st.status + "</span></div>";
      }).join("");
    }

    function applyPreset(key) {
      var p = PRESETS[key];
      if (!p) return;
      setActivePreset(key);
      $("d-lmi").value = String(p.loadedMi);
      $("d-lrt").value = String(p.loadedRate);
      $("d-emi").value = String(p.emptyMi);
      $("d-ert").value = String(p.emptyRate);
      $("d-lh").value = String(p.linehaul);
      $("d-pct").value = String(p.pctShare);
      $("d-pmi").value = String(p.loadedMi);
      $("d-pemi").value = String(p.emptyMi);
      $("d-stp").value = String(p.stops);
      $("d-srt").value = String(p.stopRate);
      $("d-det").value = String(p.detention);
      $("d-fuel").value = String(p.fuelAdv);
      $("d-esc").value = String(p.escrow);
      setMode(p.mode);
    }

    $("m-mi").addEventListener("click", function () { setActivePreset(null); setMode("mileage"); });
    $("m-pct").addEventListener("click", function () { setActivePreset(null); setMode("percentage"); });

    ["d-lmi", "d-lrt", "d-emi", "d-ert", "d-lh", "d-pct", "d-pmi", "d-pemi", "d-stp", "d-srt", "d-det", "d-fuel", "d-esc"].forEach(function (id) {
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

    applyPreset("companyMileage");
  }

  function initAll() {
    var nodes = document.querySelectorAll('[data-exspeedite-widget="driver-settlement-split"], #exspeedite-driver-settlement-split-widget');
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
