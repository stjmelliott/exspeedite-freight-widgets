/**
 * EXSPEEDITE Spot Quote & Carrier Lane Rate Margin Calculator Widget
 * Zero external dependencies, Shadow DOM isolated dark-glassmorphism HUD.
 * Computes gross margin $, margin %, revenue/loaded mile, carrier cost/mile,
 * and effective $/all-in mile (including deadhead).
 * Usage:
 *   <div data-exspeedite-widget="lane-quote-blast"></div>
 *   <script src="https://exspeedite.com/widgets/lane-quote-blast-widget.js" defer></script>
 */
(function () {
  "use strict";

  var PRESETS = {
    midwestSpot: {
      custQuote: 2450,
      carBuy: 2290,
      loadedMi: 780,
      emptyMi: 65,
      fsc: 312,
      accessorials: 125
    },
    tightLane: {
      custQuote: 1650,
      carBuy: 1740,
      loadedMi: 620,
      emptyMi: 95,
      fsc: 248,
      accessorials: 0
    },
    crossBranchBlast: {
      custQuote: 3600,
      carBuy: 3310,
      loadedMi: 1050,
      emptyMi: 80,
      fsc: 460,
      accessorials: 225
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

  function fmtPct(n) {
    var v = isFinite(n) ? n : 0;
    return v.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "%";
  }

  function evaluateLaneQuote(s) {
    var custQuote = Math.max(0, s.custQuote);
    var carBuy = Math.max(0, s.carBuy);
    var loadedMi = Math.max(0, s.loadedMi);
    var emptyMi = Math.max(0, s.emptyMi);
    var fsc = Math.max(0, s.fsc);
    var accessorials = Math.max(0, s.accessorials);

    var totalMiles = loadedMi + emptyMi;
    var allInRev = round2(custQuote + fsc + accessorials);
    var grossMargin = round2(allInRev - carBuy);
    var marginPct = allInRev > 0 ? round2((grossMargin / allInRev) * 100) : 0;

    var revPerLoadedMi = loadedMi > 0 ? round2(allInRev / loadedMi) : 0;
    var carrierCostPerMi = loadedMi > 0 ? round2(carBuy / loadedMi) : 0;
    var effAllInPerMi = totalMiles > 0 ? round2(allInRev / totalMiles) : 0;
    var deadheadPct = totalMiles > 0 ? round2((emptyMi / totalMiles) * 100) : 0;

    var status = "QUOTE APPROVED";
    var pillClass = "pill-CLEAR";
    var barClass = "CLEAR";
    var headline = "Gross margin " + fmtMoney(grossMargin) + " (" + fmtPct(marginPct) + ") — " + fmtMoney(effAllInPerMi) + "/all-in mi across " + totalMiles.toLocaleString("en-US") + " total mi.";

    if (grossMargin < 0) {
      status = "NEGATIVE MARGIN";
      pillClass = "pill-FLAG";
      barClass = "FLAG";
      headline = "Carrier buy (" + fmtMoney(carBuy) + ") exceeds all-in revenue (" + fmtMoney(allInRev) + ") by " + fmtMoney(Math.abs(grossMargin)) + " — re-quote or blast cross-branch carriers.";
    } else if (marginPct < 12) {
      status = "THIN SPOT MARGIN";
      pillClass = "pill-WARN";
      barClass = "WARN";
      headline = "Margin (" + fmtPct(marginPct) + ") is below 12.0% target — trigger Cross-Branch Carrier Lane Quote Blast to widen spread.";
    }

    var alerts = [];
    if (deadheadPct >= 12) {
      alerts.push({
        code: "DEADHEAD_DRAG_ALERT",
        sev: "WARN",
        msg: emptyMi + " empty miles (" + deadheadPct.toFixed(1) + "% deadhead) lowers effective rate from " + fmtMoney(revPerLoadedMi) + "/loaded mi to " + fmtMoney(effAllInPerMi) + "/all-in mi."
      });
    }
    if (grossMargin >= 0) {
      alerts.push({
        code: "HYBRID_ASSET_OR_BROKER_DECISION",
        sev: "SAVINGS",
        msg: "All-in revenue " + fmtMoney(allInRev) + " (" + fmtMoney(custQuote) + " linehaul + " + fmtMoney(fsc) + " FSC + " + fmtMoney(accessorials) + " acc) vs. " + fmtMoney(carBuy) + " carrier buy = " + fmtMoney(grossMargin) + " spread."
      });
    }

    var steps = [
      { n: 1, label: "CRM Spot Quote AI & Historical Lane Rate Lookup", status: fmtMoney(allInRev) + " ALL-IN REV" },
      { n: 2, label: "Cross-Branch Carrier Lane Quote Blast", status: fmtMoney(carBuy) + " BUY (" + fmtMoney(carrierCostPerMi) + "/MI)" },
      { n: 3, label: "Loaded vs. Deadhead All-In RPM Audit", status: fmtMoney(revPerLoadedMi) + " LD / " + fmtMoney(effAllInPerMi) + " ALL-IN" },
      { n: 4, label: "Hybrid Asset vs. Brokerage Margin Gate", status: fmtMoney(grossMargin) + " (" + fmtPct(marginPct) + ")" },
      { n: 5, label: "1-Click Carrier Accept Rate Con & Dispatch", status: "READY TO BOOK" }
    ];

    return {
      allInRev: allInRev,
      grossMargin: grossMargin,
      marginPct: marginPct,
      revPerLoadedMi: revPerLoadedMi,
      carrierCostPerMi: carrierCostPerMi,
      effAllInPerMi: effAllInPerMi,
      totalMiles: totalMiles,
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
      ".kpi-sub { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 10px; color: #94a3b8; margin-top: 2px; }",
      ".alert-list { margin: 0 0 10px; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px; }",
      ".alert-item { font-size: 11.5px; padding: 7px 10px; border-radius: 8px; background: rgba(245, 158, 11, 0.12); border: 1px solid rgba(251, 191, 36, 0.45); color: #fef3c7; }",
      ".alert-item.SAVINGS { background: rgba(16, 185, 129, 0.12); border-color: rgba(52, 211, 153, 0.45); color: #a7f3d0; }",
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
      '<div class="card" role="region" aria-label="EXSPEEDITE Spot Quote and Carrier Lane Rate Margin Calculator">' +
      '  <div class="head">' +
      '    <div>' +
      '      <div class="kicker">EXSPEEDITE Hybrid 3PL &amp; Asset TMS &middot; CRM Spot Quote AI</div>' +
      '      <div class="title">Spot Quote &amp; Carrier Lane Rate Margin Calculator</div>' +
      '    </div>' +
      '    <div class="presets">' +
      '      <button type="button" class="pre-btn active" data-pre="midwestSpot">Midwest Spot</button>' +
      '      <button type="button" class="pre-btn" data-pre="tightLane">Tight Backhaul</button>' +
      '      <button type="button" class="pre-btn" data-pre="crossBranchBlast">Reefer Lane Blast</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="grid-3">' +
      '    <div><label class="fld" for="q-cust">Customer Quote ($)</label><input id="q-cust" type="number" min="0" step="25" value="2450"></div>' +
      '    <div><label class="fld" for="q-buy">Carrier Buy Rate ($)</label><input id="q-buy" type="number" min="0" step="25" value="2290"></div>' +
      '    <div><label class="fld" for="q-ld">Loaded Miles</label><input id="q-ld" type="number" min="0" step="10" value="780"></div>' +
      '  </div>' +
      '  <div class="grid-3">' +
      '    <div><label class="fld" for="q-emp">Empty / Deadhead Mi</label><input id="q-emp" type="number" min="0" step="5" value="65"></div>' +
      '    <div><label class="fld" for="q-fsc">Fuel Surcharge ($)</label><input id="q-fsc" type="number" min="0" step="10" value="312"></div>' +
      '    <div><label class="fld" for="q-acc">Accessorials ($)</label><input id="q-acc" type="number" min="0" step="25" value="125"></div>' +
      '  </div>' +
      '  <div id="status-bar" class="status-bar CLEAR">' +
      '    <div><span id="status-pill" class="pill pill-CLEAR">QUOTE APPROVED</span> <strong id="status-msg" style="margin-left:8px;font-size:12.5px;"></strong></div>' +
      '    <span id="status-tag" style="font-family:\'IBM Plex Mono\',monospace;font-size:11px;color:#38bdf8;"></span>' +
      '  </div>' +
      '  <div class="kpi-row">' +
      '    <div class="kpi"><div class="kpi-k">Gross Margin</div><div class="kpi-v" id="k-gm" style="color:#34d399;">$597.00</div><div class="kpi-sub" id="k-pct">20.7% margin</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Rev / Loaded Mi</div><div class="kpi-v" id="k-rlm" style="color:#38bdf8;">$3.70/mi</div><div class="kpi-sub" id="k-rev-sub">$2,887.00 all-in</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Carrier Cost / Mi</div><div class="kpi-v" id="k-ccm" style="color:#fbbf24;">$2.94/mi</div><div class="kpi-sub">loaded mile basis</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Eff. $ / All-In Mi</div><div class="kpi-v" id="k-aim">$3.42/mi</div><div class="kpi-sub" id="k-mi-sub">845 total mi</div></div>' +
      '  </div>' +
      '  <ul class="alert-list" id="out-alerts"></ul>' +
      '  <div class="pkt-box">' +
      '    <div class="pkt-hdr">EXSPEEDITE CRM Spot Quote AI &amp; Lane Blast Workflow</div>' +
      '    <div id="out-steps"></div>' +
      '  </div>' +
      '  <div class="foot">' +
      '    <span>Hybrid 3PL + Asset Dispatch &middot; Cross-Branch Quote Blast &middot; Rate Intelligence</span>' +
      '    <span><a href="https://exspeedite.com/hybrid-3pl-asset-tms" target="_blank" rel="noopener">Powered by EXSPEEDITE TMS &mdash; CRM Spot Quote AI &amp; Lane Blast</a></span>' +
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
        custQuote: Math.max(0, parseFloat($("q-cust").value) || 0),
        carBuy: Math.max(0, parseFloat($("q-buy").value) || 0),
        loadedMi: Math.max(0, parseFloat($("q-ld").value) || 0),
        emptyMi: Math.max(0, parseFloat($("q-emp").value) || 0),
        fsc: Math.max(0, parseFloat($("q-fsc").value) || 0),
        accessorials: Math.max(0, parseFloat($("q-acc").value) || 0)
      };
    }

    function render() {
      var res = evaluateLaneQuote(readState());
      $("status-bar").className = "status-bar " + res.barClass;
      $("status-pill").className = "pill " + res.pillClass;
      $("status-pill").textContent = res.status;
      $("status-msg").textContent = res.headline;
      $("status-tag").textContent = fmtPct(res.marginPct) + " MARGIN";

      $("k-gm").textContent = fmtMoney(res.grossMargin);
      $("k-gm").style.color = res.grossMargin > 0 ? "#34d399" : "#f87171";
      $("k-pct").textContent = fmtPct(res.marginPct) + " margin";
      $("k-rlm").textContent = fmtMoney(res.revPerLoadedMi) + "/mi";
      $("k-rev-sub").textContent = fmtMoney(res.allInRev) + " all-in";
      $("k-ccm").textContent = fmtMoney(res.carrierCostPerMi) + "/mi";
      $("k-aim").textContent = fmtMoney(res.effAllInPerMi) + "/mi";
      $("k-mi-sub").textContent = res.totalMiles.toLocaleString("en-US") + " total mi";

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
      setActivePreset(key);
      $("q-cust").value = String(p.custQuote);
      $("q-buy").value = String(p.carBuy);
      $("q-ld").value = String(p.loadedMi);
      $("q-emp").value = String(p.emptyMi);
      $("q-fsc").value = String(p.fsc);
      $("q-acc").value = String(p.accessorials);
      render();
    }

    ["q-cust", "q-buy", "q-ld", "q-emp", "q-fsc", "q-acc"].forEach(function (id) {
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

    applyPreset("midwestSpot");
  }

  function initAll() {
    var nodes = document.querySelectorAll('[data-exspeedite-widget="lane-quote-blast"], #exspeedite-lane-quote-blast-widget');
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
