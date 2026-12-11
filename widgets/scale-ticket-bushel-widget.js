/**
 * EXSPEEDITE USDA Grain Bushel, Aggregates Tonnage & Dockage Protection Calculator Widget
 * Zero external dependencies, Shadow DOM isolated dark-glassmorphism HUD.
 * Calculates penny-accurate Raw Highway Net vs. Docked Net with Dockage Protection default ON
 * and non-blocking DOT >80,000 lb overweight advisory.
 * Usage:
 *   <div data-exspeedite-widget="scale-ticket-bushel"></div>
 *   <script src="https://exspeedite.com/widgets/scale-ticket-bushel-widget.js" defer></script>
 */
(function () {
  "use strict";

  var COMMODITIES = {
    corn: { label: "USDA Corn (56 lb/bu)", lbsPerUnit: 56, unit: "bu" },
    soyWheat: { label: "USDA Soybeans / Wheat (60 lb/bu)", lbsPerUnit: 60, unit: "bu" },
    oats: { label: "USDA Oats (32 lb/bu)", lbsPerUnit: 32, unit: "bu" },
    gravel: { label: "Gravel / Aggregates (2,000 lb Short Ton)", lbsPerUnit: 2000, unit: "ton" }
  };

  var PRESETS = {
    cornHarvest: {
      gross: 79600,
      tare: 26400,
      commodity: "corn",
      dockagePct: 2.5,
      rate: 0.42,
      dockageProtection: true
    },
    overweightBeans: {
      gross: 84200,
      tare: 27000,
      commodity: "soyWheat",
      dockagePct: 3.0,
      rate: 0.48,
      dockageProtection: true
    },
    gravelDump: {
      gross: 78500,
      tare: 28500,
      commodity: "gravel",
      dockagePct: 0,
      rate: 14.50,
      dockageProtection: true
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

  function fmtNum(n, digits) {
    var v = isFinite(n) ? n : 0;
    return v.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  }

  function evaluateTicket(s) {
    var comm = COMMODITIES[s.commodity] || COMMODITIES.corn;
    var gross = Math.max(0, s.gross);
    var tare = Math.max(0, s.tare);
    var rawNetLbs = Math.max(0, gross - tare);
    var dockagePct = Math.max(0, Math.min(50, s.dockagePct));
    var dockedNetLbs = round2(rawNetLbs * (1 - dockagePct / 100));

    var rawUnits = round2(rawNetLbs / comm.lbsPerUnit);
    var dockedUnits = round2(dockedNetLbs / comm.lbsPerUnit);

    var rate = Math.max(0, s.rate);
    var rawTotal = round2(rawUnits * rate);
    var dockedTotal = round2(dockedUnits * rate);
    var dockageDelta = round2(rawTotal - dockedTotal);

    var billableUnits = s.dockageProtection ? rawUnits : dockedUnits;
    var billableTotal = s.dockageProtection ? rawTotal : dockedTotal;
    var overweightLbs = Math.max(0, gross - 80000);
    var isOverweight = overweightLbs > 0;

    var status = "DOCKAGE PROTECTED";
    var pillClass = "pill-CLEAR";
    var barClass = "CLEAR";
    var headline = "Billing on Raw Highway Net (" + fmtNum(rawUnits, 2) + " " + comm.unit + ") — " + fmtMoney(dockageDelta) + " shielded from elevator dockage.";

    if (rawNetLbs <= 0) {
      status = "CHECK WEIGHTS";
      pillClass = "pill-WARN";
      barClass = "WARN";
      headline = "Gross weight must exceed Tare weight to calculate net payload.";
    } else if (!s.dockageProtection && dockagePct > 0) {
      status = "DOCKAGE DEDUCTED";
      pillClass = "pill-WARN";
      barClass = "WARN";
      headline = "Dockage Protection OFF — carrier freight pay reduced by " + fmtMoney(dockageDelta) + " (" + dockagePct.toFixed(1) + "% shrink).";
    } else if (isOverweight) {
      status = "OVERWEIGHT ADVISORY";
      pillClass = "pill-WARN";
      barClass = "WARN";
      headline = "Gross " + fmtNum(gross, 0) + " lbs exceeds 80,000 lb federal limit by " + fmtNum(overweightLbs, 0) + " lbs (non-blocking) — billing remains active.";
    } else if (dockagePct === 0) {
      status = "CLEAN SCALE TICKET";
      pillClass = "pill-CLEAR";
      barClass = "CLEAR";
      headline = "Zero dockage on ticket — " + fmtNum(rawNetLbs, 0) + " net lbs = " + fmtNum(rawUnits, 2) + " " + comm.unit + " @ " + fmtMoney(rate) + "/" + comm.unit + ".";
    }

    var alerts = [];
    if (isOverweight) {
      alerts.push({
        code: "DOT_OVERWEIGHT_ADVISORY",
        sev: "WARN",
        msg: "Non-blocking advisory: Gross weight (" + fmtNum(gross, 0) + " lbs) is " + fmtNum(overweightLbs, 0) + " lbs over 80,000 lb federal interstate GVWR. Verify state ag/harvest exemption or overweight permit."
      });
    }
    if (dockagePct > 0) {
      alerts.push({
        code: s.dockageProtection ? "DOCKAGE_PROTECTION_ON" : "DOCKAGE_REVENUE_LEAK",
        sev: s.dockageProtection ? "SAVINGS" : "FLAG",
        msg: s.dockageProtection
          ? "Dockage Protection ON: Carrier hauled " + fmtNum(rawNetLbs, 0) + " lbs (" + fmtNum(rawUnits, 2) + " " + comm.unit + ") vs. docked " + fmtNum(dockedNetLbs, 0) + " lbs (" + fmtNum(dockedUnits, 2) + " " + comm.unit + ") — protecting " + fmtMoney(dockageDelta) + "."
          : "Dockage Protection OFF: Elevator " + dockagePct.toFixed(1) + "% shrink cuts billable units from " + fmtNum(rawUnits, 2) + " to " + fmtNum(dockedUnits, 2) + " " + comm.unit + " (-" + fmtMoney(dockageDelta) + ")."
      });
    }

    var steps = [
      { n: 1, label: "Scale Ticket Vision OCR (Gross / Tare / Net Capture)", status: fmtNum(gross, 0) + " - " + fmtNum(tare, 0) + " = " + fmtNum(rawNetLbs, 0) + " LBS" },
      { n: 2, label: "USDA Test Weight / Short Ton Unit Conversion", status: comm.lbsPerUnit + " LB/" + comm.unit.toUpperCase() + " -> " + fmtNum(rawUnits, 2) + " " + comm.unit.toUpperCase() },
      { n: 3, label: "Dockage Protection Billing Rule (Default ON)", status: s.dockageProtection ? "RAW NET (" + fmtMoney(dockageDelta) + " SAVED)" : "DOCKED NET (-" + fmtMoney(dockageDelta) + ")" },
      { n: 4, label: "Non-Blocking DOT 80,000 lb GVWR Safety Check", status: isOverweight ? "+" + fmtNum(overweightLbs, 0) + " LBS ADVISORY" : "WITHIN 80K LIMIT" },
      { n: 5, label: "Penny-Accurate Freight Invoice & Driver Settlement", status: fmtMoney(billableTotal) + " READY" }
    ];

    return {
      comm: comm,
      rawNetLbs: rawNetLbs,
      dockedNetLbs: dockedNetLbs,
      rawUnits: rawUnits,
      dockedUnits: dockedUnits,
      billableUnits: billableUnits,
      billableTotal: billableTotal,
      dockageDelta: dockageDelta,
      isOverweight: isOverweight,
      overweightLbs: overweightLbs,
      dockageProtection: s.dockageProtection,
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
      ".toggle-box { display: flex; align-items: center; gap: 8px; background: rgba(15, 23, 42, 0.85); border: 1px solid #334155; border-radius: 7px; padding: 6px 9px; height: 32px; cursor: pointer; font-size: 11.5px; font-weight: 700; color: #e2e8f0; }",
      ".toggle-box input { accent-color: #34d399; width: 15px; height: 15px; cursor: pointer; }",
      ".status-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding: 11px 14px; border-radius: 10px; margin: 10px 0; border: 1px solid #1e293b; background: #030712; }",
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
      ".alert-list { margin: 0 0 10px; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px; }",
      ".alert-item { font-size: 11.5px; padding: 7px 10px; border-radius: 8px; background: rgba(245, 158, 11, 0.12); border: 1px solid rgba(251, 191, 36, 0.45); color: #fef3c7; }",
      ".alert-item.SAVINGS { background: rgba(16, 185, 129, 0.12); border-color: rgba(52, 211, 153, 0.45); color: #a7f3d0; }",
      ".alert-item.FLAG { background: rgba(248, 113, 113, 0.12); border-color: rgba(248, 113, 113, 0.45); color: #fecaca; }",
      ".alert-item code { color: #fbbf24; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-weight: 700; }",
      ".alert-item.SAVINGS code { color: #34d399; }",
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
      '<div class="card" role="region" aria-label="EXSPEEDITE USDA Grain Bushel Aggregates Tonnage and Dockage Protection Calculator">' +
      '  <div class="head">' +
      '    <div>' +
      '      <div class="kicker">EXSPEEDITE Bulk Scale Ticket OCR &middot; Unit-Weight Rating</div>' +
      '      <div class="title">USDA Grain Bushel, Aggregates Tonnage &amp; Dockage Protection Calculator</div>' +
      '    </div>' +
      '    <div class="presets">' +
      '      <button type="button" class="pre-btn active" data-pre="cornHarvest">Corn Hopper (56 lb)</button>' +
      '      <button type="button" class="pre-btn" data-pre="overweightBeans">Soybeans 84.2k (DOT)</button>' +
      '      <button type="button" class="pre-btn" data-pre="gravelDump">Gravel Short Ton</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="grid-3">' +
      '    <div><label class="fld" for="st-gross">Gross Weight (lbs)</label><input id="st-gross" type="number" min="0" step="100" value="79600"></div>' +
      '    <div><label class="fld" for="st-tare">Tare Weight (lbs)</label><input id="st-tare" type="number" min="0" step="100" value="26400"></div>' +
      '    <div><label class="fld" for="st-comm">Commodity / Test Wt</label><select id="st-comm"><option value="corn">Corn (56 lb/bu)</option><option value="soyWheat">Soybeans / Wheat (60 lb/bu)</option><option value="oats">Oats (32 lb/bu)</option><option value="gravel">Gravel Short Ton (2,000 lb)</option></select></div>' +
      '  </div>' +
      '  <div class="grid-3">' +
      '    <div><label class="fld" for="st-dock">Dockage / Shrink (%)</label><input id="st-dock" type="number" min="0" max="50" step="0.5" value="2.5"></div>' +
      '    <div><label class="fld" for="st-rate">Rate ($ / unit)</label><input id="st-rate" type="number" min="0" step="0.01" value="0.42"></div>' +
      '    <div><label class="fld" for="st-prot">Dockage Protection</label><label class="toggle-box"><input id="st-prot" type="checkbox" checked><span id="st-prot-lbl">ON (Bill Raw Net)</span></label></div>' +
      '  </div>' +
      '  <div id="status-bar" class="status-bar CLEAR">' +
      '    <div><span id="status-pill" class="pill pill-CLEAR">DOCKAGE PROTECTED</span> <strong id="status-msg" style="margin-left:8px;font-size:12.5px;"></strong></div>' +
      '    <span id="status-tag" style="font-family:\'IBM Plex Mono\',monospace;font-size:11px;color:#38bdf8;"></span>' +
      '  </div>' +
      '  <div class="kpi-row">' +
      '    <div class="kpi"><div class="kpi-k">Raw Highway Net</div><div class="kpi-v" id="k-raw" style="color:#38bdf8;">950.00 bu</div><div class="kpi-sub" id="k-raw-lb">53,200 lbs</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Docked Net</div><div class="kpi-v" id="k-dock">926.25 bu</div><div class="kpi-sub" id="k-dock-lb">51,870 lbs</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Billable Freight</div><div class="kpi-v" id="k-bill" style="color:#34d399;">$399.00</div><div class="kpi-sub" id="k-bill-mode">Raw Net Basis</div></div>' +
      '    <div class="kpi"><div class="kpi-k" id="k-delta-lbl">Dockage Protected</div><div class="kpi-v" id="k-delta" style="color:#34d399;">$9.98</div><div class="kpi-sub" id="k-dot-sub">DOT &le; 80k OK</div></div>' +
      '  </div>' +
      '  <ul class="alert-list" id="out-alerts"></ul>' +
      '  <div class="pkt-box">' +
      '    <div class="pkt-hdr">EXSPEEDITE Scale Ticket Vision OCR &amp; Bulk Rating Audit</div>' +
      '    <div id="out-steps"></div>' +
      '  </div>' +
      '  <div class="foot">' +
      '    <span>USDA Grain &middot; Aggregates &middot; Bulk Liquids &middot; Dockage Shield</span>' +
      '    <span><a href="https://exspeedite.com/scale-ticket-vision-ocr-unit-rating" target="_blank" rel="noopener">Powered by EXSPEEDITE TMS &mdash; Scale Ticket Vision OCR</a></span>' +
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
        gross: Math.max(0, parseFloat($("st-gross").value) || 0),
        tare: Math.max(0, parseFloat($("st-tare").value) || 0),
        commodity: $("st-comm").value,
        dockagePct: Math.max(0, parseFloat($("st-dock").value) || 0),
        rate: Math.max(0, parseFloat($("st-rate").value) || 0),
        dockageProtection: $("st-prot").checked
      };
    }

    function render() {
      var res = evaluateTicket(readState());
      $("st-prot-lbl").textContent = res.dockageProtection ? "ON (Bill Raw Net)" : "OFF (Docked Net)";

      $("status-bar").className = "status-bar " + res.barClass;
      $("status-pill").className = "pill " + res.pillClass;
      $("status-pill").textContent = res.status;
      $("status-msg").textContent = res.headline;
      $("status-tag").textContent = res.isOverweight ? ("DOT +" + fmtNum(res.overweightLbs, 0) + " LB") : "DOT <= 80K OK";

      $("k-raw").textContent = fmtNum(res.rawUnits, 2) + " " + res.comm.unit;
      $("k-raw-lb").textContent = fmtNum(res.rawNetLbs, 0) + " lbs";
      $("k-dock").textContent = fmtNum(res.dockedUnits, 2) + " " + res.comm.unit;
      $("k-dock-lb").textContent = fmtNum(res.dockedNetLbs, 0) + " lbs";
      $("k-bill").textContent = fmtMoney(res.billableTotal);
      $("k-bill-mode").textContent = res.dockageProtection ? "Raw Net Basis" : "Docked Net Basis";

      $("k-delta-lbl").textContent = res.dockageProtection ? "Dockage Shielded" : "Dockage Lost";
      $("k-delta").textContent = (res.dockageProtection ? "+" : "-") + fmtMoney(res.dockageDelta);
      $("k-delta").style.color = res.dockageProtection ? "#34d399" : "#f87171";
      $("k-dot-sub").textContent = res.isOverweight ? ("Over 80k by " + fmtNum(res.overweightLbs, 0) + " lb") : "Within 80,000 lb";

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
      $("st-gross").value = String(p.gross);
      $("st-tare").value = String(p.tare);
      $("st-comm").value = p.commodity;
      $("st-dock").value = String(p.dockagePct);
      $("st-rate").value = String(p.rate);
      $("st-prot").checked = !!p.dockageProtection;
      render();
    }

    ["st-gross", "st-tare", "st-dock", "st-rate"].forEach(function (id) {
      $(id).addEventListener("input", function () {
        setActiveButton(null);
        render();
      });
    });
    ["st-comm", "st-prot"].forEach(function (id) {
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

    applyPreset("cornHarvest");
  }

  function initAll() {
    var nodes = document.querySelectorAll('[data-exspeedite-widget="scale-ticket-bushel"], #exspeedite-scale-ticket-bushel-widget');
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
