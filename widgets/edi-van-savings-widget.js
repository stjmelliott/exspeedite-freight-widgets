/**
 * EXSPEEDITE EDI VAN Elimination Savings Calculator Widget
 * Zero external dependencies, Shadow DOM isolated dark-glassmorphism HUD.
 * Quantifies monthly, annual, and 3-year savings from eliminating legacy EDI VAN kilo-character
 * fees via EXSPEEDITE direct AS2/SFTP EDI (204/990/214/210/997/322) & HMAC-SHA256 Partner API.
 * Usage:
 *   <div data-exspeedite-widget="edi-van-savings"></div>
 *   <script src="https://exspeedite.com/widgets/edi-van-savings-widget.js" defer></script>
 */
(function () {
  "use strict";

  var PRESETS = {
    midFleet: {
      txPerMo: 4200,
      kcPerTx: 1.8,
      vanRateKc: 0.18,
      baseFee: 350,
      partners: 14
    },
    brokerage3pl: {
      txPerMo: 11500,
      kcPerTx: 2.0,
      vanRateKc: 0.16,
      baseFee: 550,
      partners: 32
    },
    enterpriseIntermodal: {
      txPerMo: 28000,
      kcPerTx: 2.2,
      vanRateKc: 0.14,
      baseFee: 950,
      partners: 65
    }
  };

  function round2(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  function fmtMoney(n) {
    var v = isFinite(n) ? n : 0;
    return "$" + Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function evaluateVanSavings(s) {
    var tx = Math.max(0, Math.round(s.txPerMo));
    var kc = Math.max(0, s.kcPerTx);
    var rate = Math.max(0, s.vanRateKc);
    var baseFee = Math.max(0, s.baseFee);
    var partners = Math.max(1, Math.round(s.partners));

    var monthlyKc = round2(tx * kc);
    var monthlyUsageFee = round2(monthlyKc * rate);
    var monthlyVanSpend = round2(baseFee + monthlyUsageFee);
    var annualVanSavings = round2(monthlyVanSpend * 12);
    var threeYearSavings = round2(annualVanSavings * 3);
    var annualPerPartner = round2(annualVanSavings / partners);

    var status = "ZERO-VAN READY";
    var pillClass = "pill-CLEAR";
    var barClass = "CLEAR";
    var headline = "Eliminating VAN kilo-character & mailbox fees saves " + fmtMoney(annualVanSavings) + "/yr (" + fmtMoney(threeYearSavings) + " over 3 years).";

    if (monthlyVanSpend === 0) {
      status = "ENTER EDI VOLUME";
      pillClass = "pill-WARN";
      barClass = "WARN";
      headline = "Enter monthly EDI 204/990/214/210/997/322 volume and VAN rate to quantify 3-year savings.";
    } else if (threeYearSavings >= 75000) {
      status = "HIGH VAN LEAK";
      pillClass = "pill-FLAG";
      barClass = "FLAG";
      headline = fmtMoney(threeYearSavings) + " in 3-year VAN fees eliminated by migrating " + partners + " trading partners to direct AS2/SFTP & signed webhooks.";
    }

    var steps = [
      { n: 1, label: "Monthly X12 Volume (204 / 990 / 214 / 210 / 997 / 322)", status: tx.toLocaleString("en-US") + " TX (" + monthlyKc.toLocaleString("en-US") + " KC)" },
      { n: 2, label: "Legacy VAN Kilo-Character + Mailbox Spend", status: fmtMoney(monthlyUsageFee) + " + " + fmtMoney(baseFee) + "/MO" },
      { n: 3, label: "EXSPEEDITE Direct AS2 / SFTP & HMAC-SHA256 API", status: "$0.00 VAN FEE (" + partners + " PARTNERS)" },
      { n: 4, label: "Annual VAN Spend Reclaimed", status: fmtMoney(annualVanSavings) + " / YR" },
      { n: 5, label: "3-Year Cumulative Direct-EDI Savings", status: fmtMoney(threeYearSavings) + " SAVED" }
    ];

    return {
      monthlyKc: monthlyKc,
      monthlyVanSpend: monthlyVanSpend,
      annualVanSavings: annualVanSavings,
      threeYearSavings: threeYearSavings,
      annualPerPartner: annualPerPartner,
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
      '<div class="card" role="region" aria-label="EXSPEEDITE EDI VAN Elimination Savings Calculator">' +
      '  <div class="head">' +
      '    <div>' +
      '      <div class="kicker">EXSPEEDITE Direct AS2 / SFTP &amp; HMAC-SHA256 Partner API</div>' +
      '      <div class="title">EDI VAN Elimination Savings Calculator (3-Year ROI)</div>' +
      '    </div>' +
      '    <div class="presets">' +
      '      <button type="button" class="pre-btn active" data-pre="midFleet">Mid-Size Fleet</button>' +
      '      <button type="button" class="pre-btn" data-pre="brokerage3pl">3PL Brokerage</button>' +
      '      <button type="button" class="pre-btn" data-pre="enterpriseIntermodal">Enterprise Intermodal</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="grid-5">' +
      '    <div><label class="fld" for="v-tx">EDI Tx / Mo</label><input id="v-tx" type="number" min="0" step="200" value="4200"></div>' +
      '    <div><label class="fld" for="v-kc">Avg KC / Tx</label><input id="v-kc" type="number" min="0" step="0.1" value="1.8"></div>' +
      '    <div><label class="fld" for="v-rt">VAN $/KC</label><input id="v-rt" type="number" min="0" step="0.01" value="0.18"></div>' +
      '    <div><label class="fld" for="v-base">Mailbox Fee ($)</label><input id="v-base" type="number" min="0" step="25" value="350"></div>' +
      '    <div><label class="fld" for="v-tp">Partners (#)</label><input id="v-tp" type="number" min="1" step="1" value="14"></div>' +
      '  </div>' +
      '  <div id="status-bar" class="status-bar CLEAR">' +
      '    <div><span id="status-pill" class="pill pill-CLEAR">ZERO-VAN READY</span> <strong id="status-msg" style="margin-left:8px;font-size:12.5px;"></strong></div>' +
      '    <span id="status-tag" style="font-family:\'IBM Plex Mono\',monospace;font-size:11px;color:#38bdf8;"></span>' +
      '  </div>' +
      '  <div class="kpi-row">' +
      '    <div class="kpi"><div class="kpi-k">Monthly VAN Spend</div><div class="kpi-v" id="k-mo" style="color:#f87171;">$1,710.80</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Annual Savings</div><div class="kpi-v" id="k-yr" style="color:#34d399;">$20,529.60</div></div>' +
      '    <div class="kpi"><div class="kpi-k">3-Year Savings</div><div class="kpi-v" id="k-3yr" style="color:#34d399;">$61,588.80</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Monthly KC Vol.</div><div class="kpi-v" id="k-kc" style="color:#38bdf8;">7,560 KC</div></div>' +
      '  </div>' +
      '  <div class="pkt-box">' +
      '    <div class="pkt-hdr">EXSPEEDITE Direct EDI &amp; Signed Partner Webhook Migration Summary</div>' +
      '    <div id="out-steps"></div>' +
      '  </div>' +
      '  <div class="foot">' +
      '    <span>Direct AS2 / SFTP &middot; EDI 204/990/214/210/997/322 &middot; HMAC-SHA256 Webhooks</span>' +
      '    <span><a href="https://exspeedite.com/partner-api-webhooks" target="_blank" rel="noopener">Powered by EXSPEEDITE TMS &mdash; Zero VAN Fees &amp; Partner API</a></span>' +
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
        txPerMo: Math.max(0, parseFloat($("v-tx").value) || 0),
        kcPerTx: Math.max(0, parseFloat($("v-kc").value) || 0),
        vanRateKc: Math.max(0, parseFloat($("v-rt").value) || 0),
        baseFee: Math.max(0, parseFloat($("v-base").value) || 0),
        partners: Math.max(1, parseFloat($("v-tp").value) || 1)
      };
    }

    function render() {
      var res = evaluateVanSavings(readState());
      $("status-bar").className = "status-bar " + res.barClass;
      $("status-pill").className = "pill " + res.pillClass;
      $("status-pill").textContent = res.status;
      $("status-msg").textContent = res.headline;
      $("status-tag").textContent = fmtMoney(res.annualPerPartner) + "/PARTNER/YR";

      $("k-mo").textContent = fmtMoney(res.monthlyVanSpend);
      $("k-yr").textContent = fmtMoney(res.annualVanSavings);
      $("k-3yr").textContent = fmtMoney(res.threeYearSavings);
      $("k-kc").textContent = res.monthlyKc.toLocaleString("en-US") + " KC";

      $("out-steps").innerHTML = res.steps.map(function (st) {
        return '<div class="pkt-row"><span>' + st.n + ". " + st.label + '</span><span class="pkt-st">' + st.status + "</span></div>";
      }).join("");
    }

    function applyPreset(key) {
      var p = PRESETS[key];
      if (!p) return;
      setActivePreset(key);
      $("v-tx").value = String(p.txPerMo);
      $("v-kc").value = String(p.kcPerTx);
      $("v-rt").value = String(p.vanRateKc);
      $("v-base").value = String(p.baseFee);
      $("v-tp").value = String(p.partners);
      render();
    }

    ["v-tx", "v-kc", "v-rt", "v-base", "v-tp"].forEach(function (id) {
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
    var nodes = document.querySelectorAll('[data-exspeedite-widget="edi-van-savings"], #exspeedite-edi-van-savings-widget');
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
