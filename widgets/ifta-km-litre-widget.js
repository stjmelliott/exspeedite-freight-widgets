/**
 * EXSPEEDITE U.S.-Canada IFTA Miles <-> Kilometres & US Gallons <-> Litres Converter Widget
 * Zero external dependencies, Shadow DOM isolated dark-glassmorphism HUD.
 * Uses exact international IFTA factors: 1 mile = 1.609344 km | 1 US gallon = 3.785411784 litres.
 * Usage:
 *   <div data-exspeedite-widget="ifta-km-litre"></div>
 *   <script src="https://exspeedite.com/widgets/ifta-km-litre-widget.js" defer></script>
 */
(function () {
  "use strict";

  var KM_PER_MILE = 1.609344;
  var LITRES_PER_US_GAL = 3.785411784;
  var L100KM_MPG_FACTOR = (100 * LITRES_PER_US_GAL) / KM_PER_MILE; // 235.214583333...

  var PRESETS = {
    detroitToronto: {
      label: "Detroit-Toronto (Ambassador / ON-401)",
      miles: 235,
      gallons: 36.2,
      corridorNote: "MI -> ON via Ambassador Bridge / Hwy 401 (~235 mi / 378.20 km)"
    },
    blaineVancouver: {
      label: "Blaine-Vancouver (Pacific Hwy / BC-99)",
      miles: 35,
      gallons: 5.5,
      corridorNote: "WA -> BC via Pacific Highway / Hwy 99 (~35 mi / 56.33 km)"
    },
    pembinaWinnipeg: {
      label: "Pembina-Winnipeg (I-29 / MB-75)",
      miles: 68,
      gallons: 10.6,
      corridorNote: "ND -> MB via Pembina-Emerson / MB-75 (~68 mi / 109.44 km)"
    }
  };

  function roundN(n, digits) {
    var factor = Math.pow(10, digits);
    return Math.round((n + Number.EPSILON) * factor) / factor;
  }

  function fmtNum(n, digits) {
    var v = isFinite(n) ? n : 0;
    return v.toLocaleString("en-US", {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits
    });
  }

  function evaluateIfta(miles, gallons, corridorNote) {
    var mi = Math.max(0, isFinite(miles) ? miles : 0);
    var gal = Math.max(0, isFinite(gallons) ? gallons : 0);
    var km = mi * KM_PER_MILE;
    var litres = gal * LITRES_PER_US_GAL;

    var mpg = gal > 0 ? mi / gal : 0;
    var lPer100Km = km > 0 ? (litres / km) * 100 : 0;
    var kmPerLitre = litres > 0 ? km / litres : 0;

    var status = "IFTA READY";
    var pillClass = "pill-CLEAR";
    var barClass = "CLEAR";
    var headline = corridorNote || "Exact IFTA metric-to-U.S. conversion applied for quarterly tax filing.";

    if (mi === 0 || gal === 0) {
      status = "ENTER VALUES";
      pillClass = "pill-WARN";
      barClass = "WARN";
      headline = "Enter distance and fuel volume in U.S. or Canadian units to calculate fleet MPG and L/100km.";
    } else if (mpg < 4.5 || mpg > 10.5) {
      status = "AUDIT CHECK";
      pillClass = "pill-WARN";
      barClass = "WARN";
      headline = "Computed fleet economy (" + fmtNum(mpg, 2) + " MPG) is outside typical Class 8 range (4.5-10.5 MPG) — verify odometer or fuel receipts.";
    }

    var alerts = [];
    if (mi > 0 && gal > 0 && (mpg < 4.5 || mpg > 10.5)) {
      alerts.push({
        code: "IFTA_MPG_VARIANCE_FLAG",
        sev: "WARN",
        msg: "Class 8 diesel averages 5.5-8.0 MPG (29.4-42.8 L/100km). Double-check litres vs. US gallons on Canadian fuel card imports."
      });
    }
    if (mi > 0 && gal > 0) {
      alerts.push({
        code: "IFTA_EXACT_FACTORS",
        sev: "INFO",
        msg: "Converted using exact IFTA standards: 1 mi = 1.609344 km | 1 US gal = 3.785411784 L | " + fmtNum(roundN(L100KM_MPG_FACTOR, 3), 3) + " / MPG = L/100km."
      });
    }

    var steps = [
      { n: 1, label: "Exact Metric <-> U.S. IFTA Conversion", status: fmtNum(roundN(mi, 2), 2) + " mi / " + fmtNum(roundN(km, 2), 2) + " km" },
      { n: 2, label: "Canadian Litre Fuel Card FTP Import", status: fmtNum(roundN(gal, 2), 2) + " gal / " + fmtNum(roundN(litres, 2), 2) + " L" },
      { n: 3, label: "Fleet Economy Audit (MPG vs. L/100km)", status: mpg > 0 ? fmtNum(roundN(mpg, 2), 2) + " MPG | " + fmtNum(roundN(lPer100Km, 2), 2) + " L/100km" : "AWAITING INPUT" },
      { n: 4, label: "ELD Jurisdiction Crossing & Odometer Sync", status: "SAMSARA / MOTIVE / GEOTAB" },
      { n: 5, label: "Quarterly Multi-Jurisdiction IFTA Return", status: "AUTO-READY IN EXSPEEDITE" }
    ];

    return {
      mi: mi,
      km: km,
      gal: gal,
      litres: litres,
      mpg: mpg,
      lPer100Km: lPer100Km,
      kmPerLitre: kmPerLitre,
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
      ".pre-btn { background: #0f172a; color: #cbd5e1; border: 1px solid #334155; border-radius: 7px; padding: 5px 9px; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 10.5px; font-weight: 600; cursor: pointer; transition: border-color 0.15s, color 0.15s; }",
      ".pre-btn:hover, .pre-btn.active { border-color: #38bdf8; color: #f8fafc; background: rgba(56, 189, 248, 0.12); }",
      ".grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-bottom: 10px; }",
      "@media (max-width: 620px) { .grid-2 { grid-template-columns: 1fr; } }",
      ".pair-box { background: rgba(15, 23, 42, 0.65); border: 1px solid #1e293b; border-radius: 10px; padding: 10px 12px; }",
      ".pair-hdr { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 10.5px; font-weight: 700; color: #38bdf8; text-transform: uppercase; margin-bottom: 8px; display: flex; justify-content: space-between; }",
      ".pair-row { display: grid; grid-template-columns: minmax(0, 1fr) 22px minmax(0, 1fr); gap: 6px; align-items: end; }",
      ".swap-ico { text-align: center; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 13px; color: #38bdf8; padding-bottom: 7px; user-select: none; }",
      "label.fld { display: block; font-size: 11px; font-weight: 600; color: #94a3b8; margin-bottom: 3px; }",
      "input[type='number'] { width: 100%; background: #020617; color: #f8fafc; border: 1px solid #334155; border-radius: 7px; padding: 7px 8px; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 12.5px; }",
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
      ".kpi-v { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 16px; font-weight: 800; margin-top: 2px; color: #f8fafc; }",
      ".alert-list { margin: 0 0 10px; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px; }",
      ".alert-item { font-size: 11.5px; padding: 7px 10px; border-radius: 8px; background: rgba(56, 189, 248, 0.10); border: 1px solid rgba(56, 189, 248, 0.35); color: #e0f2fe; }",
      ".alert-item.WARN { background: rgba(245, 158, 11, 0.12); border-color: rgba(251, 191, 36, 0.45); color: #fef3c7; }",
      ".alert-item code { color: #38bdf8; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-weight: 700; }",
      ".alert-item.WARN code { color: #fbbf24; }",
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
      '<div class="card" role="region" aria-label="EXSPEEDITE US-Canada IFTA Miles to Kilometres and Gallons to Litres Converter">' +
      '  <div class="head">' +
      '    <div>' +
      '      <div class="kicker">EXSPEEDITE Cross-Border IFTA &middot; U.S. &harr; Canada</div>' +
      '      <div class="title">IFTA Miles &harr; Kilometres &amp; US Gallons &harr; Litres Converter</div>' +
      '    </div>' +
      '    <div class="presets">' +
      '      <button type="button" class="pre-btn active" data-pre="detroitToronto">Detroit&ndash;Toronto</button>' +
      '      <button type="button" class="pre-btn" data-pre="blaineVancouver">Blaine&ndash;Vancouver</button>' +
      '      <button type="button" class="pre-btn" data-pre="pembinaWinnipeg">Pembina&ndash;Winnipeg</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="grid-2">' +
      '    <div class="pair-box">' +
      '      <div class="pair-hdr"><span>Distance (Exact 1.609344)</span><span>MI &harr; KM</span></div>' +
      '      <div class="pair-row">' +
      '        <div><label class="fld" for="i-mi">U.S. Miles</label><input id="i-mi" type="number" min="0" step="0.1" value="235"></div>' +
      '        <div class="swap-ico" aria-hidden="true">&harr;</div>' +
      '        <div><label class="fld" for="i-km">Kilometres (km)</label><input id="i-km" type="number" min="0" step="0.1" value="378.20"></div>' +
      '      </div>' +
      '    </div>' +
      '    <div class="pair-box">' +
      '      <div class="pair-hdr"><span>Fuel (Exact 3.785411784)</span><span>GAL &harr; L</span></div>' +
      '      <div class="pair-row">' +
      '        <div><label class="fld" for="i-gal">U.S. Gallons</label><input id="i-gal" type="number" min="0" step="0.1" value="36.2"></div>' +
      '        <div class="swap-ico" aria-hidden="true">&harr;</div>' +
      '        <div><label class="fld" for="i-lit">Litres (L)</label><input id="i-lit" type="number" min="0" step="0.1" value="137.03"></div>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '  <div id="status-bar" class="status-bar CLEAR">' +
      '    <div><span id="status-pill" class="pill pill-CLEAR">IFTA READY</span> <strong id="status-msg" style="margin-left:8px;font-size:12.5px;"></strong></div>' +
      '    <span id="status-tag" style="font-family:\'IBM Plex Mono\',monospace;font-size:11px;color:#38bdf8;"></span>' +
      '  </div>' +
      '  <div class="kpi-row">' +
      '    <div class="kpi"><div class="kpi-k">Fleet MPG (US)</div><div class="kpi-v" id="k-mpg" style="color:#34d399;">6.49</div></div>' +
      '    <div class="kpi"><div class="kpi-k">L / 100 km</div><div class="kpi-v" id="k-l100" style="color:#38bdf8;">36.23</div></div>' +
      '    <div class="kpi"><div class="kpi-k">km / Litre</div><div class="kpi-v" id="k-kml">2.76</div></div>' +
      '    <div class="kpi"><div class="kpi-k">IFTA Ratio</div><div class="kpi-v" id="k-ratio" style="color:#cbd5e1;">1.6093x</div></div>' +
      '  </div>' +
      '  <ul class="alert-list" id="out-alerts"></ul>' +
      '  <div class="pkt-box">' +
      '    <div class="pkt-hdr">EXSPEEDITE Cross-Border IFTA &amp; Fuel Tax Compliance Checklist</div>' +
      '    <div id="out-steps"></div>' +
      '  </div>' +
      '  <div class="foot">' +
      '    <span>Exact IFTA Factors &middot; Multi-Jurisdiction Returns &middot; USD/CAD Ready</span>' +
      '    <span><a href="https://exspeedite.com/ifta-canada-us-km-litre-tax-calculator" target="_blank" rel="noopener">Powered by EXSPEEDITE TMS &mdash; Carrier-Built Since 2008</a></span>' +
      '  </div>' +
      "</div>";

    var $ = function (id) { return root.getElementById(id); };
    var activeNote = PRESETS.detroitToronto.corridorNote;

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

    function render() {
      var mi = Math.max(0, parseFloat($("i-mi").value) || 0);
      var gal = Math.max(0, parseFloat($("i-gal").value) || 0);
      var res = evaluateIfta(mi, gal, activeNote);

      $("status-bar").className = "status-bar " + res.barClass;
      $("status-pill").className = "pill " + res.pillClass;
      $("status-pill").textContent = res.status;
      $("status-msg").textContent = res.headline;
      $("status-tag").textContent = fmtNum(roundN(res.km, 1), 1) + " KM / " + fmtNum(roundN(res.litres, 1), 1) + " L";

      $("k-mpg").textContent = res.mpg > 0 ? fmtNum(roundN(res.mpg, 2), 2) : "—";
      $("k-mpg").style.color = (res.mpg >= 4.5 && res.mpg <= 10.5) ? "#34d399" : "#fbbf24";
      $("k-l100").textContent = res.lPer100Km > 0 ? fmtNum(roundN(res.lPer100Km, 2), 2) : "—";
      $("k-kml").textContent = res.kmPerLitre > 0 ? fmtNum(roundN(res.kmPerLitre, 2), 2) : "—";
      $("k-ratio").textContent = "1.6093 / 3.7854";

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
      activeNote = p.corridorNote;
      setActiveButton(key);
      $("i-mi").value = String(p.miles);
      $("i-km").value = String(roundN(p.miles * KM_PER_MILE, 2));
      $("i-gal").value = String(p.gallons);
      $("i-lit").value = String(roundN(p.gallons * LITRES_PER_US_GAL, 2));
      render();
    }

    $("i-mi").addEventListener("input", function () {
      activeNote = "";
      setActiveButton(null);
      var mi = Math.max(0, parseFloat($("i-mi").value) || 0);
      $("i-km").value = String(roundN(mi * KM_PER_MILE, 2));
      render();
    });

    $("i-km").addEventListener("input", function () {
      activeNote = "";
      setActiveButton(null);
      var km = Math.max(0, parseFloat($("i-km").value) || 0);
      $("i-mi").value = String(roundN(km / KM_PER_MILE, 2));
      render();
    });

    $("i-gal").addEventListener("input", function () {
      activeNote = "";
      setActiveButton(null);
      var gal = Math.max(0, parseFloat($("i-gal").value) || 0);
      $("i-lit").value = String(roundN(gal * LITRES_PER_US_GAL, 2));
      render();
    });

    $("i-lit").addEventListener("input", function () {
      activeNote = "";
      setActiveButton(null);
      var lit = Math.max(0, parseFloat($("i-lit").value) || 0);
      $("i-gal").value = String(roundN(lit / LITRES_PER_US_GAL, 2));
      render();
    });

    var preBtns = root.querySelectorAll(".pre-btn");
    for (var i = 0; i < preBtns.length; i++) {
      preBtns[i].addEventListener("click", function () {
        applyPreset(this.getAttribute("data-pre"));
      });
    }

    applyPreset("detroitToronto");
  }

  function initAll() {
    var nodes = document.querySelectorAll('[data-exspeedite-widget="ifta-km-litre"], #exspeedite-ifta-km-litre-widget');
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
