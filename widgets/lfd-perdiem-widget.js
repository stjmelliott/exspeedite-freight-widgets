/**
 * EXSPEEDITE Intermodal Drayage Last Free Day (LFD), Demurrage & Per Diem Calculator Widget
 * Zero external dependencies, Shadow DOM isolated dark-glassmorphism HUD.
 * Mirrors deterministic EXSPEEDITE live MCP tool `calculate_intermodal_drayage_lfd_and_street_turn`.
 * Usage:
 *   <div data-exspeedite-widget="lfd-perdiem"></div>
 *   <script src="https://exspeedite.com/widgets/lfd-perdiem-widget.js" defer></script>
 */
(function () {
  "use strict";

  var PRESETS = {
    portOverdue: {
      containers: 1,
      freeDays: 4,
      dwellDays: 7,
      tier1Rate: 175,
      tier2Rate: 275,
      perDiemDays: 3,
      perDiemRate: 145,
      streetTurnMiles: 0,
      gateFeeSaved: 0
    },
    streetTurn: {
      containers: 2,
      freeDays: 4,
      dwellDays: 4,
      tier1Rate: 175,
      tier2Rate: 275,
      perDiemDays: 0,
      perDiemRate: 145,
      streetTurnMiles: 28,
      gateFeeSaved: 85
    },
    railSurge: {
      containers: 5,
      freeDays: 2,
      dwellDays: 5,
      tier1Rate: 160,
      tier2Rate: 250,
      perDiemDays: 2,
      perDiemRate: 135,
      streetTurnMiles: 14,
      gateFeeSaved: 65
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

  function evaluateLfd(s) {
    var containers = Math.max(1, Math.round(s.containers));
    var freeDays = Math.max(0, Math.round(s.freeDays));
    var dwellDays = Math.max(0, Math.round(s.dwellDays));
    var chargeableDays = Math.max(0, dwellDays - freeDays);

    // Standard port/rail tiered demurrage: Days 1-4 at Tier 1, Day 5+ at Tier 2
    var t1Days = Math.min(4, chargeableDays);
    var t2Days = Math.max(0, chargeableDays - 4);
    var demurragePerBox = round2(t1Days * s.tier1Rate + t2Days * s.tier2Rate);
    var totalDemurrage = round2(demurragePerBox * containers);

    var perDiemDays = Math.max(0, Math.round(s.perDiemDays));
    var totalPerDiem = round2(perDiemDays * s.perDiemRate * containers);
    var grossPenalty = round2(totalDemurrage + totalPerDiem);

    // Street-turn empty-mile + gate fee savings ($3.25/mi baseline drayage empty mile)
    var streetTurnPerBox = round2(Math.max(0, s.streetTurnMiles) * 3.25 + Math.max(0, s.gateFeeSaved));
    var totalSavings = round2(streetTurnPerBox * containers);
    var netExposure = round2(grossPenalty - totalSavings);

    var daysRemaining = freeDays - dwellDays;
    var status = "CLEAR";
    var pillClass = "pill-CLEAR";
    var barClass = "CLEAR";
    var headline = "Within Last Free Day (LFD) — zero port demurrage accrued.";

    if (chargeableDays > 0 || perDiemDays > 0) {
      status = "DEMURRAGE ACTIVE";
      pillClass = "pill-FLAG";
      barClass = "FLAG";
      headline = chargeableDays + " chargeable demurrage day" + (chargeableDays === 1 ? "" : "s") +
        (perDiemDays > 0 ? " + " + perDiemDays + " per-diem day" + (perDiemDays === 1 ? "" : "s") : "") +
        " across " + containers + " container" + (containers === 1 ? "" : "s") + ".";
    } else if (daysRemaining <= 1) {
      status = "48H LFD WARNING";
      pillClass = "pill-WARN";
      barClass = "WARN";
      headline = "LFD expires within " + (daysRemaining <= 0 ? "24 hours" : "48 hours") + " — dispatch pull or street-turn now.";
    }

    var alerts = [];
    if (chargeableDays > 0) {
      alerts.push({
        code: "PORT_DEMURRAGE_EXPOSURE",
        sev: t2Days > 0 ? "CRITICAL" : "HIGH",
        msg: t1Days + "d Tier-1 (@ " + fmtMoney(s.tier1Rate) + ") + " + t2Days + "d Tier-2 (@ " + fmtMoney(s.tier2Rate) + ") = " + fmtMoney(totalDemurrage) + "."
      });
    }
    if (perDiemDays > 0) {
      alerts.push({
        code: "CHASSIS_AND_PER_DIEM_LEAK",
        sev: "HIGH",
        msg: perDiemDays + " overdue detention/per-diem day" + (perDiemDays === 1 ? "" : "s") + " @ " + fmtMoney(s.perDiemRate) + "/day = " + fmtMoney(totalPerDiem) + "."
      });
    }
    if (totalSavings > 0) {
      alerts.push({
        code: "STREET_TURN_RECOVERY",
        sev: "SAVINGS",
        msg: "Street-turn triangulation saves " + fmtMoney(totalSavings) + " (" + s.streetTurnMiles + " empty mi + " + fmtMoney(s.gateFeeSaved) + " gate fee per box)."
      });
    }

    var steps = [
      { n: 1, label: "Drayage Watch 48h LFD Countdown Radar", status: chargeableDays > 0 ? "OVERDUE (" + chargeableDays + "d)" : daysRemaining <= 1 ? "ALERT ACTIVE" : daysRemaining + "d BUFFER" },
      { n: 2, label: "ANSI X12 EDI 322 Terminal Gate-In / Gate-Out", status: "AUTO-INGEST READY" },
      { n: 3, label: "Gate Moves TIR & Chassis Pool Per-Diem Match", status: perDiemDays > 0 ? fmtMoney(totalPerDiem) + " AT RISK" : "CLEAN RETURN" },
      { n: 4, label: "Street-Turn Empty-Return Triangulation", status: totalSavings > 0 ? "SAVES " + fmtMoney(totalSavings) : "OPPORTUNITY OPEN" },
      { n: 5, label: "Touchless Demurrage Pass-Through & ERP Sync", status: grossPenalty > 0 ? "READY TO BILL" : "NO PENALTY" }
    ];

    return {
      containers: containers,
      chargeableDays: chargeableDays,
      totalDemurrage: totalDemurrage,
      totalPerDiem: totalPerDiem,
      grossPenalty: grossPenalty,
      totalSavings: totalSavings,
      netExposure: netExposure,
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
      ".pre-btn:hover { border-color: #38bdf8; color: #f8fafc; }",
      ".grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin-bottom: 10px; }",
      "@media (max-width: 620px) { .grid-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }",
      "label.fld { display: block; font-size: 11px; font-weight: 600; color: #94a3b8; margin-bottom: 3px; }",
      "input[type='number'] { width: 100%; background: #020617; color: #f8fafc; border: 1px solid #334155; border-radius: 7px; padding: 6px 8px; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 12px; }",
      ".status-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 14px; border-radius: 10px; margin-bottom: 10px; border: 1px solid #1e293b; background: #030712; }",
      ".status-bar.CLEAR { border-color: rgba(52, 211, 153, 0.55); background: rgba(16, 185, 129, 0.09); }",
      ".status-bar.WARN { border-color: rgba(251, 191, 36, 0.6); background: rgba(245, 158, 11, 0.10); }",
      ".status-bar.FLAG { border-color: rgba(248, 113, 113, 0.62); background: rgba(248, 113, 113, 0.11); }",
      ".pill { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 11.5px; font-weight: 800; padding: 4px 11px; border-radius: 999px; }",
      ".pill-CLEAR { background: rgba(16, 185, 129, 0.2); color: #34d399; border: 1px solid #34d399; }",
      ".pill-WARN { background: rgba(245, 158, 11, 0.2); color: #fbbf24; border: 1px solid #fbbf24; }",
      ".pill-FLAG { background: rgba(248, 113, 113, 0.22); color: #f87171; border: 1px solid #f87171; }",
      ".kpi-row { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin-bottom: 10px; }",
      "@media (max-width: 620px) { .kpi-row { grid-template-columns: repeat(2, minmax(0, 1fr)); } }",
      ".kpi { background: #020617; border: 1px solid #1e293b; border-radius: 9px; padding: 9px 10px; }",
      ".kpi-k { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 10px; color: #94a3b8; text-transform: uppercase; }",
      ".kpi-v { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 16px; font-weight: 800; margin-top: 2px; }",
      ".alert-list { margin: 0 0 10px; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px; }",
      ".alert-item { font-size: 11.5px; padding: 7px 10px; border-radius: 8px; background: rgba(248, 113, 113, 0.12); border: 1px solid rgba(248, 113, 113, 0.42); color: #fecaca; }",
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
      '<div class="card" role="region" aria-label="EXSPEEDITE Intermodal Drayage LFD Demurrage and Per Diem Calculator">' +
      '  <div class="head">' +
      '    <div>' +
      '      <div class="kicker">EXSPEEDITE Drayage Watch &middot; LFD &amp; Per Diem Shield</div>' +
      '      <div class="title">Intermodal Last Free Day (LFD), Demurrage &amp; Street-Turn Calculator</div>' +
      '    </div>' +
      '    <div class="presets">' +
      '      <button type="button" class="pre-btn" data-pre="portOverdue">Port Overdue (7d)</button>' +
      '      <button type="button" class="pre-btn" data-pre="streetTurn">Street-Turn Rescue</button>' +
      '      <button type="button" class="pre-btn" data-pre="railSurge">5-Box Rail Surge</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="grid-4">' +
      '    <div><label class="fld" for="l-cnt">Containers (#)</label><input id="l-cnt" type="number" min="1" step="1" value="1"></div>' +
      '    <div><label class="fld" for="l-free">Free Days (LFD)</label><input id="l-free" type="number" min="0" step="1" value="4"></div>' +
      '    <div><label class="fld" for="l-dwell">Terminal Dwell (d)</label><input id="l-dwell" type="number" min="0" step="1" value="7"></div>' +
      '    <div><label class="fld" for="l-t1">Tier-1 Demur. ($/d)</label><input id="l-t1" type="number" min="0" step="5" value="175"></div>' +
      '  </div>' +
      '  <div class="grid-4">' +
      '    <div><label class="fld" for="l-t2">Tier-2 Demur. ($/d)</label><input id="l-t2" type="number" min="0" step="5" value="275"></div>' +
      '    <div><label class="fld" for="l-pdd">Per Diem Over (d)</label><input id="l-pdd" type="number" min="0" step="1" value="3"></div>' +
      '    <div><label class="fld" for="l-pdr">Per Diem ($/d)</label><input id="l-pdr" type="number" min="0" step="5" value="145"></div>' +
      '    <div><label class="fld" for="l-stm">Street-Turn Mi Saved</label><input id="l-stm" type="number" min="0" step="1" value="0"></div>' +
      '  </div>' +
      '  <div class="grid-4" style="grid-template-columns: repeat(2, minmax(0, 1fr));">' +
      '    <div><label class="fld" for="l-gate">Gate Fee Avoided / Box ($)</label><input id="l-gate" type="number" min="0" step="5" value="0"></div>' +
      '    <div style="display:flex;align-items:flex-end;font-size:11px;color:#94a3b8;padding-bottom:6px;">Tier-1 applies to chargeable days 1&ndash;4; Tier-2 applies day 5+. Empty-mile credit valued at $3.25/mi.</div>' +
      '  </div>' +
      '  <div id="status-bar" class="status-bar FLAG">' +
      '    <div><span id="status-pill" class="pill pill-FLAG">DEMURRAGE ACTIVE</span> <strong id="status-msg" style="margin-left:8px;font-size:13px;"></strong></div>' +
      '    <span id="status-days" style="font-family:\'IBM Plex Mono\',monospace;font-size:11px;color:#38bdf8;"></span>' +
      '  </div>' +
      '  <div class="kpi-row">' +
      '    <div class="kpi"><div class="kpi-k">Port Demurrage</div><div class="kpi-v" id="k-dem">$525.00</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Chassis / Per Diem</div><div class="kpi-v" id="k-pd">$435.00</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Street-Turn Saved</div><div class="kpi-v" id="k-sav" style="color:#34d399;">$0.00</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Net Exposure</div><div class="kpi-v" id="k-net" style="color:#f87171;">$960.00</div></div>' +
      '  </div>' +
      '  <ul class="alert-list" id="out-alerts"></ul>' +
      '  <div class="pkt-box">' +
      '    <div class="pkt-hdr">EXSPEEDITE Drayage Watch &amp; EDI 322 Custody Checklist</div>' +
      '    <div id="out-steps"></div>' +
      '  </div>' +
      '  <div class="foot">' +
      '    <span>Zero-VAN EDI 322 &middot; TIR Gate Moves &middot; LFD Radar</span>' +
      '    <span><a href="https://exspeedite.com/intermodal" target="_blank" rel="noopener">Powered by EXSPEEDITE TMS &mdash; Carrier-Built Since 2008</a></span>' +
      '  </div>' +
      "</div>";

    var $ = function (id) { return root.getElementById(id); };

    function readState() {
      return {
        containers: Math.max(1, parseFloat($("l-cnt").value) || 1),
        freeDays: Math.max(0, parseFloat($("l-free").value) || 0),
        dwellDays: Math.max(0, parseFloat($("l-dwell").value) || 0),
        tier1Rate: Math.max(0, parseFloat($("l-t1").value) || 0),
        tier2Rate: Math.max(0, parseFloat($("l-t2").value) || 0),
        perDiemDays: Math.max(0, parseFloat($("l-pdd").value) || 0),
        perDiemRate: Math.max(0, parseFloat($("l-pdr").value) || 0),
        streetTurnMiles: Math.max(0, parseFloat($("l-stm").value) || 0),
        gateFeeSaved: Math.max(0, parseFloat($("l-gate").value) || 0)
      };
    }

    function applyPreset(p) {
      $("l-cnt").value = String(p.containers);
      $("l-free").value = String(p.freeDays);
      $("l-dwell").value = String(p.dwellDays);
      $("l-t1").value = String(p.tier1Rate);
      $("l-t2").value = String(p.tier2Rate);
      $("l-pdd").value = String(p.perDiemDays);
      $("l-pdr").value = String(p.perDiemRate);
      $("l-stm").value = String(p.streetTurnMiles);
      $("l-gate").value = String(p.gateFeeSaved);
      render();
    }

    function render() {
      var res = evaluateLfd(readState());
      $("status-bar").className = "status-bar " + res.barClass;
      $("status-pill").className = "pill " + res.pillClass;
      $("status-pill").textContent = res.status;
      $("status-msg").textContent = res.headline;
      $("status-days").textContent = res.chargeableDays + " CHARGEABLE DAY" + (res.chargeableDays === 1 ? "" : "S");

      $("k-dem").textContent = fmtMoney(res.totalDemurrage);
      $("k-dem").style.color = res.totalDemurrage > 0 ? "#f87171" : "#34d399";
      $("k-pd").textContent = fmtMoney(res.totalPerDiem);
      $("k-pd").style.color = res.totalPerDiem > 0 ? "#fbbf24" : "#34d399";
      $("k-sav").textContent = fmtMoney(res.totalSavings);
      $("k-net").textContent = fmtMoney(res.netExposure);
      $("k-net").style.color = res.netExposure > 0 ? "#f87171" : "#34d399";

      if (res.alerts.length === 0) {
        $("out-alerts").innerHTML = "";
      } else {
        $("out-alerts").innerHTML = res.alerts.map(function (a) {
          return '<li class="alert-item ' + a.sev + '"><code>' + a.code + '</code> [' + a.sev + '] &mdash; ' + a.msg + "</li>";
        }).join("");
      }

      $("out-steps").innerHTML = res.steps.map(function (st) {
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

    ["l-cnt", "l-free", "l-dwell", "l-t1", "l-t2", "l-pdd", "l-pdr", "l-stm", "l-gate"].forEach(function (id) {
      $(id).addEventListener("input", render);
    });

    render();
  }

  function initAll() {
    var nodes = document.querySelectorAll('[data-exspeedite-widget="lfd-perdiem"], #exspeedite-lfd-perdiem-widget');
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
