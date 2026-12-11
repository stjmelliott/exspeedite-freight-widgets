/**
 * EXSPEEDITE QuickBooks Online $0-Fee Online Payment Link Savings Calculator Widget
 * Zero external dependencies, Shadow DOM isolated dark-glassmorphism HUD.
 * Quantifies annual 3rd-party AR portal markup eliminated via native $0-fee QBO payment links.
 * Usage:
 *   <div data-exspeedite-widget="qbo-fee-savings"></div>
 *   <script src="https://exspeedite.com/widgets/qbo-fee-savings-widget.js" defer></script>
 */
(function () {
  "use strict";

  var PRESETS = {
    midFleet: {
      invoicesPerMo: 240,
      avgInvoice: 2250,
      onlinePct: 65,
      markupPct: 1.25
    },
    activeBroker: {
      invoicesPerMo: 550,
      avgInvoice: 2600,
      onlinePct: 75,
      markupPct: 1.50
    },
    regionalCarrier: {
      invoicesPerMo: 110,
      avgInvoice: 1850,
      onlinePct: 55,
      markupPct: 1.00
    }
  };

  function round2(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  function fmtMoney(n) {
    var v = isFinite(n) ? n : 0;
    return "$" + Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function evaluateQboSavings(s) {
    var inv = Math.max(0, Math.round(s.invoicesPerMo));
    var avg = Math.max(0, s.avgInvoice);
    var onlinePct = Math.max(0, Math.min(100, s.onlinePct));
    var markupPct = Math.max(0, Math.min(10, s.markupPct));

    var monthlyTotalAr = round2(inv * avg);
    var monthlyOnlineVol = round2(monthlyTotalAr * (onlinePct / 100));
    var monthlySaved = round2(monthlyOnlineVol * (markupPct / 100));
    var annualSaved = round2(monthlySaved * 12);
    var perInvoiceSaved = inv > 0 ? round2(monthlySaved / inv) : 0;

    var status = "ZERO-FEE ACTIVE";
    var pillClass = "pill-CLEAR";
    var barClass = "CLEAR";
    var headline = "Eliminating " + markupPct.toFixed(2) + "% 3rd-party portal markup saves " + fmtMoney(annualSaved) + "/year at $0 EXSPEEDITE fee.";

    if (annualSaved === 0) {
      status = "ENTER VOLUME";
      pillClass = "pill-WARN";
      barClass = "WARN";
      headline = "Enter monthly invoice count, average invoice, online share, and 3rd-party portal markup % to estimate annual savings.";
    } else if (annualSaved >= 50000) {
      status = "HIGH-IMPACT RECOVERY";
      pillClass = "pill-CLEAR";
      barClass = "CLEAR";
      headline = "High online AR volume (" + fmtMoney(monthlyOnlineVol) + "/mo) — switching to native $0-fee QBO links recovers " + fmtMoney(annualSaved) + "/yr.";
    }

    var steps = [
      { n: 1, label: "Touchless Nightly Batch Invoicing + BOL/POD PDF", status: inv.toLocaleString("en-US") + " INV / MO" },
      { n: 2, label: "Direct QuickBooks Online REST API Sync", status: fmtMoney(monthlyTotalAr) + " AR / MO" },
      { n: 3, label: "Native QBO Pay-Now Link on Shipper Email & Pipeline", status: onlinePct.toFixed(0) + "% ONLINE (" + fmtMoney(monthlyOnlineVol) + ")" },
      { n: 4, label: "EXSPEEDITE Platform Markup Fee", status: "$0.00 (0.00%)" },
      { n: 5, label: "Annual 3rd-Party Portal Markup Eliminated", status: fmtMoney(annualSaved) + " / YR" }
    ];

    return {
      monthlyTotalAr: monthlyTotalAr,
      monthlyOnlineVol: monthlyOnlineVol,
      monthlySaved: monthlySaved,
      annualSaved: annualSaved,
      perInvoiceSaved: perInvoiceSaved,
      status: status,
      pillClass: pillClass,
      barClass: barClass,
      headline: headline,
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
      ".kpi-v { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 15.5px; font-weight: 800; margin-top: 2px; color: #f8fafc; }",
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
      '<div class="card" role="region" aria-label="EXSPEEDITE QuickBooks Online Zero-Fee Payment Link Savings Calculator">' +
      '  <div class="head">' +
      '    <div>' +
      '      <div class="kicker">EXSPEEDITE Direct QBO REST Sync &middot; $0 Platform Markup</div>' +
      '      <div class="title">QuickBooks Online $0-Fee Payment Link Savings Calculator</div>' +
      '    </div>' +
      '    <div class="presets">' +
      '      <button type="button" class="pre-btn active" data-pre="midFleet">25-Truck Fleet</button>' +
      '      <button type="button" class="pre-btn" data-pre="activeBroker">Growing Brokerage</button>' +
      '      <button type="button" class="pre-btn" data-pre="regionalCarrier">10-Truck Regional</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="grid-4">' +
      '    <div><label class="fld" for="q-inv">Monthly Invoices</label><input id="q-inv" type="number" min="0" step="10" value="240"></div>' +
      '    <div><label class="fld" for="q-avg">Avg Invoice ($)</label><input id="q-avg" type="number" min="0" step="50" value="2250"></div>' +
      '    <div><label class="fld" for="q-pct">% Paid Online</label><input id="q-pct" type="number" min="0" max="100" step="5" value="65"></div>' +
      '    <div><label class="fld" for="q-mk">3rd-Party Markup (%)</label><input id="q-mk" type="number" min="0" max="10" step="0.25" value="1.25"></div>' +
      '  </div>' +
      '  <div id="status-bar" class="status-bar CLEAR">' +
      '    <div><span id="status-pill" class="pill pill-CLEAR">ZERO-FEE ACTIVE</span> <strong id="status-msg" style="margin-left:8px;font-size:12.5px;"></strong></div>' +
      '    <span id="status-tag" style="font-family:\'IBM Plex Mono\',monospace;font-size:11px;color:#38bdf8;"></span>' +
      '  </div>' +
      '  <div class="kpi-row">' +
      '    <div class="kpi"><div class="kpi-k">Online AR / Mo</div><div class="kpi-v" id="k-vol" style="color:#38bdf8;">$351,000.00</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Monthly Saved</div><div class="kpi-v" id="k-mo" style="color:#34d399;">$4,387.50</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Annual Saved</div><div class="kpi-v" id="k-yr" style="color:#34d399;">$52,650.00</div></div>' +
      '    <div class="kpi"><div class="kpi-k">EXSPEEDITE Fee</div><div class="kpi-v" id="k-fee" style="color:#34d399;">$0.00</div></div>' +
      '  </div>' +
      '  <div class="pkt-box">' +
      '    <div class="pkt-hdr">EXSPEEDITE Touchless Billing &amp; Direct QBO Online Payment Pipeline</div>' +
      '    <div id="out-steps"></div>' +
      '  </div>' +
      '  <div class="foot">' +
      '    <span>Direct QBO REST API &middot; Pipeline Shipper Portal &middot; Zero Portal Markup</span>' +
      '    <span><a href="https://exspeedite.com/qbo-zero-fee-payments" target="_blank" rel="noopener">Powered by EXSPEEDITE TMS &mdash; $0-Fee QuickBooks Online Sync</a></span>' +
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
        invoicesPerMo: Math.max(0, parseFloat($("q-inv").value) || 0),
        avgInvoice: Math.max(0, parseFloat($("q-avg").value) || 0),
        onlinePct: Math.max(0, parseFloat($("q-pct").value) || 0),
        markupPct: Math.max(0, parseFloat($("q-mk").value) || 0)
      };
    }

    function render() {
      var res = evaluateQboSavings(readState());
      $("status-bar").className = "status-bar " + res.barClass;
      $("status-pill").className = "pill " + res.pillClass;
      $("status-pill").textContent = res.status;
      $("status-msg").textContent = res.headline;
      $("status-tag").textContent = fmtMoney(res.perInvoiceSaved) + " SAVED / INV";

      $("k-vol").textContent = fmtMoney(res.monthlyOnlineVol);
      $("k-mo").textContent = fmtMoney(res.monthlySaved);
      $("k-yr").textContent = fmtMoney(res.annualSaved);
      $("k-fee").textContent = "$0.00";

      $("out-steps").innerHTML = res.steps.map(function (st) {
        return '<div class="pkt-row"><span>' + st.n + ". " + st.label + '</span><span class="pkt-st">' + st.status + "</span></div>";
      }).join("");
    }

    function applyPreset(key) {
      var p = PRESETS[key];
      if (!p) return;
      setActivePreset(key);
      $("q-inv").value = String(p.invoicesPerMo);
      $("q-avg").value = String(p.avgInvoice);
      $("q-pct").value = String(p.onlinePct);
      $("q-mk").value = String(p.markupPct);
      render();
    }

    ["q-inv", "q-avg", "q-pct", "q-mk"].forEach(function (id) {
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

    applyPreset("midFleet");
  }

  function initAll() {
    var nodes = document.querySelectorAll('[data-exspeedite-widget="qbo-fee-savings"], #exspeedite-qbo-fee-savings-widget');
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
