/**
 * EXSPEEDITE 10-Point Carrier Onboarding Fraud Score Simulator Widget
 * Zero external dependencies, Shadow DOM isolated dark-glassmorphism HUD.
 * Evaluates 10 PASS/WARN/FAIL compliance checks on a 0-100 risk scale with
 * fail_count == 0 && risk < 35 automated TMS write-back gate.
 * Usage:
 *   <div data-exspeedite-widget="carrier-fraud-check"></div>
 *   <script src="https://exspeedite.com/widgets/carrier-fraud-check-widget.js" defer></script>
 */
(function () {
  "use strict";

  var CHECKS = [
    { id: "fmcsa", label: "FMCSA Active Authority (USDOT/MC)", warn: 8, fail: 22 },
    { id: "coi", label: "Cargo ($100k) & Auto ($1M) COI", warn: 8, fail: 18 },
    { id: "domain", label: "Corporate Email Domain Match", warn: 6, fail: 14 },
    { id: "phone", label: "Non-VoIP Verified Dispatch Phone", warn: 5, fail: 10 },
    { id: "bank", label: "ACH / Bank Account Entity Match", warn: 8, fail: 20 },
    { id: "office", label: "Physical Terminal (Non-Virtual)", warn: 5, fail: 10 },
    { id: "w9", label: "W-9 TIN & Legal Name Match", warn: 6, fail: 16 },
    { id: "fleet", label: "MCS-150 Power Units & Safety", warn: 4, fail: 10 },
    { id: "age", label: "Authority Age & Ownership Continuity", warn: 5, fail: 12 },
    { id: "packet", label: "Signed Broker-Carrier Packet", warn: 4, fail: 10 }
  ];

  var PRESETS = {
    cleanCarrier: {
      fmcsa: "PASS", coi: "PASS", domain: "PASS", phone: "PASS", bank: "PASS",
      office: "PASS", w9: "PASS", fleet: "PASS", age: "PASS", packet: "PASS"
    },
    moderateReview: {
      fmcsa: "PASS", coi: "PASS", domain: "WARN", phone: "WARN", bank: "PASS",
      office: "WARN", w9: "PASS", fleet: "PASS", age: "WARN", packet: "PASS"
    },
    doubleBroker: {
      fmcsa: "PASS", coi: "WARN", domain: "FAIL", phone: "FAIL", bank: "FAIL",
      office: "FAIL", w9: "WARN", fleet: "PASS", age: "FAIL", packet: "PASS"
    }
  };

  function evaluateFraud(state) {
    var passCount = 0;
    var warnCount = 0;
    var failCount = 0;
    var risk = 0;
    var flags = [];

    for (var i = 0; i < CHECKS.length; i++) {
      var c = CHECKS[i];
      var v = state[c.id] || "PASS";
      if (v === "PASS") {
        passCount++;
      } else if (v === "WARN") {
        warnCount++;
        risk += c.warn;
        flags.push({ code: c.id.toUpperCase() + "_WARN", sev: "WARN", msg: c.label + " flagged WARN (+" + c.warn + " risk)." });
      } else {
        failCount++;
        risk += c.fail;
        flags.push({ code: c.id.toUpperCase() + "_FAIL", sev: "FLAG", msg: c.label + " FAILED (+" + c.fail + " risk) — blocks automatic write-back." });
      }
    }

    risk = Math.min(100, risk);

    var band = "LOW";
    var pillClass = "pill-CLEAR";
    var barClass = "CLEAR";
    if (risk >= 75) {
      band = "CRITICAL";
      pillClass = "pill-FLAG";
      barClass = "FLAG";
    } else if (risk >= 50) {
      band = "ELEVATED";
      pillClass = "pill-FLAG";
      barClass = "FLAG";
    } else if (risk >= 25) {
      band = "MODERATE";
      pillClass = "pill-WARN";
      barClass = "WARN";
    }

    var writeBackAllowed = (failCount === 0 && risk < 35);
    var gateText = writeBackAllowed
      ? "WRITE-BACK OPEN (fail == 0 & risk < 35)"
      : "WRITE-BACK BLOCKED (" + (failCount > 0 ? failCount + " FAIL" : "risk " + risk + " >= 35") + ")";

    var headline = writeBackAllowed
      ? "Carrier clears EXSPEEDITE AI Fraud Shield — eligible for zero-login TMS carrier activation."
      : "Carrier quarantined for manual compliance review — automatic TMS carrier creation blocked.";

    return {
      passCount: passCount,
      warnCount: warnCount,
      failCount: failCount,
      risk: risk,
      band: band,
      pillClass: pillClass,
      barClass: barClass,
      writeBackAllowed: writeBackAllowed,
      gateText: gateText,
      headline: headline,
      flags: flags.slice(0, 4)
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
      ".chk-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; margin-bottom: 12px; }",
      "@media (max-width: 640px) { .chk-grid { grid-template-columns: 1fr; } }",
      ".chk-item { display: flex; align-items: center; justify-content: space-between; gap: 8px; background: rgba(15, 23, 42, 0.78); border: 1px solid #1e293b; border-radius: 8px; padding: 7px 9px; }",
      ".chk-lbl { font-size: 11.5px; font-weight: 600; color: #e2e8f0; }",
      ".tri { display: inline-flex; gap: 3px; flex-shrink: 0; }",
      ".t-btn { background: #020617; color: #64748b; border: 1px solid #334155; border-radius: 5px; padding: 3px 6px; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 10px; font-weight: 700; cursor: pointer; }",
      ".t-btn.on-PASS { background: rgba(16, 185, 129, 0.22); color: #34d399; border-color: #34d399; }",
      ".t-btn.on-WARN { background: rgba(245, 158, 11, 0.22); color: #fbbf24; border-color: #fbbf24; }",
      ".t-btn.on-FAIL { background: rgba(248, 113, 113, 0.24); color: #f87171; border-color: #f87171; }",
      ".status-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding: 11px 14px; border-radius: 10px; margin-bottom: 10px; border: 1px solid #1e293b; background: #030712; }",
      ".status-bar.CLEAR { border-color: rgba(52, 211, 153, 0.55); background: rgba(16, 185, 129, 0.09); }",
      ".status-bar.WARN { border-color: rgba(251, 191, 36, 0.6); background: rgba(245, 158, 11, 0.10); }",
      ".status-bar.FLAG { border-color: rgba(248, 113, 113, 0.62); background: rgba(248, 113, 113, 0.11); }",
      ".pill { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 999px; }",
      ".pill-CLEAR { background: rgba(16, 185, 129, 0.2); color: #34d399; border: 1px solid #34d399; }",
      ".pill-WARN { background: rgba(245, 158, 11, 0.2); color: #fbbf24; border: 1px solid #fbbf24; }",
      ".pill-FLAG { background: rgba(248, 113, 113, 0.22); color: #f87171; border: 1px solid #f87171; }",
      ".gate-badge { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 10.5px; font-weight: 800; padding: 4px 10px; border-radius: 6px; }",
      ".gate-OPEN { background: rgba(16, 185, 129, 0.18); color: #34d399; border: 1px solid rgba(52, 211, 153, 0.55); }",
      ".gate-BLOCK { background: rgba(248, 113, 113, 0.20); color: #f87171; border: 1px solid rgba(248, 113, 113, 0.6); }",
      ".kpi-row { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin-bottom: 10px; }",
      "@media (max-width: 620px) { .kpi-row { grid-template-columns: repeat(2, minmax(0, 1fr)); } }",
      ".kpi { background: #020617; border: 1px solid #1e293b; border-radius: 9px; padding: 9px 10px; }",
      ".kpi-k { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 10px; color: #94a3b8; text-transform: uppercase; }",
      ".kpi-v { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 16px; font-weight: 800; margin-top: 2px; color: #f8fafc; }",
      ".alert-list { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px; }",
      ".alert-item { font-size: 11.5px; padding: 7px 10px; border-radius: 8px; background: rgba(245, 158, 11, 0.12); border: 1px solid rgba(251, 191, 36, 0.45); color: #fef3c7; }",
      ".alert-item.FLAG { background: rgba(248, 113, 113, 0.12); border-color: rgba(248, 113, 113, 0.45); color: #fecaca; }",
      ".alert-item code { color: #fbbf24; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-weight: 700; }",
      ".foot { margin-top: 12px; padding-top: 10px; border-top: 1px solid #1e293b; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px; font-size: 11.5px; color: #94a3b8; }",
      ".foot a { color: #38bdf8; text-decoration: none; font-weight: 700; }",
      ".foot a:hover { text-decoration: underline; }"
    ].join("\n");
  }

  function mountWidget(host) {
    if (!host || host.getAttribute("data-exp-mounted") === "1") return;
    host.setAttribute("data-exp-mounted", "1");

    var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
    var state = {};
    var rowsHtml = CHECKS.map(function (c, idx) {
      state[c.id] = "PASS";
      return (
        '<div class="chk-item" data-chk="' + c.id + '">' +
        '  <span class="chk-lbl">' + (idx + 1) + ". " + c.label + '</span>' +
        '  <span class="tri">' +
        '    <button type="button" class="t-btn" data-id="' + c.id + '" data-val="PASS">PASS</button>' +
        '    <button type="button" class="t-btn" data-id="' + c.id + '" data-val="WARN">WARN</button>' +
        '    <button type="button" class="t-btn" data-id="' + c.id + '" data-val="FAIL">FAIL</button>' +
        '  </span>' +
        '</div>'
      );
    }).join("");

    root.innerHTML =
      "<style>" + buildStyles() + "</style>" +
      '<div class="card" role="region" aria-label="EXSPEEDITE 10-Point Carrier Onboarding Fraud Score Simulator">' +
      '  <div class="head">' +
      '    <div>' +
      '      <div class="kicker">EXSPEEDITE AI Fraud Shield &middot; 10-Point Compliance Rubric</div>' +
      '      <div class="title">Carrier Onboarding Fraud Score &amp; Write-Back Gate Simulator</div>' +
      '    </div>' +
      '    <div class="presets">' +
      '      <button type="button" class="pre-btn active" data-pre="cleanCarrier">Clean Carrier</button>' +
      '      <button type="button" class="pre-btn" data-pre="moderateReview">Moderate Risk</button>' +
      '      <button type="button" class="pre-btn" data-pre="doubleBroker">Double-Broker Alert</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="chk-grid">' + rowsHtml + '</div>' +
      '  <div id="status-bar" class="status-bar CLEAR">' +
      '    <div><span id="status-pill" class="pill pill-CLEAR">LOW RISK</span> <strong id="status-msg" style="margin-left:8px;font-size:12.5px;"></strong></div>' +
      '    <span id="gate-badge" class="gate-badge gate-OPEN">WRITE-BACK OPEN</span>' +
      '  </div>' +
      '  <div class="kpi-row">' +
      '    <div class="kpi"><div class="kpi-k">Fraud Risk Score</div><div class="kpi-v" id="k-score" style="color:#34d399;">0 / 100</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Risk Band</div><div class="kpi-v" id="k-band" style="color:#34d399;">LOW</div></div>' +
      '    <div class="kpi"><div class="kpi-k">PASS / WARN / FAIL</div><div class="kpi-v" id="k-pwf">10 / 0 / 0</div></div>' +
      '    <div class="kpi"><div class="kpi-k">TMS Gate Rule</div><div class="kpi-v" id="k-gate" style="color:#34d399;">ALLOWED</div></div>' +
      '  </div>' +
      '  <ul class="alert-list" id="out-alerts"></ul>' +
      '  <div class="foot">' +
      '    <span>Zero-Login Onboarding &middot; FMCSA SAFER &middot; fail == 0 &amp;&amp; risk &lt; 35 Gate</span>' +
      '    <span><a href="https://exspeedite.com/carrier-fraud-shield-zero-login-onboarding" target="_blank" rel="noopener">Powered by EXSPEEDITE TMS &mdash; AI Carrier Fraud Shield</a></span>' +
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

    function syncButtons() {
      var btns = root.querySelectorAll(".t-btn");
      for (var i = 0; i < btns.length; i++) {
        var id = btns[i].getAttribute("data-id");
        var val = btns[i].getAttribute("data-val");
        btns[i].className = "t-btn" + (state[id] === val ? " on-" + val : "");
      }
    }

    function render() {
      syncButtons();
      var res = evaluateFraud(state);
      $("status-bar").className = "status-bar " + res.barClass;
      $("status-pill").className = "pill " + res.pillClass;
      $("status-pill").textContent = res.band + " RISK (" + res.risk + ")";
      $("status-msg").textContent = res.headline;

      $("gate-badge").className = "gate-badge " + (res.writeBackAllowed ? "gate-OPEN" : "gate-BLOCK");
      $("gate-badge").textContent = res.gateText;

      $("k-score").textContent = res.risk + " / 100";
      $("k-score").style.color = res.risk < 25 ? "#34d399" : res.risk < 50 ? "#fbbf24" : "#f87171";
      $("k-band").textContent = res.band;
      $("k-band").style.color = res.risk < 25 ? "#34d399" : res.risk < 50 ? "#fbbf24" : "#f87171";
      $("k-pwf").textContent = res.passCount + " / " + res.warnCount + " / " + res.failCount;
      $("k-gate").textContent = res.writeBackAllowed ? "OPEN" : "BLOCKED";
      $("k-gate").style.color = res.writeBackAllowed ? "#34d399" : "#f87171";

      if (res.flags.length === 0) {
        $("out-alerts").innerHTML = "";
      } else {
        $("out-alerts").innerHTML = res.flags.map(function (f) {
          return '<li class="alert-item ' + f.sev + '"><code>' + f.code + '</code> &mdash; ' + f.msg + "</li>";
        }).join("");
      }
    }

    function applyPreset(key) {
      var p = PRESETS[key];
      if (!p) return;
      setActivePreset(key);
      for (var k in p) {
        if (Object.prototype.hasOwnProperty.call(p, k)) {
          state[k] = p[k];
        }
      }
      render();
    }

    var tBtns = root.querySelectorAll(".t-btn");
    for (var i = 0; i < tBtns.length; i++) {
      tBtns[i].addEventListener("click", function () {
        var id = this.getAttribute("data-id");
        var val = this.getAttribute("data-val");
        state[id] = val;
        setActivePreset(null);
        render();
      });
    }

    var preBtns = root.querySelectorAll(".pre-btn");
    for (var j = 0; j < preBtns.length; j++) {
      preBtns[j].addEventListener("click", function () {
        applyPreset(this.getAttribute("data-pre"));
      });
    }

    applyPreset("moderateReview");
  }

  function initAll() {
    var nodes = document.querySelectorAll('[data-exspeedite-widget="carrier-fraud-check"], #exspeedite-carrier-fraud-check-widget');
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
