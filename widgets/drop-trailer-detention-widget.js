/**
 * EXSPEEDITE 53' Drop-Trailer Pool & Yard Spotter Detention Calculator Widget
 * Zero external dependencies, Shadow DOM isolated dark-glassmorphism HUD.
 * Calculates trailer-to-tractor ratio, chargeable drop-trailer detention recovery ($/hr or $/day),
 * and yard spotter shift utilization.
 * Usage:
 *   <div data-exspeedite-widget="drop-trailer-detention"></div>
 *   <script src="https://exspeedite.com/widgets/drop-trailer-detention-widget.js" defer></script>
 */
(function () {
  "use strict";

  var SPOTTER_SHIFT_CAP = 48; // Benchmark yard-jockey moves per 10h shift

  var PRESETS = {
    dropPool3x: {
      poolSize: 45,
      tractors: 15,
      dwellHrs: 36,
      freeHrs: 24,
      rateMode: "daily",
      detRate: 85,
      spotterMoves: 38
    },
    highDwellDc: {
      poolSize: 72,
      tractors: 18,
      dwellHrs: 72,
      freeHrs: 24,
      rateMode: "daily",
      detRate: 95,
      spotterMoves: 46
    },
    shuttleHourly: {
      poolSize: 30,
      tractors: 12,
      dwellHrs: 10,
      freeHrs: 4,
      rateMode: "hourly",
      detRate: 35,
      spotterMoves: 28
    }
  };

  function round2(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  function fmtMoney(n) {
    var v = isFinite(n) ? n : 0;
    return "$" + Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function evaluateDropPool(s) {
    var poolSize = Math.max(1, Math.round(s.poolSize));
    var tractors = Math.max(1, Math.round(s.tractors));
    var dwellHrs = Math.max(0, s.dwellHrs);
    var freeHrs = Math.max(0, s.freeHrs);
    var rateMode = s.rateMode === "hourly" ? "hourly" : "daily";
    var detRate = Math.max(0, s.detRate);
    var spotterMoves = Math.max(0, Math.round(s.spotterMoves));

    var ratio = round2(poolSize / tractors);
    var droppedTrailers = Math.max(0, poolSize - tractors);
    var chargeableHrs = Math.max(0, round2(dwellHrs - freeHrs));
    var chargeableDays = chargeableHrs > 0 ? Math.ceil(chargeableHrs / 24) : 0;

    var detPerTrailer = rateMode === "hourly"
      ? round2(chargeableHrs * detRate)
      : round2(chargeableDays * detRate);

    var poolDetRecovery = round2(detPerTrailer * Math.max(1, droppedTrailers));
    var spotterUtil = Math.min(125, Math.round((spotterMoves / SPOTTER_SHIFT_CAP) * 100));

    var status = "POOL BALANCED";
    var pillClass = "pill-CLEAR";
    var barClass = "CLEAR";
    var headline = ratio.toFixed(1) + ":1 trailer-to-tractor ratio with zero overdue drop-trailer detention.";

    if (chargeableHrs > 0) {
      status = "DETENTION BILLABLE";
      pillClass = "pill-FLAG";
      barClass = "FLAG";
      headline = chargeableHrs + " chargeable dwell hrs (" + (rateMode === "daily" ? chargeableDays + " billable day" + (chargeableDays === 1 ? "" : "s") : chargeableHrs + " hrs") + ") = " + fmtMoney(detPerTrailer) + "/trailer (" + fmtMoney(poolDetRecovery) + " across " + Math.max(1, droppedTrailers) + " dropped units).";
    } else if (ratio < 2.0) {
      status = "TIGHT TRAILER POOL";
      pillClass = "pill-WARN";
      barClass = "WARN";
      headline = "Ratio (" + ratio.toFixed(1) + ":1) is below the 2.0:1 drop-and-hook benchmark — risk of tractor wait time.";
    } else if (spotterUtil >= 95) {
      status = "SPOTTER PEAK LOAD";
      pillClass = "pill-WARN";
      barClass = "WARN";
      headline = "Yard spotter utilization at " + spotterUtil + "% (" + spotterMoves + "/" + SPOTTER_SHIFT_CAP + " moves/shift) — consider adding swing jockey.";
    }

    var alerts = [];
    if (chargeableHrs > 0) {
      alerts.push({
        code: "DROP_TRAILER_DETENTION_RECOVERY",
        sev: "SAVINGS",
        msg: "Billing " + fmtMoney(detPerTrailer) + "/trailer x " + Math.max(1, droppedTrailers) + " dropped trailers recovers " + fmtMoney(poolDetRecovery) + " per cycle when backed by yard gate timestamps."
      });
    }
    if (ratio > 3.5) {
      alerts.push({
        code: "EXCESS_POOL_DWELL_WATCH",
        sev: "WARN",
        msg: "Trailer-to-tractor ratio (" + ratio.toFixed(1) + ":1) exceeds 3.5:1 — audit shipper yards for idle or forgotten 53' trailers."
      });
    }
    if (spotterUtil >= 90) {
      alerts.push({
        code: "YARD_SPOTTER_SATURATION",
        sev: "WARN",
        msg: spotterMoves + " moves/shift (" + spotterUtil + "% of 48-move 10h benchmark). EXSPEEDITE Yard Spotter Dispatch queues moves by dock priority."
      });
    }

    var steps = [
      { n: 1, label: "53' Drop-Trailer Pool Ratio & Staged Inventory", status: ratio.toFixed(1) + ":1 (" + droppedTrailers + " DROPPED)" },
      { n: 2, label: "Automated Shipper Dwell Clock vs. Free Time", status: dwellHrs + "h DWELL / " + freeHrs + "h FREE" },
      { n: 3, label: "Drop-Trailer Detention Auto-Rating (" + (rateMode === "daily" ? "$/DAY" : "$/HR") + ")", status: fmtMoney(detPerTrailer) + " / TRAILER" },
      { n: 4, label: "Yard Spotter Move Queue & Shift Utilization", status: spotterMoves + " MOVES (" + spotterUtil + "%)" },
      { n: 5, label: "Touchless Detention Invoice & Pool Turn Audit", status: fmtMoney(poolDetRecovery) + " RECOVERABLE" }
    ];

    return {
      ratio: ratio,
      droppedTrailers: droppedTrailers,
      chargeableHrs: chargeableHrs,
      detPerTrailer: detPerTrailer,
      poolDetRecovery: poolDetRecovery,
      spotterUtil: spotterUtil,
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
      "input[type='number'], select { width: 100%; background: #020617; color: #f8fafc; border: 1px solid #334155; border-radius: 7px; padding: 6px 8px; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 12px; }",
      "input[type='number']:focus, select:focus { outline: none; border-color: #38bdf8; }",
      ".rate-pair { display: grid; grid-template-columns: minmax(0, 1fr) 82px; gap: 6px; }",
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
      ".kpi-v { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 15.5px; font-weight: 800; margin-top: 2px; color: #f8fafc; }",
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
      '<div class="card" role="region" aria-label="EXSPEEDITE 53-Foot Drop-Trailer Pool and Yard Spotter Detention Calculator">' +
      '  <div class="head">' +
      '    <div>' +
      '      <div class="kicker">EXSPEEDITE 53&prime; Drop-Trailer Pool &middot; Yard Spotter Suite</div>' +
      '      <div class="title">53&prime; Drop-Trailer Pool &amp; Yard Spotter Detention Calculator</div>' +
      '    </div>' +
      '    <div class="presets">' +
      '      <button type="button" class="pre-btn active" data-pre="dropPool3x">3:1 Drop Pool</button>' +
      '      <button type="button" class="pre-btn" data-pre="highDwellDc">High-Dwell DC</button>' +
      '      <button type="button" class="pre-btn" data-pre="shuttleHourly">Hourly Shuttle</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="grid-3">' +
      '    <div><label class="fld" for="dt-pool">53&prime; Trailer Pool (#)</label><input id="dt-pool" type="number" min="1" step="1" value="45"></div>' +
      '    <div><label class="fld" for="dt-trc">Active Tractors (#)</label><input id="dt-trc" type="number" min="1" step="1" value="15"></div>' +
      '    <div><label class="fld" for="dt-dw">Shipper Dwell (hrs)</label><input id="dt-dw" type="number" min="0" step="2" value="36"></div>' +
      '  </div>' +
      '  <div class="grid-3">' +
      '    <div><label class="fld" for="dt-fr">Free Dwell (hrs)</label><input id="dt-fr" type="number" min="0" step="2" value="24"></div>' +
      '    <div><label class="fld" for="dt-rt">Detention Rate</label><div class="rate-pair"><input id="dt-rt" type="number" min="0" step="5" value="85"><select id="dt-mode"><option value="daily">$/day</option><option value="hourly">$/hr</option></select></div></div>' +
      '    <div><label class="fld" for="dt-mv">Spotter Moves / Shift</label><input id="dt-mv" type="number" min="0" step="1" value="38"></div>' +
      '  </div>' +
      '  <div id="status-bar" class="status-bar FLAG">' +
      '    <div><span id="status-pill" class="pill pill-FLAG">DETENTION BILLABLE</span> <strong id="status-msg" style="margin-left:8px;font-size:12.5px;"></strong></div>' +
      '    <span id="status-tag" style="font-family:\'IBM Plex Mono\',monospace;font-size:11px;color:#38bdf8;"></span>' +
      '  </div>' +
      '  <div class="kpi-row">' +
      '    <div class="kpi"><div class="kpi-k">Trailer : Tractor</div><div class="kpi-v" id="k-rat" style="color:#38bdf8;">3.0 : 1</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Detention / Trailer</div><div class="kpi-v" id="k-trl" style="color:#fbbf24;">$85.00</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Pool Recovery</div><div class="kpi-v" id="k-rec" style="color:#34d399;">$2,550.00</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Spotter Util.</div><div class="kpi-v" id="k-utl">79%</div></div>' +
      '  </div>' +
      '  <ul class="alert-list" id="out-alerts"></ul>' +
      '  <div class="pkt-box">' +
      '    <div class="pkt-hdr">EXSPEEDITE Drop-Trailer Pool &amp; Yard Spotter Control Checklist</div>' +
      '    <div id="out-steps"></div>' +
      '  </div>' +
      '  <div class="foot">' +
      '    <span>Drop-Trailer Staging &middot; Yard Jockey Queue &middot; Auto-Detention Billing</span>' +
      '    <span><a href="https://exspeedite.com/yard-spotter-drayage" target="_blank" rel="noopener">Powered by EXSPEEDITE TMS &mdash; 53&prime; Drop-Trailer &amp; Yard Spotter Suite</a></span>' +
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
        poolSize: Math.max(1, parseFloat($("dt-pool").value) || 1),
        tractors: Math.max(1, parseFloat($("dt-trc").value) || 1),
        dwellHrs: Math.max(0, parseFloat($("dt-dw").value) || 0),
        freeHrs: Math.max(0, parseFloat($("dt-fr").value) || 0),
        rateMode: $("dt-mode").value,
        detRate: Math.max(0, parseFloat($("dt-rt").value) || 0),
        spotterMoves: Math.max(0, parseFloat($("dt-mv").value) || 0)
      };
    }

    function render() {
      var res = evaluateDropPool(readState());
      $("status-bar").className = "status-bar " + res.barClass;
      $("status-pill").className = "pill " + res.pillClass;
      $("status-pill").textContent = res.status;
      $("status-msg").textContent = res.headline;
      $("status-tag").textContent = res.droppedTrailers + " DROPPED UNITS";

      $("k-rat").textContent = res.ratio.toFixed(1) + " : 1";
      $("k-rat").style.color = (res.ratio >= 2.0 && res.ratio <= 3.5) ? "#34d399" : "#fbbf24";
      $("k-trl").textContent = fmtMoney(res.detPerTrailer);
      $("k-rec").textContent = fmtMoney(res.poolDetRecovery);
      $("k-utl").textContent = res.spotterUtil + "%";
      $("k-utl").style.color = res.spotterUtil >= 95 ? "#f87171" : res.spotterUtil >= 70 ? "#34d399" : "#38bdf8";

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
      $("dt-pool").value = String(p.poolSize);
      $("dt-trc").value = String(p.tractors);
      $("dt-dw").value = String(p.dwellHrs);
      $("dt-fr").value = String(p.freeHrs);
      $("dt-mode").value = p.rateMode;
      $("dt-rt").value = String(p.detRate);
      $("dt-mv").value = String(p.spotterMoves);
      render();
    }

    ["dt-pool", "dt-trc", "dt-dw", "dt-fr", "dt-rt", "dt-mv"].forEach(function (id) {
      $(id).addEventListener("input", function () {
        setActivePreset(null);
        render();
      });
    });
    $("dt-mode").addEventListener("change", function () {
      setActivePreset(null);
      render();
    });

    var preBtns = root.querySelectorAll(".pre-btn");
    for (var i = 0; i < preBtns.length; i++) {
      preBtns[i].addEventListener("click", function () {
        applyPreset(this.getAttribute("data-pre"));
      });
    }

    applyPreset("dropPool3x");
  }

  function initAll() {
    var nodes = document.querySelectorAll('[data-exspeedite-widget="drop-trailer-detention"], #exspeedite-drop-trailer-detention-widget');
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
