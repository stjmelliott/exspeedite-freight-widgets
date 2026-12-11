/**
 * Embeddable "Verified Motor Carrier" badge — links to EXSPEEDITE carrier directory.
 * Usage:
 * <div id="exspeedite-carrier-badge" data-dot="123456" data-name="Example Transport LLC"></div>
 * <script src="https://exspeedite.com/widgets/carrier-verified-badge.js" async></script>
 */
(function () {
  var container =
    document.getElementById("exspeedite-carrier-badge") ||
    (document.currentScript && document.currentScript.parentElement);
  if (!container) return;

  var dot = container.getAttribute("data-dot") || "";
  var name = container.getAttribute("data-name") || "Motor Carrier";
  var profileUrl =
    container.getAttribute("data-profile-url") ||
    "https://exspeedite.com/carrier-profile-directory?dot=" +
      encodeURIComponent(dot);

  var wrap = document.createElement("a");
  wrap.href = profileUrl;
  wrap.target = "_blank";
  wrap.rel = "noopener noreferrer";
  wrap.title = "FMCSA SAFER verified profile on EXSPEEDITE";
  wrap.style.cssText =
    "display:inline-flex;align-items:center;gap:10px;text-decoration:none;font-family:system-ui,sans-serif;max-width:320px;";

  wrap.innerHTML =
    '<svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true" focusable="false">' +
    '<defs><linearGradient id="exg" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0%" stop-color="#0ea5e9"/><stop offset="100%" stop-color="#10b981"/></linearGradient></defs>' +
    '<rect x="1" y="1" width="42" height="42" rx="10" fill="#0f172a" stroke="url(#exg)" stroke-width="2"/>' +
    '<path d="M14 28h16v2H14zM12 18h20l-2 8H14l-2-8z" fill="#38bdf8"/>' +
    '<path d="M22 12l2 4h-4l2-4z" fill="#34d399"/></svg>' +
    '<span style="display:flex;flex-direction:column;gap:2px;">' +
    '<span style="font-size:11px;font-weight:700;letter-spacing:0.06em;color:#94a3b8;text-transform:uppercase;">Verified Motor Carrier</span>' +
    '<span style="font-size:14px;font-weight:700;color:#f8fafc;line-height:1.2;">' +
    name +
    "</span>" +
    '<span style="font-size:11px;color:#64748b;">USDOT ' +
    (dot || "—") +
    " · EXSPEEDITE Directory</span></span>";

  container.innerHTML = "";
  container.appendChild(wrap);
})();
