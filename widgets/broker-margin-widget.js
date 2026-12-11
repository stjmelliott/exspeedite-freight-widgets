/**
 * EXSPEEDITE Freight Broker Gross Margin & Detention Recovery Calculator Widget
 * Zero external dependencies, Shadow DOM isolated dark-glassmorphism HUD.
 * Models shipper rate, carrier pay, quick-pay fee %, and billed vs. unbilled detention leakage.
 * Usage:
 *   <div data-exspeedite-widget="broker-margin"></div>
 *   <script src="https://exspeedite.com/widgets/broker-margin-widget.js" defer></script>
 */
(function () {
  "use strict";

  var PRESETS = {
    detentionLeak: {
      shipperRate: 2650,
      carrierPay: 2180,
      quickPayPct: 2.5,
      detRate: 75,
      billedHrs: 1.0,
      unbilledHrs: 2.5
    },
    healthySpot: {
      shipperRate: 2900,
      carrierPay: 2350,
      quickPayPct: 2.5,
      detRate: 75,
      billedHrs: 2.0,
      unbilledHrs: 0
    },
    tightContract: {
      shipperRate: 1950,
      carrierPay: 1780,
      quickPayPct: 0,
      detRate: 65,
      billedHrs: 0,
      unbilledHrs: 1.5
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

  function evaluateBrokerMargin(s) {
    var shipperRate = Math.max(0, s.shipperRate);
    var carrierPay = Math.max(0, s.carrierPay);
    var quickPayPct = Math.max(0, Math.min(15, s.quickPayPct));
    var detRate = Math.max(0, s.detRate);
    var billedHrs = Math.max(0, s.billedHrs);
    var unbilledHrs = Math.max(0, s.unbilledHrs);

    var billedDetAmt = round2(billedHrs * detRate);
    var unbilledDetLeak = round2(unbilledHrs * detRate);
    var quickPayRev = round2(carrierPay * (quickPayPct / 100));

    var totalShipperRevenue = round2(shipperRate + billedDetAmt);
    // Carrier receives base pay + total detention owed (billed + unbilled), minus quick-pay fee
    var carrierDetOwed = round2((billedHrs + unbilledHrs) * detRate);
    var netCarrierCost = round2(carrierPay + carrierDetOwed - quickPayRev);

    var grossMargin = round2(totalShipperRevenue - netCarrierCost);
    var marginPct = totalShipperRevenue > 0 ? round2((grossMargin / totalShipperRevenue) * 100) : 0;
    var recoverableMargin = round2(grossMargin + unbilledDetLeak);
    var recoverablePct = (totalShipperRevenue + unbilledDetLeak) > 0
      ? round2((recoverableMargin / (totalShipperRevenue + unbilledDetLeak)) * 100)
      : 0;

    var status = "MARGIN HEALTHY";
    var pillClass = "pill-CLEAR";
    var barClass = "CLEAR";
    var headline = "Gross margin is " + fmtMoney(grossMargin) + " (" + fmtPct(marginPct) + ") with zero unbilled detention leakage.";

    if (grossMargin < 0) {
      status = "NEGATIVE MARGIN";
      pillClass = "pill-FLAG";
      barClass = "FLAG";
      headline = "Load is underwater by " + fmtMoney(Math.abs(grossMargin)) + " — review carrier pay and unbilled accessorials immediately.";
    } else if (unbilledHrs > 0) {
      status = "UNBILLED DETENTION ALERT";
      pillClass = "pill-FLAG";
      barClass = "FLAG";
      headline = unbilledHrs + " unbilled detention hr" + (unbilledHrs === 1 ? "" : "s") + " leaking " + fmtMoney(unbilledDetLeak) + " — recovering lifts margin to " + fmtMoney(recoverableMargin) + " (" + fmtPct(recoverablePct) + ").";
    } else if (marginPct < 12) {
      status = "THIN MARGIN WATCH";
      pillClass = "pill-WARN";
      barClass = "WARN";
      headline = "Gross margin (" + fmtPct(marginPct) + ") is below the 12.0% brokerage target floor.";
    }

    var alerts = [];
    if (unbilledHrs > 0) {
      alerts.push({
        code: "UNBILLED_DETENTION_LEAK",
        sev: "FLAG",
        msg: unbilledHrs + " hr" + (unbilledHrs === 1 ? "" : "s") + " @ " + fmtMoney(detRate) + "/hr = " + fmtMoney(unbilledDetLeak) + " absorbed out of broker margin. Attach CheckPoint app-less GPS arrival/departure proof to bill shipper."
      });
    }
    if (quickPayRev > 0) {
      alerts.push({
        code: "QUICK_PAY_MARGIN_LIFT",
        sev: "SAVINGS",
        msg: "Carrier Quick-Pay (" + quickPayPct.toFixed(1) + "% on " + fmtMoney(carrierPay) + ") adds " + fmtMoney(quickPayRev) + " to net brokerage margin."
      });
    }
    if (marginPct < 12 && grossMargin >= 0) {
      alerts.push({
        code: "PRE_BILLING_MARGIN_SHIELD",
        sev: "WARN",
        msg: "EXSPEEDITE Pre-Billing Margin Shield flags loads below 12% margin before invoice batching so dispatchers verify accessorials."
      });
    }

    var steps = [
      { n: 1, label: "Hot Board & Carrier Accept 1-Click Rate Con", status: fmtMoney(shipperRate) + " / " + fmtMoney(carrierPay) },
      { n: 2, label: "CheckPoint App-Less GPS Geofence Arrival Proof", status: unbilledHrs > 0 ? "RECOVER " + fmtMoney(unbilledDetLeak) : "ZERO LEAK" },
      { n: 3, label: "Automated Quick-Pay Discount & Settlement Split", status: quickPayRev > 0 ? "+" + fmtMoney(quickPayRev) : "STANDARD NET-30" },
      { n: 4, label: "Pre-Billing Margin Shield Floor Audit", status: fmtPct(marginPct) + " (" + fmtMoney(grossMargin) + ")" },
      { n: 5, label: "Touchless Invoicing & QuickBooks / Sage Sync", status: "READY TO BILL" }
    ];

    return {
      grossMargin: grossMargin,
      marginPct: marginPct,
      quickPayRev: quickPayRev,
      unbilledDetLeak: unbilledDetLeak,
      billedDetAmt: billedDetAmt,
      totalShipperRevenue: totalShipperRevenue,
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
      ".kpi-v { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 16px; font-weight: 800; margin-top: 2px; color: #f8fafc; }",
      ".alert-list { margin: 0 0 10px; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px; }",
      ".alert-item { font-size: 11.5px; padding: 7px 10px; border-radius: 8px; background: rgba(248, 113, 113, 0.12); border: 1px solid rgba(248, 113, 113, 0.42); color: #fecaca; }",
      ".alert-item.SAVINGS { background: rgba(16, 185, 129, 0.12); border-color: rgba(52, 211, 153, 0.45); color: #a7f3d0; }",
      ".alert-item.WARN { background: rgba(245, 158, 11, 0.12); border-color: rgba(251, 191, 36, 0.45); color: #fef3c7; }",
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
      '<div class="card" role="region" aria-label="EXSPEEDITE Freight Broker Gross Margin and Detention Recovery Calculator">' +
      '  <div class="head">' +
      '    <div>' +
      '      <div class="kicker">EXSPEEDITE Brokerage Board &middot; Pre-Billing Margin Shield</div>' +
      '      <div class="title">Freight Broker Gross Margin &amp; Detention Recovery Calculator</div>' +
      '    </div>' +
      '    <div class="presets">' +
      '      <button type="button" class="pre-btn active" data-pre="detentionLeak">Detention Leak</button>' +
      '      <button type="button" class="pre-btn" data-pre="healthySpot">Healthy Spot</button>' +
      '      <button type="button" class="pre-btn" data-pre="tightContract">Tight Contract</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="grid-3">' +
      '    <div><label class="fld" for="b-ship">Shipper Rate ($)</label><input id="b-ship" type="number" min="0" step="25" value="2650"></div>' +
      '    <div><label class="fld" for="b-car">Carrier Pay ($)</label><input id="b-car" type="number" min="0" step="25" value="2180"></div>' +
      '    <div><label class="fld" for="b-qp">Quick-Pay Fee (%)</label><input id="b-qp" type="number" min="0" max="15" step="0.5" value="2.5"></div>' +
      '  </div>' +
      '  <div class="grid-3">' +
      '    <div><label class="fld" for="b-dr">Detention Rate ($/hr)</label><input id="b-dr" type="number" min="0" step="5" value="75"></div>' +
      '    <div><label class="fld" for="b-bh">Detention Billed (hrs)</label><input id="b-bh" type="number" min="0" step="0.5" value="1.0"></div>' +
      '    <div><label class="fld" for="b-uh">Detention Unbilled (hrs)</label><input id="b-uh" type="number" min="0" step="0.5" value="2.5"></div>' +
      '  </div>' +
      '  <div id="status-bar" class="status-bar FLAG">' +
      '    <div><span id="status-pill" class="pill pill-FLAG">UNBILLED DETENTION ALERT</span> <strong id="status-msg" style="margin-left:8px;font-size:12.5px;"></strong></div>' +
      '    <span id="status-tag" style="font-family:\'IBM Plex Mono\',monospace;font-size:11px;color:#38bdf8;"></span>' +
      '  </div>' +
      '  <div class="kpi-row">' +
      '    <div class="kpi"><div class="kpi-k">Gross Margin ($)</div><div class="kpi-v" id="k-gm" style="color:#34d399;">$337.00</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Margin (%)</div><div class="kpi-v" id="k-pct" style="color:#38bdf8;">12.4%</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Quick-Pay Lift</div><div class="kpi-v" id="k-qp" style="color:#34d399;">$54.50</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Unbilled Leak</div><div class="kpi-v" id="k-leak" style="color:#f87171;">$187.50</div></div>' +
      '  </div>' +
      '  <ul class="alert-list" id="out-alerts"></ul>' +
      '  <div class="pkt-box">' +
      '    <div class="pkt-hdr">EXSPEEDITE Brokerage Margin &amp; CheckPoint Detention Shield</div>' +
      '    <div id="out-steps"></div>' +
      '  </div>' +
      '  <div class="foot">' +
      '    <span>CheckPoint App-Less GPS Proof &middot; Hot Board &middot; Direct EDI</span>' +
      '    <span><a href="https://exspeedite.com/broker-gross-margin-calculator" target="_blank" rel="noopener">Powered by EXSPEEDITE TMS &mdash; Zero VAN Fees</a></span>' +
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
        shipperRate: Math.max(0, parseFloat($("b-ship").value) || 0),
        carrierPay: Math.max(0, parseFloat($("b-car").value) || 0),
        quickPayPct: Math.max(0, parseFloat($("b-qp").value) || 0),
        detRate: Math.max(0, parseFloat($("b-dr").value) || 0),
        billedHrs: Math.max(0, parseFloat($("b-bh").value) || 0),
        unbilledHrs: Math.max(0, parseFloat($("b-uh").value) || 0)
      };
    }

    function render() {
      var res = evaluateBrokerMargin(readState());
      $("status-bar").className = "status-bar " + res.barClass;
      $("status-pill").className = "pill " + res.pillClass;
      $("status-pill").textContent = res.status;
      $("status-msg").textContent = res.headline;
      $("status-tag").textContent = "REV " + fmtMoney(res.totalShipperRevenue);

      $("k-gm").textContent = fmtMoney(res.grossMargin);
      $("k-gm").style.color = res.grossMargin > 0 ? "#34d399" : "#f87171";
      $("k-pct").textContent = fmtPct(res.marginPct);
      $("k-pct").style.color = res.marginPct >= 14 ? "#34d399" : res.marginPct >= 12 ? "#38bdf8" : "#fbbf24";
      $("k-qp").textContent = fmtMoney(res.quickPayRev);
      $("k-leak").textContent = fmtMoney(res.unbilledDetLeak);
      $("k-leak").style.color = res.unbilledDetLeak > 0 ? "#f87171" : "#34d399";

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
      $("b-ship").value = String(p.shipperRate);
      $("b-car").value = String(p.carrierPay);
      $("b-qp").value = String(p.quickPayPct);
      $("b-dr").value = String(p.detRate);
      $("b-bh").value = String(p.billedHrs);
      $("b-uh").value = String(p.unbilledHrs);
      render();
    }

    ["b-ship", "b-car", "b-qp", "b-dr", "b-bh", "b-uh"].forEach(function (id) {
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

    applyPreset("detentionLeak");
  }

  function initAll() {
    var nodes = document.querySelectorAll('[data-exspeedite-widget="broker-margin"], #exspeedite-broker-margin-widget');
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
