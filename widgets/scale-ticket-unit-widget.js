/**
 * EXSPEEDITE TMS Embeddable Scale Ticket Vision OCR & Unit-Weight Rating Widget
 * Zero external dependencies, Shadow DOM isolated dark-glassmorphism HUD.
 * Usage:
 *   <div data-exspeedite-widget="scale-ticket-unit"></div>
 *   <script src="https://exspeedite.com/widgets/scale-ticket-unit-widget.js" defer></script>
 */
(function () {
  "use strict";

  var COMMODITIES = [
    { id: "corn", label: "Corn (56 lb/bu)", pack: "USDA Grain", unit: "bu", unitName: "Bushels", lbPerUnit: 56, defCust: 0.38, defCarr: 0.30 },
    { id: "soybeans", label: "Soybeans (60 lb/bu)", pack: "USDA Grain", unit: "bu", unitName: "Bushels", lbPerUnit: 60, defCust: 0.42, defCarr: 0.33 },
    { id: "wheat", label: "Wheat (60 lb/bu)", pack: "USDA Grain", unit: "bu", unitName: "Bushels", lbPerUnit: 60, defCust: 0.41, defCarr: 0.32 },
    { id: "milo", label: "Milo / Sorghum (56 lb/bu)", pack: "USDA Grain", unit: "bu", unitName: "Bushels", lbPerUnit: 56, defCust: 0.38, defCarr: 0.30 },
    { id: "oats", label: "Oats (32 lb/bu)", pack: "USDA Grain", unit: "bu", unitName: "Bushels", lbPerUnit: 32, defCust: 0.25, defCarr: 0.19 },
    { id: "barley", label: "Barley (48 lb/bu)", pack: "USDA Grain", unit: "bu", unitName: "Bushels", lbPerUnit: 48, defCust: 0.34, defCarr: 0.27 },
    { id: "canola", label: "Canola (50 lb/bu)", pack: "USDA Grain", unit: "bu", unitName: "Bushels", lbPerUnit: 50, defCust: 0.36, defCarr: 0.28 },
    { id: "aggregates", label: "Aggregates / Gravel (2,000 lb/ton)", pack: "Aggregates", unit: "ton", unitName: "Short Tons", lbPerUnit: 2000, defCust: 18.50, defCarr: 14.75 },
    { id: "diesel", label: "Diesel Fuel (7.10 lb/gal)", pack: "Bulk Liquids", unit: "gal", unitName: "Gallons", lbPerUnit: 7.10, defCust: 0.085, defCarr: 0.068 },
    { id: "uan28", label: "UAN 28% Fertilizer (10.65 lb/gal)", pack: "Bulk Liquids", unit: "gal", unitName: "Gallons", lbPerUnit: 10.65, defCust: 0.115, defCarr: 0.092 },
    { id: "molasses", label: "Liquid Molasses (11.00 lb/gal)", pack: "Bulk Liquids", unit: "gal", unitName: "Gallons", lbPerUnit: 11.00, defCust: 0.125, defCarr: 0.098 },
    { id: "scrap", label: "Scrap / Steel Coils (100 lb/CWT)", pack: "Scrap & Steel", unit: "cwt", unitName: "CWT", lbPerUnit: 100, defCust: 1.65, defCarr: 1.32 }
  ];

  var UNIT_MODES = [
    { id: "native", label: "Commodity Native" },
    { id: "ton", label: "Short Ton (2,000 lb)", lbPerUnit: 2000, unit: "ton", unitName: "Short Tons" },
    { id: "cwt", label: "CWT (100 lb)", lbPerUnit: 100, unit: "cwt", unitName: "CWT" }
  ];

  function fmtMoney(n) {
    var val = isFinite(n) ? n : 0;
    return "$" + val.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function fmtNum(n, dec) {
    var val = isFinite(n) ? n : 0;
    return val.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }

  function buildStyles() {
    return [
      ":host { display: block; width: 100%; max-width: 680px; font-family: 'Manrope', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #f8fafc; }",
      "* { box-sizing: border-box; }",
      ".card { background: linear-gradient(180deg, #0b1326 0%, #060b16 100%); border: 1px solid rgba(56, 189, 248, 0.34); border-radius: 14px; padding: 20px; box-shadow: 0 18px 42px rgba(0, 0, 0, 0.42); }",
      ".head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: 12px; border-bottom: 1px solid #1e293b; margin-bottom: 14px; }",
      ".kicker { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: #34d399; }",
      ".title { font-size: 17px; font-weight: 800; color: #f8fafc; margin: 2px 0 0; }",
      ".pill { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 10.5px; font-weight: 700; padding: 4px 10px; border-radius: 999px; background: rgba(16, 185, 129, 0.14); color: #34d399; border: 1px solid rgba(52, 211, 153, 0.42); }",
      ".grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }",
      ".grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-top: 12px; }",
      "@media (max-width: 560px) { .grid, .grid-3 { grid-template-columns: 1fr; } }",
      "label { display: block; font-size: 11.5px; font-weight: 600; color: #94a3b8; margin-bottom: 4px; }",
      "select, input[type='number'] { width: 100%; background: #020617; color: #f8fafc; border: 1px solid #334155; border-radius: 8px; padding: 8px 10px; font-size: 13px; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; outline: none; }",
      "select:focus, input[type='number']:focus { border-color: #38bdf8; box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.18); }",
      ".unit-bar { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }",
      ".unit-btn { background: #0f172a; color: #cbd5e1; border: 1px solid #334155; border-radius: 7px; padding: 6px 10px; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 11px; font-weight: 600; cursor: pointer; transition: all 0.15s; }",
      ".unit-btn.active { background: rgba(167, 139, 250, 0.18); border-color: #a78bfa; color: #ede9fe; }",
      ".toggle-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-top: 12px; padding: 10px 12px; background: rgba(15, 23, 42, 0.85); border: 1px solid #1e293b; border-radius: 10px; }",
      ".toggle-lbl { display: flex; align-items: center; gap: 8px; cursor: pointer; margin: 0; font-size: 12.5px; font-weight: 700; color: #f8fafc; }",
      ".toggle-lbl input { width: 16px; height: 16px; accent-color: #10b981; cursor: pointer; }",
      ".guard-note { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 11px; color: #34d399; }",
      ".guard-note.warn { color: #f59e0b; }",
      ".dot-banner { margin-top: 10px; padding: 9px 12px; border-radius: 9px; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 11.5px; display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }",
      ".dot-ok { background: rgba(16, 185, 129, 0.10); border: 1px solid rgba(52, 211, 153, 0.35); color: #6ee7b7; }",
      ".dot-warn { background: rgba(248, 113, 113, 0.14); border: 1px solid rgba(248, 113, 113, 0.52); color: #fecaca; }",
      ".preset-btn { background: rgba(56, 189, 248, 0.14); color: #7dd3fc; border: 1px solid rgba(56, 189, 248, 0.4); border-radius: 6px; padding: 3px 8px; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 10.5px; cursor: pointer; }",
      ".kpi-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-top: 14px; }",
      "@media (max-width: 560px) { .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }",
      ".kpi { background: #030712; border: 1px solid #1e293b; border-radius: 10px; padding: 10px 12px; }",
      ".kpi-label { font-size: 10.5px; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.04em; }",
      ".kpi-val { font-size: 18px; font-weight: 800; color: #f8fafc; margin-top: 3px; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; }",
      ".kpi-sub { font-size: 11px; color: #64748b; margin-top: 2px; }",
      ".kpi.accent-cyan { border-color: rgba(56, 189, 248, 0.4); } .kpi.accent-cyan .kpi-val { color: #38bdf8; }",
      ".kpi.accent-em { border-color: rgba(52, 211, 153, 0.45); } .kpi.accent-em .kpi-val { color: #34d399; }",
      ".kpi.accent-am { border-color: rgba(245, 158, 11, 0.45); } .kpi.accent-am .kpi-val { color: #fbbf24; }",
      ".sync-strip { margin-top: 12px; padding: 9px 12px; border-radius: 9px; background: rgba(7, 13, 26, 0.92); border: 1px solid rgba(52, 211, 153, 0.28); display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; font-size: 11px; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; color: #cbd5e1; }",
      ".sync-badge { color: #34d399; font-weight: 700; }",
      ".sync-item { display: inline-flex; align-items: center; gap: 5px; }",
      ".dot { width: 7px; height: 7px; border-radius: 50%; background: #34d399; display: inline-block; }",
      ".foot { margin-top: 12px; padding-top: 10px; border-top: 1px solid #1e293b; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px; font-size: 11.5px; color: #94a3b8; }",
      ".foot a { color: #38bdf8; text-decoration: none; font-weight: 700; }",
      ".foot a:hover { text-decoration: underline; }"
    ].join("\n");
  }

  function mountWidget(host) {
    if (!host || host.getAttribute("data-exp-mounted") === "1") return;
    host.setAttribute("data-exp-mounted", "1");

    var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
    var activeUnitMode = "native";

    var optionsHtml = "";
    var lastPack = "";
    COMMODITIES.forEach(function (c) {
      if (c.pack !== lastPack) {
        if (lastPack) optionsHtml += "</optgroup>";
        optionsHtml += '<optgroup label="' + c.pack + '">';
        lastPack = c.pack;
      }
      optionsHtml += '<option value="' + c.id + '">' + c.label + "</option>";
    });
    if (lastPack) optionsHtml += "</optgroup>";

    root.innerHTML =
      "<style>" + buildStyles() + "</style>" +
      '<div class="card" role="region" aria-label="EXSPEEDITE Scale Ticket Unit-Weight Rating Calculator">' +
      '  <div class="head">' +
      '    <div>' +
      '      <div class="kicker">EXSPEEDITE AI 2026 &middot; Scale Ticket Vision OCR</div>' +
      '      <div class="title">Bulk &amp; Ag Scale Ticket Unit-Weight Calculator</div>' +
      '    </div>' +
      '    <span class="pill">4-Way Penny-Accurate Sync</span>' +
      '  </div>' +
      '  <div class="grid">' +
      '    <div>' +
      '      <label for="exp-comm">Commodity Seed Pack</label>' +
      '      <select id="exp-comm">' + optionsHtml + "</select>" +
      '    </div>' +
      '    <div>' +
      '      <label>Per-Load Unit Switcher (Zero Dupes)</label>' +
      '      <div class="unit-bar" id="exp-unit-bar">' +
      '        <button type="button" class="unit-btn active" data-mode="native">Native Unit</button>' +
      '        <button type="button" class="unit-btn" data-mode="ton">Short Ton</button>' +
      '        <button type="button" class="unit-btn" data-mode="cwt">CWT</button>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="grid-3">' +
      '    <div><label for="exp-gross">Gross Weight (lb)</label><input id="exp-gross" type="number" min="0" step="10" value="79420"></div>' +
      '    <div><label for="exp-tare">Tare Weight (lb)</label><input id="exp-tare" type="number" min="0" step="10" value="28100"></div>' +
      '    <div><label for="exp-dock">Mill Dockage / Shrink (lb)</label><input id="exp-dock" type="number" min="0" step="10" value="1240"></div>' +
      '  </div>' +
      '  <div class="toggle-row">' +
      '    <label class="toggle-lbl"><input id="exp-guard" type="checkbox" checked> Dockage Guard (Default ON &mdash; Bill Actual Highway Weight)</label>' +
      '    <span id="exp-guard-note" class="guard-note"></span>' +
      '  </div>' +
      '  <div id="exp-dot-banner" class="dot-banner dot-ok"></div>' +
      '  <div class="grid" style="margin-top:12px;">' +
      '    <div><label id="exp-cust-lbl" for="exp-cust">Customer Rate ($ / bu)</label><input id="exp-cust" type="number" min="0" step="0.01" value="0.38"></div>' +
      '    <div><label id="exp-carr-lbl" for="exp-carr">Carrier / Driver Rate ($ / bu)</label><input id="exp-carr" type="number" min="0" step="0.01" value="0.30"></div>' +
      '  </div>' +
      '  <div class="kpi-grid">' +
      '    <div class="kpi"><div class="kpi-label">Billable Net Wt</div><div class="kpi-val" id="out-net">51,320 lb</div><div class="kpi-sub" id="out-net-sub">Actual hauled weight</div></div>' +
      '    <div class="kpi accent-cyan"><div class="kpi-label" id="out-unit-lbl">Converted Units</div><div class="kpi-val" id="out-units">916.43 bu</div><div class="kpi-sub" id="out-alt">25.66 tons &middot; 513.20 CWT</div></div>' +
      '    <div class="kpi"><div class="kpi-label">Customer Revenue</div><div class="kpi-val" id="out-rev">$348.24</div><div class="kpi-sub">AR Invoice Line</div></div>' +
      '    <div class="kpi"><div class="kpi-label">Carrier / Driver Pay</div><div class="kpi-val" id="out-pay">$274.93</div><div class="kpi-sub">AP &amp; Settlement</div></div>' +
      '    <div class="kpi accent-em"><div class="kpi-label">Gross Margin</div><div class="kpi-val" id="out-margin">$73.31</div><div class="kpi-sub" id="out-margin-pct">21.1% margin</div></div>' +
      '    <div class="kpi accent-am"><div class="kpi-label">Dockage Protected</div><div class="kpi-val" id="out-saved">$8.41</div><div class="kpi-sub" id="out-saved-sub">Hauler revenue shielded</div></div>' +
      '  </div>' +
      '  <div class="sync-strip">' +
      '    <span class="sync-badge">4-WAY SYNC:</span>' +
      '    <span class="sync-item"><span class="dot"></span>Customer Billing</span>' +
      '    <span class="sync-item"><span class="dot"></span>Carrier Pay</span>' +
      '    <span class="sync-item"><span class="dot"></span>Driver Payroll</span>' +
      '    <span class="sync-item"><span class="dot"></span>QBO / Sage Intacct</span>' +
      '  </div>' +
      '  <div class="foot">' +
      '    <span>Zero API keys &middot; 100% client-side calculation</span>' +
      '    <span>Powered by <a href="https://exspeedite.com/scale-ticket-vision-ocr-unit-rating" target="_blank" rel="noopener">EXSPEEDITE TMS Scale Ticket Vision OCR</a></span>' +
      '  </div>' +
      "</div>";

    var $ = function (id) { return root.getElementById(id); };
    var selComm = $("exp-comm");
    var inGross = $("exp-gross");
    var inTare = $("exp-tare");
    var inDock = $("exp-dock");
    var chkGuard = $("exp-guard");
    var inCust = $("exp-cust");
    var inCarr = $("exp-carr");
    var unitBar = $("exp-unit-bar");

    function getComm() {
      var id = selComm.value;
      for (var i = 0; i < COMMODITIES.length; i++) {
        if (COMMODITIES[i].id === id) return COMMODITIES[i];
      }
      return COMMODITIES[0];
    }

    function getActiveSpec(comm) {
      if (activeUnitMode === "ton") {
        return { lbPerUnit: 2000, unit: "ton", unitName: "Short Tons" };
      }
      if (activeUnitMode === "cwt") {
        return { lbPerUnit: 100, unit: "cwt", unitName: "CWT" };
      }
      return { lbPerUnit: comm.lbPerUnit, unit: comm.unit, unitName: comm.unitName };
    }

    function syncDefaultRates(prevLb, nextLb) {
      var cVal = parseFloat(inCust.value);
      var pVal = parseFloat(inCarr.value);
      if (isFinite(cVal) && prevLb > 0 && nextLb > 0) {
        var factor = nextLb / prevLb;
        inCust.value = (cVal * factor).toFixed(nextLb >= 100 ? 2 : 3);
        inCarr.value = ((isFinite(pVal) ? pVal : 0) * factor).toFixed(nextLb >= 100 ? 2 : 3);
      }
    }

    var currentLbPerUnit = COMMODITIES[0].lbPerUnit;

    function recalc() {
      var comm = getComm();
      var spec = getActiveSpec(comm);
      var gross = Math.max(0, parseFloat(inGross.value) || 0);
      var tare = Math.max(0, parseFloat(inTare.value) || 0);
      var dock = Math.max(0, parseFloat(inDock.value) || 0);
      var guardOn = chkGuard.checked;
      var custRate = Math.max(0, parseFloat(inCust.value) || 0);
      var carrRate = Math.max(0, parseFloat(inCarr.value) || 0);

      var actualNet = Math.max(0, gross - tare);
      var billableNet = guardOn ? actualNet : Math.max(0, actualNet - dock);
      var units = billableNet / spec.lbPerUnit;
      var rev = Math.round(units * custRate * 100) / 100;
      var pay = Math.round(units * carrRate * 100) / 100;
      var margin = Math.round((rev - pay) * 100) / 100;
      var marginPct = rev > 0 ? (margin / rev) * 100 : 0;

      var dockUnits = Math.min(actualNet, dock) / spec.lbPerUnit;
      var dockDelta = Math.round(dockUnits * custRate * 100) / 100;

      $("exp-cust-lbl").textContent = "Customer Rate ($ / " + spec.unit + ")";
      $("exp-carr-lbl").textContent = "Carrier / Driver Rate ($ / " + spec.unit + ")";
      $("out-unit-lbl").textContent = spec.unitName + " (" + spec.lbPerUnit + " lb)";
      $("out-net").textContent = fmtNum(billableNet, 0) + " lb";
      $("out-net-sub").textContent = guardOn
        ? "Actual highway net (dockage ignored)"
        : "Reduced by " + fmtNum(dock, 0) + " lb mill shrink";

      $("out-units").textContent = fmtNum(units, 2) + " " + spec.unit;
      var tonsEq = billableNet / 2000;
      var cwtEq = billableNet / 100;
      $("out-alt").textContent = fmtNum(tonsEq, 2) + " tons \u00b7 " + fmtNum(cwtEq, 2) + " CWT";

      $("out-rev").textContent = fmtMoney(rev);
      $("out-pay").textContent = fmtMoney(pay);
      $("out-margin").textContent = fmtMoney(margin);
      $("out-margin-pct").textContent = fmtNum(marginPct, 1) + "% gross margin";

      var guardNote = $("exp-guard-note");
      if (guardOn) {
        guardNote.className = "guard-note";
        guardNote.textContent = "SHIELD ACTIVE: +" + fmtMoney(dockDelta) + " protected";
        $("out-saved").textContent = fmtMoney(dockDelta);
        $("out-saved-sub").textContent = "Hauler revenue shielded";
      } else {
        guardNote.className = "guard-note warn";
        guardNote.textContent = "GUARD OFF: -" + fmtMoney(dockDelta) + " lost to dockage";
        $("out-saved").textContent = "-" + fmtMoney(dockDelta);
        $("out-saved-sub").textContent = "Lost to elevator dockage";
      }

      var dotBanner = $("exp-dot-banner");
      if (gross > 80000) {
        var over = gross - 80000;
        dotBanner.className = "dot-banner dot-warn";
        dotBanner.innerHTML =
          '<span><strong>DOT &gt; 80,000 LB OVERWEIGHT ADVISORY:</strong> +' + fmtNum(over, 0) + ' lb over federal gross limit (non-blocking &mdash; billing unlocked; permit-toggleable)</span>' +
          '<button type="button" class="preset-btn" id="exp-dot-reset">Set Legal 79,420 lb</button>';
        var resetBtn = $("exp-dot-reset");
        if (resetBtn) {
          resetBtn.addEventListener("click", function () {
            inGross.value = "79420";
            recalc();
          });
        }
      } else {
        dotBanner.className = "dot-banner dot-ok";
        dotBanner.innerHTML =
          '<span><strong>DOT GROSS CHECK OK:</strong> ' + fmtNum(gross, 0) + ' lb &le; 80,000 lb federal limit</span>' +
          '<button type="button" class="preset-btn" id="exp-dot-test">Simulate 82,400 lb Overweight</button>';
        var testBtn = $("exp-dot-test");
        if (testBtn) {
          testBtn.addEventListener("click", function () {
            inGross.value = "82400";
            recalc();
          });
        }
      }
    }

    selComm.addEventListener("change", function () {
      var comm = getComm();
      activeUnitMode = "native";
      currentLbPerUnit = comm.lbPerUnit;
      inCust.value = comm.defCust.toFixed(comm.lbPerUnit >= 100 ? 2 : 3);
      inCarr.value = comm.defCarr.toFixed(comm.lbPerUnit >= 100 ? 2 : 3);
      var btns = unitBar.querySelectorAll(".unit-btn");
      for (var i = 0; i < btns.length; i++) {
        btns[i].classList.toggle("active", btns[i].getAttribute("data-mode") === "native");
      }
      recalc();
    });

    unitBar.addEventListener("click", function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest(".unit-btn") : null;
      if (!btn) return;
      var nextMode = btn.getAttribute("data-mode");
      if (!nextMode || nextMode === activeUnitMode) return;
      var comm = getComm();
      var prevLb = currentLbPerUnit;
      activeUnitMode = nextMode;
      var nextSpec = getActiveSpec(comm);
      currentLbPerUnit = nextSpec.lbPerUnit;
      syncDefaultRates(prevLb, nextSpec.lbPerUnit);
      var btns = unitBar.querySelectorAll(".unit-btn");
      for (var i = 0; i < btns.length; i++) {
        btns[i].classList.toggle("active", btns[i].getAttribute("data-mode") === activeUnitMode);
      }
      recalc();
    });

    [inGross, inTare, inDock, inCust, inCarr].forEach(function (el) {
      el.addEventListener("input", recalc);
    });
    chkGuard.addEventListener("change", recalc);

    recalc();
  }

  function initAll() {
    var nodes = document.querySelectorAll('[data-exspeedite-widget="scale-ticket-unit"], #exspeedite-scale-ticket-widget');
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
