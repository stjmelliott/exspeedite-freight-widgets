/**
 * Compact detention recovery teaser widget with backlink.
 */
(function () {
  var el =
    document.getElementById("exspeedite-detention-teaser") ||
    (document.currentScript && document.currentScript.parentElement);
  if (!el) return;

  var hours = parseFloat(el.getAttribute("data-hours") || "240");
  var rate = parseFloat(el.getAttribute("data-rate") || "85");
  var lost = hours * rate * 0.42;

  var box = document.createElement("div");
  box.style.cssText =
    "font-family:system-ui,sans-serif;background:#0f172a;border:1px solid #334155;border-radius:12px;padding:16px;max-width:340px;color:#f8fafc;";
  box.innerHTML =
    '<div style="font-size:11px;font-weight:700;color:#f87171;letter-spacing:0.05em;margin-bottom:6px;">DETENTION REVENUE LEAK</div>' +
    '<div style="font-size:24px;font-weight:800;">$' +
    Math.round(lost).toLocaleString() +
    '<span style="font-size:13px;color:#94a3b8;font-weight:600;"> / mo est.</span></div>' +
    '<div style="font-size:12px;color:#94a3b8;margin:8px 0 12px;">' +
    hours +
    " unbilled hrs × $" +
    rate +
    "/hr shipper rate (58% collection baseline)</div>" +
    '<a href="https://exspeedite.com/trailer-detention-recovery-calculator" target="_blank" rel="noopener" style="font-size:12px;font-weight:700;color:#38bdf8;text-decoration:none;">Run full detention recovery model →</a>';

  el.innerHTML = "";
  el.appendChild(box);
})();
