/**
 * EXSPEEDITE Carrier Self-Service Onboarding v2 & 0-100 AI Fraud Shield Embeddable Widget
 * Zero external dependencies, Shadow DOM isolated dark-glassmorphism HUD.
 * Mirrors deterministic EXSPEEDITE live MCP tool `score_carrier_onboarding_fraud_risk`.
 * Usage:
 *   <div data-exspeedite-widget="carrier-fraud-shield"></div>
 *   <script src="https://exspeedite.com/widgets/carrier-fraud-shield-widget.js" defer></script>
 */
(function () {
  "use strict";

  var PRESETS = {
    clean: {
      authority_active: true,
      authority_age_days: 1460,
      auto_liability_usd: 1000000,
      cargo_coverage_usd: 250000,
      coi_days_until_expiry: 210,
      cert_holder_matches_broker: true,
      email_domain_is_free_webmail: false,
      factoring_noa_present: true,
      factoring_noa_matches_remit: true,
      w9_or_w8bene_signed: true,
      master_agreement_esigned: true
    },
    warn: {
      authority_active: true,
      authority_age_days: 120,
      auto_liability_usd: 1000000,
      cargo_coverage_usd: 100000,
      coi_days_until_expiry: 18,
      cert_holder_matches_broker: true,
      email_domain_is_free_webmail: true,
      factoring_noa_present: false,
      factoring_noa_matches_remit: true,
      w9_or_w8bene_signed: true,
      master_agreement_esigned: true
    },
    fraud: {
      authority_active: true,
      authority_age_days: 35,
      auto_liability_usd: 750000,
      cargo_coverage_usd: 50000,
      coi_days_until_expiry: 12,
      cert_holder_matches_broker: false,
      email_domain_is_free_webmail: true,
      factoring_noa_present: true,
      factoring_noa_matches_remit: false,
      w9_or_w8bene_signed: true,
      master_agreement_esigned: false
    }
  };

  function evaluateFraud(a) {
    var checks = [];
    var score = 0;
    function add(pt, name, verdict, pts) {
      score += pts;
      checks.push({ pt: pt, name: name, verdict: verdict, pts: pts });
    }

    add(1, "FMCSA Authority Active", a.authority_active ? "PASS" : "FAIL", a.authority_active ? 0 : 30);
    if (a.authority_age_days >= 180) add(2, "Authority Age (>=180d)", "PASS", 0);
    else if (a.authority_age_days >= 90) add(2, "Authority Age (90-179d)", "WARN", 8);
    else add(2, "Authority Age (<90d)", "FAIL", 15);

    add(3, "Auto Liability (>=$1M)", a.auto_liability_usd >= 1000000 ? "PASS" : "FAIL", a.auto_liability_usd >= 1000000 ? 0 : 15);
    add(4, "Cargo Coverage (>=$100k)", a.cargo_coverage_usd >= 100000 ? "PASS" : "FAIL", a.cargo_coverage_usd >= 100000 ? 0 : 12);

    if (a.coi_days_until_expiry > 30) add(5, "COI Expiry (>30d)", "PASS", 0);
    else if (a.coi_days_until_expiry >= 1) add(5, "COI Expiry (1-30d)", "WARN", 6);
    else add(5, "COI Expired", "FAIL", 18);

    add(6, "Cert Holder Match", a.cert_holder_matches_broker ? "PASS" : "FAIL", a.cert_holder_matches_broker ? 0 : 12);
    add(7, "Email Domain", a.email_domain_is_free_webmail ? "WARN" : "PASS", a.email_domain_is_free_webmail ? 10 : 0);

    if (!a.factoring_noa_present || a.factoring_noa_matches_remit) add(8, "Factoring NOA Match", "PASS", 0);
    else add(8, "Factoring NOA Mismatch", "FAIL", 22);

    add(9, "W-9 / W-8BEN-E Signed", a.w9_or_w8bene_signed ? "PASS" : "FAIL", a.w9_or_w8bene_signed ? 0 : 8);
    add(10, "Master Agreement E-Sign", a.master_agreement_esigned ? "PASS" : "FAIL", a.master_agreement_esigned ? 0 : 8);

    var finalScore = Math.min(100, Math.max(0, Math.round(score)));
    var band = finalScore >= 65 ? "CRITICAL" : finalScore >= 35 ? "ELEVATED" : finalScore >= 15 ? "MODERATE" : "LOW";
    var passCount = 0, warnCount = 0, failCount = 0;
    for (var i = 0; i < checks.length; i++) {
      if (checks[i].verdict === "PASS") passCount++;
      else if (checks[i].verdict === "WARN") warnCount++;
      else failCount++;
    }
    var writeBackReady = failCount === 0 && finalScore < 35;

    var actions = [];
    if (!a.cert_holder_matches_broker || a.coi_days_until_expiry <= 30 || a.auto_liability_usd < 1000000 || a.cargo_coverage_usd < 100000 || a.email_domain_is_free_webmail) {
      actions.push("1-Click Verify COI With Insurance Agent");
    }
    if (failCount > 0 || band === "ELEVATED" || band === "CRITICAL" || warnCount >= 2) {
      actions.push("2-Step Internal Compliance Sign-Off");
    }
    if (!a.authority_active) {
      actions.push("Hard Hold: Inactive FMCSA Operating Authority");
    }
    if (a.factoring_noa_present && !a.factoring_noa_matches_remit) {
      actions.push("Freeze Remittance & Verify Factoring NOA");
    }
    if (writeBackReady) {
      actions.push("1-Click TMS Write-Back Ready");
    }

    return {
      score: finalScore,
      band: band,
      writeBackReady: writeBackReady,
      passCount: passCount,
      warnCount: warnCount,
      failCount: failCount,
      checks: checks,
      actions: actions
    };
  }

  function buildStyles() {
    return [
      ":host { display: block; width: 100%; max-width: 720px; font-family: 'Manrope', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #f8fafc; }",
      "* { box-sizing: border-box; }",
      ".card { background: linear-gradient(180deg, #0b1326 0%, #060b16 100%); border: 1px solid rgba(248, 113, 113, 0.36); border-radius: 14px; padding: 20px; box-shadow: 0 18px 42px rgba(0, 0, 0, 0.42); }",
      ".head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: 12px; border-bottom: 1px solid #1e293b; margin-bottom: 12px; }",
      ".kicker { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: #f87171; }",
      ".title { font-size: 17px; font-weight: 800; color: #f8fafc; margin: 2px 0 0; }",
      ".presets { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }",
      ".pre-btn { background: #0f172a; color: #cbd5e1; border: 1px solid #334155; border-radius: 7px; padding: 5px 10px; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 11px; font-weight: 600; cursor: pointer; }",
      ".pre-btn:hover { border-color: #38bdf8; color: #f8fafc; }",
      ".grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin-bottom: 10px; }",
      ".chk-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-bottom: 12px; }",
      "@media (max-width: 600px) { .grid-4, .chk-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }",
      "label.fld { display: block; font-size: 11px; font-weight: 600; color: #94a3b8; margin-bottom: 3px; }",
      "input[type='number'] { width: 100%; background: #020617; color: #f8fafc; border: 1px solid #334155; border-radius: 7px; padding: 6px 8px; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 12px; }",
      ".chk { display: flex; align-items: center; gap: 6px; background: rgba(15, 23, 42, 0.85); border: 1px solid #1e293b; border-radius: 8px; padding: 7px 9px; font-size: 11.5px; color: #e2e8f0; cursor: pointer; }",
      ".chk input { accent-color: #10b981; width: 14px; height: 14px; cursor: pointer; }",
      ".score-bar-box { background: #030712; border: 1px solid #1e293b; border-radius: 12px; padding: 14px; margin-bottom: 12px; }",
      ".score-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 8px; }",
      ".score-num { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 26px; font-weight: 800; }",
      ".band-pill { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 11.5px; font-weight: 700; padding: 4px 10px; border-radius: 999px; border: 1px solid currentColor; }",
      ".meter-track { width: 100%; height: 10px; background: #0f172a; border-radius: 999px; overflow: hidden; margin-bottom: 8px; }",
      ".meter-fill { height: 100%; border-radius: 999px; transition: width 0.2s ease, background 0.2s ease; }",
      ".wb-line { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 11.5px; color: #cbd5e1; }",
      ".pt-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; margin-bottom: 10px; }",
      "@media (max-width: 560px) { .pt-grid { grid-template-columns: 1fr; } }",
      ".pt-row { display: flex; align-items: center; justify-content: space-between; gap: 6px; background: #020617; border: 1px solid #1e293b; border-radius: 7px; padding: 6px 9px; font-size: 11.5px; }",
      ".v-tag { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 10px; font-weight: 700; padding: 2px 7px; border-radius: 5px; }",
      ".v-PASS { background: rgba(16,185,129,0.16); color: #34d399; }",
      ".v-WARN { background: rgba(245,158,11,0.18); color: #fbbf24; }",
      ".v-FAIL { background: rgba(248,113,113,0.18); color: #f87171; }",
      ".act-box { background: rgba(15, 23, 42, 0.78); border: 1px solid #1e293b; border-radius: 9px; padding: 10px 12px; font-size: 12px; color: #cbd5e1; }",
      ".act-title { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 10.5px; font-weight: 700; color: #38bdf8; margin-bottom: 5px; text-transform: uppercase; }",
      ".act-list { margin: 0; padding-left: 16px; }",
      ".act-list li { margin-bottom: 3px; }",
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
      '<div class="card" role="region" aria-label="EXSPEEDITE 0-100 Carrier Onboarding Fraud Shield Simulator">' +
      '  <div class="head">' +
      '    <div>' +
      '      <div class="kicker">EXSPEEDITE AI 2026 &middot; Carrier Onboarding v2</div>' +
      '      <div class="title">10-Point Compliance &amp; 0&ndash;100 AI Fraud Shield Scorer</div>' +
      '    </div>' +
      '    <div class="presets">' +
      '      <button type="button" class="pre-btn" data-pre="clean">Clean Carrier</button>' +
      '      <button type="button" class="pre-btn" data-pre="warn">Expiring COI + Webmail</button>' +
      '      <button type="button" class="pre-btn" data-pre="fraud">High-Risk Fraud</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="grid-4">' +
      '    <div><label class="fld" for="f-age">Authority Age (d)</label><input id="f-age" type="number" min="0" value="120"></div>' +
      '    <div><label class="fld" for="f-auto">Auto Liab ($)</label><input id="f-auto" type="number" min="0" step="50000" value="1000000"></div>' +
      '    <div><label class="fld" for="f-cargo">Cargo Limit ($)</label><input id="f-cargo" type="number" min="0" step="10000" value="100000"></div>' +
      '    <div><label class="fld" for="f-coi">COI Days Left</label><input id="f-coi" type="number" value="18"></div>' +
      '  </div>' +
      '  <div class="chk-grid">' +
      '    <label class="chk"><input id="c-auth" type="checkbox" checked> Authority Active</label>' +
      '    <label class="chk"><input id="c-holder" type="checkbox" checked> Cert Holder Match</label>' +
      '    <label class="chk"><input id="c-webmail" type="checkbox" checked> Free Webmail</label>' +
      '    <label class="chk"><input id="c-noa" type="checkbox"> Factoring NOA On File</label>' +
      '    <label class="chk"><input id="c-noamatch" type="checkbox" checked> NOA Matches Remit</label>' +
      '    <label class="chk"><input id="c-w9" type="checkbox" checked> W-9 / W-8BEN-E Signed</label>' +
      '    <label class="chk"><input id="c-msa" type="checkbox" checked> Master Agreement E-Sign</label>' +
      '  </div>' +
      '  <div class="score-bar-box">' +
      '    <div class="score-top">' +
      '      <div><span class="score-num" id="out-score">24 / 100</span></div>' +
      '      <span class="band-pill" id="out-band">MODERATE</span>' +
      '    </div>' +
      '    <div class="meter-track"><div class="meter-fill" id="out-meter" style="width:24%;"></div></div>' +
      '    <div class="wb-line" id="out-wb"></div>' +
      '  </div>' +
      '  <div class="pt-grid" id="out-checks"></div>' +
      '  <div class="act-box">' +
      '    <div class="act-title">Recommended Compliance Actions</div>' +
      '    <ul class="act-list" id="out-actions"></ul>' +
      '  </div>' +
      '  <div class="foot">' +
      '    <span>Deterministic 10-point engine &middot; Zero tracking</span>' +
      '    <span>Powered by <a href="https://exspeedite.com/carrier-fraud-shield-zero-login-onboarding" target="_blank" rel="noopener">EXSPEEDITE Carrier Onboarding v2 &amp; 0&ndash;100 AI Fraud Shield</a></span>' +
      '  </div>' +
      "</div>";

    var $ = function (id) { return root.getElementById(id); };

    function readState() {
      return {
        authority_active: $("c-auth").checked,
        authority_age_days: Math.max(0, parseFloat($("f-age").value) || 0),
        auto_liability_usd: Math.max(0, parseFloat($("f-auto").value) || 0),
        cargo_coverage_usd: Math.max(0, parseFloat($("f-cargo").value) || 0),
        coi_days_until_expiry: parseFloat($("f-coi").value) || 0,
        cert_holder_matches_broker: $("c-holder").checked,
        email_domain_is_free_webmail: $("c-webmail").checked,
        factoring_noa_present: $("c-noa").checked,
        factoring_noa_matches_remit: $("c-noamatch").checked,
        w9_or_w8bene_signed: $("c-w9").checked,
        master_agreement_esigned: $("c-msa").checked
      };
    }

    function applyPreset(p) {
      $("c-auth").checked = p.authority_active;
      $("f-age").value = String(p.authority_age_days);
      $("f-auto").value = String(p.auto_liability_usd);
      $("f-cargo").value = String(p.cargo_coverage_usd);
      $("f-coi").value = String(p.coi_days_until_expiry);
      $("c-holder").checked = p.cert_holder_matches_broker;
      $("c-webmail").checked = p.email_domain_is_free_webmail;
      $("c-noa").checked = p.factoring_noa_present;
      $("c-noamatch").checked = p.factoring_noa_matches_remit;
      $("c-w9").checked = p.w9_or_w8bene_signed;
      $("c-msa").checked = p.master_agreement_esigned;
      render();
    }

    function render() {
      var res = evaluateFraud(readState());
      var col = res.band === "LOW" ? "#34d399" : res.band === "MODERATE" ? "#fbbf24" : res.band === "ELEVATED" ? "#fb923c" : "#f87171";

      $("out-score").textContent = res.score + " / 100";
      $("out-score").style.color = col;
      $("out-band").textContent = res.band + " RISK";
      $("out-band").style.color = col;
      $("out-meter").style.width = Math.max(4, res.score) + "%";
      $("out-meter").style.background = col;
      $("out-wb").textContent =
        "PASS: " + res.passCount + " \u00b7 WARN: " + res.warnCount + " \u00b7 FAIL: " + res.failCount +
        "  |  1-Click TMS Write-Back: " + (res.writeBackReady ? "READY" : "HOLD (Compliance Gate)");

      $("out-checks").innerHTML = res.checks.map(function (c) {
        return '<div class="pt-row"><span>' + c.pt + ". " + c.name + '</span><span class="v-tag v-' + c.verdict + '">' + c.verdict + (c.pts > 0 ? " +" + c.pts : "") + "</span></div>";
      }).join("");

      $("out-actions").innerHTML = res.actions.map(function (act) {
        return "<li>" + act + "</li>";
      }).join("");
    }

    var preBtns = root.querySelectorAll(".pre-btn");
    for (var i = 0; i < preBtns.length; i++) {
      preBtns[i].addEventListener("click", function () {
        var key = this.getAttribute("data-pre");
        if (PRESETS[key]) applyPreset(PRESETS[key]);
      });
    }

    ["f-age", "f-auto", "f-cargo", "f-coi"].forEach(function (id) {
      $(id).addEventListener("input", render);
    });
    ["c-auth", "c-holder", "c-webmail", "c-noa", "c-noamatch", "c-w9", "c-msa"].forEach(function (id) {
      $(id).addEventListener("change", render);
    });

    render();
  }

  function initAll() {
    var nodes = document.querySelectorAll('[data-exspeedite-widget="carrier-fraud-shield"], #exspeedite-carrier-fraud-shield-widget');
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
