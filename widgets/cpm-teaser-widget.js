/**
 * Embeddable truckload CPM teaser — links to full EXSPEEDITE calculator.
 */
(function () {
  var container =
    document.getElementById("exspeedite-cpm-widget") ||
    (document.currentScript && document.currentScript.parentElement);
  if (!container) return;

  var diesel = parseFloat(container.getAttribute("data-diesel") || "3.91");
  var mpg = parseFloat(container.getAttribute("data-mpg") || "6.4");
  var fuelCpm = diesel / mpg;

  var box = document.createElement("div");
  box.style.cssText =
    "font-family:system-ui,sans-serif;background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:12px;padding:16px;max-width:360px;box-shadow:0 8px 24px rgba(0,0,0,0.35);";
  box.innerHTML =
    '<div style="font-size:11px;font-weight:700;color:#34d399;letter-spacing:0.05em;margin-bottom:8px;">TRUCKLOAD COST PER MILE</div>' +
    '<div style="font-size:22px;font-weight:800;margin-bottom:4px;">$' +
    (fuelCpm + 0.32).toFixed(2) +
    " <span style='font-size:13px;font-weight:600;color:#94a3b8;'>/ mi fuel + ops est.</span></div>" +
    '<div style="font-size:12px;color:#94a3b8;margin-bottom:10px;">@ $' +
    diesel.toFixed(2) +
    "/gal · " +
    mpg +
    " MPG fleet average</div>" +
    '<a href="https://exspeedite.com/truckload-cost-per-mile-calculator" target="_blank" rel="noopener" style="display:inline-block;font-size:12px;font-weight:700;color:#38bdf8;text-decoration:none;">Open full CPM calculator on EXSPEEDITE →</a>';

  container.innerHTML = "";
  container.appendChild(box);
})();
