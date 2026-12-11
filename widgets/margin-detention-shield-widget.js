/**
 * EXSPEEDITE Pre-Billing Margin Shield & CheckPoint Detention Proof Calculator Widget
 * Zero external dependencies, Shadow DOM isolated dark-glassmorphism HUD.
 * Mirrors deterministic EXSPEEDITE live MCP tool `audit_freight_margin_and_detention_shield`.
 * Usage:
 *   <div data-exspeedite-widget="margin-detention-shield"></div>
 *   <script src="https://exspeedite.com/widgets/margin-detention-shield-widget.js" defer></script>
 */
(function () {
  "use strict";

  var PRESETS = {
    detentionTrap: {
      linehaul: 2150,
      fsc: 0,
      accessorials: 0,
      carrierPay: 1960,
      floorPct: 12,
      fscReq: true,
      dwellHours: 4.5,
      freeHours: 2.0,
      detRate: 75,
      alreadyBilled: false,
      autoHold: true
    },
    pennyTrap: {
      linehaul: 0.01,
      fsc: 0,
      accessorials: 0,
      carrierPay: 1650,
      floorPct: 12,
      fscReq: true,
      dwellHours: 2.0,
      freeHours: 2.0,
      detRate: 75,
      alreadyBilled: false,
      autoHold: true
    },
    cleanClear: {
      linehaul: 2400,
      fsc: 310,
      accessorials: 150,
      carrierPay: 2220,
      floorPct: 12,
      fscReq: true,
      dwellHours: 3.5,
      freeHours: 2.0,
      detRate: 75,
      alreadyBilled: true,
      autoHold: true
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

  function evaluateShield(s) {
    var totalRev = round2(s.linehaul + s.fsc + s.accessorials);
    var marginUsd = round2(totalRev - s.carrierPay);
    var marginPct = totalRev > 0 ? round2((marginUsd / totalRev) * 100) : null;

    var totalDwellMin = round2(Math.max(0, s.dwellHours) * 60);
    var freeMin = round2(Math.max(0, s.freeHours) * 60);
    var billableMin = Math.max(0, round2(totalDwellMin - freeMin));
    var billableHrs = round2(billableMin / 60);
    var recoverableDet = s.alreadyBilled ? 0 : round2((billableMin / 60) * Math.max(0, s.detRate));

    var alerts = [];
    var isZeroTrap = totalRev <= 0.01 || s.linehaul <= 0.01;
    if (isZeroTrap) {
      alerts.push({ code: "ZERO_OR_PENNY_BILLING_TRAP", sev: "CRITICAL", msg: "Placeholder $0/$0.01 revenue detected prior to accounting sync." });
    }
    var isBelowFloor = marginPct === null || marginPct < s.floorPct || marginUsd < 0;
    if (isBelowFloor) {
      alerts.push({
        code: "MARGIN_BELOW_FLOOR",
        sev: marginUsd < 0 || isZeroTrap ? "CRITICAL" : "HIGH",
        msg: "Margin (" + (marginPct === null ? "N/A" : marginPct.toFixed(1) + "%") + ") is below office floor (" + s.floorPct.toFixed(1) + "%)."
      });
    }
    if (s.fscReq && s.fsc <= 0) {
      alerts.push({ code: "MISSING_FSC", sev: "HIGH", msg: "Required fuel surcharge (FSC) is $0.00 on customer bill." });
    }
    if (billableMin > 0 && !s.alreadyBilled) {
      alerts.push({
        code: "UNBILLED_DETENTION_LEAK",
        sev: "HIGH",
        msg: billableHrs.toFixed(2) + " billable hrs (" + billableMin + " min) over " + s.freeHours + "h free time = " + fmtMoney(recoverableDet) + " unbilled."
      });
    }

    var pill = alerts.length === 0 ? "CLEAR" : "FLAG";
    var hasCritical = isZeroTrap || isBelowFloor;
    var autoHeld = Boolean(s.autoHold && hasCritical);
    var projRev = round2(totalRev + recoverableDet);
    var projMargin = round2(projRev - s.carrierPay);
    var projPct = projRev > 0 ? round2((projMargin / projRev) * 100) : null;

    var packetSteps = [
      { n: 1, label: "CheckPoint GPS Geofence Arrival & Departure", status: totalDwellMin > 0 ? "VERIFIED (" + s.dwellHours.toFixed(1) + "h dwell)" : "PENDING" },
      { n: 2, label: "Contract Free-Time & Over-Time Math", status: billableMin > 0 ? billableMin + " billable min @ " + fmtMoney(s.detRate) + "/hr" : "Within free time" },
      { n: 3, label: "POD Vision QA Handwritten In/Out Cross-Check", status: "ATTACH FROM LOAD IMAGING" },
      { n: 4, label: "1-Click Draft Detention Proof Packet", status: billableMin > 0 && !s.alreadyBilled ? "READY TO STAGE (" + fmtMoney(recoverableDet) + ")" : s.alreadyBilled ? "ALREADY BILLED" : "NO DETENTION" },
      { n: 5, label: "Pre-Sync QBO / Sage Intacct Recon Guard", status: autoHeld ? "HELD FOR HUMAN APPROVAL" : pill }
    ];

    return {
      totalRev: totalRev,
      marginUsd: marginUsd,
      marginPct: marginPct,
      billableHrs: billableHrs,
      recoverableDet: recoverableDet,
      projMargin: projMargin,
      projPct: projPct,
      alerts: alerts,
      pill: pill,
      autoHeld: autoHeld,
      packetSteps: packetSteps
    };
  }

  function buildStyles() {
    return [
      ":host { display: block; width: 100%; max-width: 720px; font-family: 'Manrope', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #f8fafc; }",
      "* { box-sizing: border-box; }",
      ".card { background: linear-gradient(180deg, #0b1326 0%, #060b16 100%); border: 1px solid rgba(245, 158, 11, 0.38); border-radius: 14px; padding: 20px; box-shadow: 0 18px 42px rgba(0, 0, 0, 0.42); }",
      ".head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: 12px; border-bottom: 1px solid #1e293b; margin-bottom: 12px; }",
      ".kicker { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: #fbbf24; }",
      ".title { font-size: 17px; font-weight: 800; color: #f8fafc; margin: 2px 0 0; }",
      ".presets { display: flex; flex-wrap: wrap; gap: 6px; }",
      ".pre-btn { background: #0f172a; color: #cbd5e1; border: 1px solid #334155; border-radius: 7px; padding: 5px 9px; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 10.5px; font-weight: 600; cursor: pointer; }",
      ".pre-btn:hover { border-color: #fbbf24; color: #f8fafc; }",
      ".grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin-bottom: 10px; }",
      "@media (max-width: 600px) { .grid-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }",
      "label.fld { display: block; font-size: 11px; font-weight: 600; color: #94a3b8; margin-bottom: 3px; }",
      "input[type='number'] { width: 100%; background: #020617; color: #f8fafc; border: 1px solid #334155; border-radius: 7px; padding: 6px 8px; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 12px; }",
      ".toggles { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }",
      ".chk { display: inline-flex; align-items: center; gap: 6px; background: rgba(15, 23, 42, 0.85); border: 1px solid #1e293b; border-radius: 8px; padding: 6px 10px; font-size: 11.5px; color: #e2e8f0; cursor: pointer; }",
      ".chk input { accent-color: #10b981; width: 14px; height: 14px; cursor: pointer; }",
      ".recon-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 14px; border-radius: 10px; margin-bottom: 10px; border: 1px solid #1e293b; background: #030712; }",
      ".recon-bar.CLEAR { border-color: rgba(52, 211, 153, 0.55); background: rgba(16, 185, 129, 0.09); }",
      ".recon-bar.FLAG { border-color: rgba(248, 113, 113, 0.6); background: rgba(248, 113, 113, 0.10); }",
      ".recon-pill { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 12px; font-weight: 800; padding: 4px 11px; border-radius: 999px; }",
      ".pill-CLEAR { background: rgba(16, 185, 129, 0.2); color: #34d399; border: 1px solid #34d399; }",
      ".pill-FLAG { background: rgba(248, 113, 113, 0.22); color: #f87171; border: 1px solid #f87171; }",
      ".kpi-row { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin-bottom: 10px; }",
      "@media (max-width: 600px) { .kpi-row { grid-template-columns: repeat(2, minmax(0, 1fr)); } }",
      ".kpi { background: #020617; border: 1px solid #1e293b; border-radius: 9px; padding: 9px 10px; }",
      ".kpi-k { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 10px; color: #94a3b8; text-transform: uppercase; }",
      ".kpi-v { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 16px; font-weight: 800; margin-top: 2px; }",
      ".alert-list { margin: 0 0 10px; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px; }",
      ".alert-item { font-size: 11.5px; padding: 7px 10px; border-radius: 8px; background: rgba(248, 113, 113, 0.12); border: 1px solid rgba(248, 113, 113, 0.42); color: #fecaca; }",
      ".alert-item code { color: #fbbf24; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-weight: 700; }",
      ".pkt-box { background: rgba(15, 23, 42, 0.8); border: 1px solid #1e293b; border-radius: 9px; padding: 10px 12px; }",
      ".pkt-hdr { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 10.5px; font-weight: 700; color: #38bdf8; margin-bottom: 6px; text-transform: uppercase; }",
      ".pkt-row { display: flex; justify-content: space-between; gap: 8px; font-size: 11.5px; padding: 4px 0; border-bottom: 1px solid rgba(30, 41, 59, 0.7); }",
      ".pkt-row:last-child { border-bottom: none; }",
      ".pkt-st { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 10.5px; color: #34d399; font-weight: 700; text-align: right; }",
      ".foot { margin-top: 12px; padding-top: 10px; border-top: 1px solid #1e293b; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px; font-size: 11.5px; color: #94a3b8; }",
      ".foot a { color: #fbbf24; text-decoration: none; font-weight: 700; }",
      ".foot a:hover { text-decoration: underline; }"
    ].join("\n");
  }

  function mountWidget(host) {
    if (!host || host.getAttribute("data-exp-mounted") === "1") return;
    host.setAttribute("data-exp-mounted", "1");

    var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
    root.innerHTML =
      "<style>" + buildStyles() + "</style>" +
      '<div class="card" role="region" aria-label="EXSPEEDITE Pre-Billing Margin Shield and CheckPoint Detention Proof Calculator">' +
      '  <div class="head">' +
      '    <div>' +
      '      <div class="kicker">EXSPEEDITE Quiet Board &middot; Pre-Billing Shield</div>' +
      '      <div class="title">Margin Floor % &amp; CheckPoint Detention Proof Audit</div>' +
      '    </div>' +
      '    <div class="presets">' +
      '      <button type="button" class="pre-btn" data-pre="detentionTrap">Unbilled Detention + FSC</button>' +
      '      <button type="button" class="pre-btn" data-pre="pennyTrap">$0.01 Billing Trap</button>' +
      '      <button type="button" class="pre-btn" data-pre="cleanClear">Clean CLEAR Load</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="grid-4">' +
      '    <div><label class="fld" for="m-lh">Cust Linehaul ($)</label><input id="m-lh" type="number" min="0" step="10" value="2150"></div>' +
      '    <div><label class="fld" for="m-fsc">Cust FSC ($)</label><input id="m-fsc" type="number" min="0" step="10" value="0"></div>' +
      '    <div><label class="fld" for="m-acc">Accessorials ($)</label><input id="m-acc" type="number" min="0" step="10" value="0"></div>' +
      '    <div><label class="fld" for="m-pay">Carrier Pay ($)</label><input id="m-pay" type="number" min="0" step="10" value="1960"></div>' +
      '  </div>' +
      '  <div class="grid-4">' +
      '    <div><label class="fld" for="m-floor">Margin Floor (%)</label><input id="m-floor" type="number" min="0" max="100" step="0.5" value="12"></div>' +
      '    <div><label class="fld" for="m-dwell">GPS Dwell (hrs)</label><input id="m-dwell" type="number" min="0" step="0.25" value="4.5"></div>' +
      '    <div><label class="fld" for="m-free">Free Time (hrs)</label><input id="m-free" type="number" min="0" step="0.5" value="2"></div>' +
      '    <div><label class="fld" for="m-rate">Detention ($/hr)</label><input id="m-rate" type="number" min="0" step="5" value="75"></div>' +
      '  </div>' +
      '  <div class="toggles">' +
      '    <label class="chk"><input id="t-fsc" type="checkbox" checked> FSC Required</label>' +
      '    <label class="chk"><input id="t-billed" type="checkbox"> Detention Already Billed</label>' +
      '    <label class="chk"><input id="t-hold" type="checkbox" checked> Auto-Approve Hold on Critical Traps</label>' +
      '  </div>' +
      '  <div id="recon-bar" class="recon-bar FLAG">' +
      '    <div><span id="recon-pill" class="recon-pill pill-FLAG">FLAG</span> <strong id="recon-msg" style="margin-left:8px;font-size:13px;"></strong></div>' +
      '    <span id="recon-hold" style="font-family:\'IBM Plex Mono\',monospace;font-size:11px;color:#fbbf24;"></span>' +
      '  </div>' +
      '  <div class="kpi-row">' +
      '    <div class="kpi"><div class="kpi-k">Current Margin</div><div class="kpi-v" id="k-margin">$190.00</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Margin %</div><div class="kpi-v" id="k-pct">8.8%</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Unbilled Detention</div><div class="kpi-v" id="k-det" style="color:#fbbf24;">$187.50</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Projected Margin</div><div class="kpi-v" id="k-proj" style="color:#34d399;">$377.50</div></div>' +
      '  </div>' +
      '  <ul class="alert-list" id="out-alerts"></ul>' +
      '  <div class="pkt-box">' +
      '    <div class="pkt-hdr">1-Click Draft Detention Proof Packet Checklist (Zero Auto-Send)</div>' +
      '    <div id="out-pkt"></div>' +
      '  </div>' +
      '  <div class="foot">' +
      '    <span>Protects QuickBooks Online REST &amp; Sage Intacct sync</span>' +
      '    <span>Powered by <a href="https://exspeedite.com/quiet-board-exception-dispatch-ai" target="_blank" rel="noopener">EXSPEEDITE Quiet Board &amp; Pre-Billing Margin Shield</a></span>' +
      '  </div>' +
      "</div>";

    var $ = function (id) { return root.getElementById(id); };

    function readState() {
      return {
        linehaul: Math.max(0, parseFloat($("m-lh").value) || 0),
        fsc: Math.max(0, parseFloat($("m-fsc").value) || 0),
        accessorials: Math.max(0, parseFloat($("m-acc").value) || 0),
        carrierPay: Math.max(0, parseFloat($("m-pay").value) || 0),
        floorPct: Math.min(100, Math.max(0, parseFloat($("m-floor").value) || 0)),
        dwellHours: Math.max(0, parseFloat($("m-dwell").value) || 0),
        freeHours: Math.max(0, parseFloat($("m-free").value) || 0),
        detRate: Math.max(0, parseFloat($("m-rate").value) || 0),
        fscReq: $("t-fsc").checked,
        alreadyBilled: $("t-billed").checked,
        autoHold: $("t-hold").checked
      };
    }

    function applyPreset(p) {
      $("m-lh").value = String(p.linehaul);
      $("m-fsc").value = String(p.fsc);
      $("m-acc").value = String(p.accessorials);
      $("m-pay").value = String(p.carrierPay);
      $("m-floor").value = String(p.floorPct);
      $("m-dwell").value = String(p.dwellHours);
      $("m-free").value = String(p.freeHours);
      $("m-rate").value = String(p.detRate);
      $("t-fsc").checked = p.fscReq;
      $("t-billed").checked = p.alreadyBilled;
      $("t-hold").checked = p.autoHold;
      render();
    }

    function render() {
      var res = evaluateShield(readState());
      $("recon-bar").className = "recon-bar " + res.pill;
      $("recon-pill").className = "recon-pill pill-" + res.pill;
      $("recon-pill").textContent = res.pill;
      $("recon-msg").textContent = res.pill === "CLEAR"
        ? "All margin, FSC & detention checks passed \u2014 ready for accounting sync."
        : res.alerts.length + " pre-billing exception" + (res.alerts.length > 1 ? "s" : "") + " caught before QBO/Sage sync.";
      $("recon-hold").textContent = res.autoHeld ? "AUTO-APPROVE HOLD ACTIVE" : (res.pill === "CLEAR" ? "SYNC CLEAR" : "REVIEW RECOMMENDED");

      $("k-margin").textContent = fmtMoney(res.marginUsd);
      $("k-margin").style.color = res.marginUsd < 0 ? "#f87171" : "#f8fafc";
      $("k-pct").textContent = res.marginPct === null ? "N/A" : res.marginPct.toFixed(1) + "%";
      $("k-pct").style.color = res.marginPct !== null && res.marginPct >= readState().floorPct ? "#34d399" : "#f87171";
      $("k-det").textContent = fmtMoney(res.recoverableDet);
      $("k-proj").textContent = fmtMoney(res.projMargin) + (res.projPct !== null ? " (" + res.projPct.toFixed(1) + "%)" : "");

      if (res.alerts.length === 0) {
        $("out-alerts").innerHTML = "";
      } else {
        $("out-alerts").innerHTML = res.alerts.map(function (a) {
          return '<li class="alert-item"><code>' + a.code + '</code> [' + a.sev + '] &mdash; ' + a.msg + "</li>";
        }).join("");
      }

      $("out-pkt").innerHTML = res.packetSteps.map(function (st) {
        return '<div class="pkt-row"><span>' + st.n + ". " + st.label + '</span><span class="pkt-st">' + st.status + "</span></div>";
      }).join("");
    }

    var preBtns = root.querySelectorAll(".pre-btn");
    for (var i = 0; i < preBtns.length; i++) {
      preBtns[i].addEventListener("click", function () {
        var key = this.getAttribute("data-pre");
        if (PRESETS[key]) applyPreset(PRESETS[key]);
      });
    }

    ["m-lh", "m-fsc", "m-acc", "m-pay", "m-floor", "m-dwell", "m-free", "m-rate"].forEach(function (id) {
      $(id).addEventListener("input", render);
    });
    ["t-fsc", "t-billed", "t-hold"].forEach(function (id) {
      $(id).addEventListener("change", render);
    });

    render();
  }

  function initAll() {
    var nodes = document.querySelectorAll('[data-exspeedite-widget="margin-detention-shield"], #exspeedite-margin-detention-shield-widget');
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
