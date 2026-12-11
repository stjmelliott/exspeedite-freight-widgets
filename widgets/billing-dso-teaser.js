(function () {
  var el = document.getElementById("exspeedite-dso-widget") || (document.currentScript && document.currentScript.parentElement);
  if (!el) return;
  var cur = parseFloat(el.getAttribute("data-dso") || "45");
  var tgt = parseFloat(el.getAttribute("data-target") || "28");
  var rev = parseFloat(el.getAttribute("data-revenue") || "2500000");
  var cap = Math.max(0, (rev / 365) * (cur - tgt));
  var box = document.createElement("div");
  box.style.cssText = "font-family:system-ui,sans-serif;background:#0f172a;border:1px solid #334155;border-radius:12px;padding:16px;max-width:340px;color:#f8fafc;";
  box.innerHTML =
    '<div style="font-size:11px;font-weight:700;color:#38bdf8;letter-spacing:0.05em;margin-bottom:6px;">FREIGHT BILLING DSO</div>' +
    '<div style="font-size:22px;font-weight:800;">$' + Math.round(cap).toLocaleString() +
    '<span style="font-size:13px;color:#94a3b8;font-weight:600;"> working capital</span></div>' +
    '<div style="font-size:12px;color:#94a3b8;margin:8px 0 12px;">Recoverable by moving DSO from ' + cur + ' to ' + tgt + ' days</div>' +
    '<a href="https://exspeedite.com/freight-billing-dso-calculator" target="_blank" rel="noopener" style="font-size:12px;font-weight:700;color:#34d399;text-decoration:none;">Open full DSO calculator →</a>';
  el.innerHTML = "";
  el.appendChild(box);
})();
