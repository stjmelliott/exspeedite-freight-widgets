/**
 * EXSPEEDITE Unified Shadow DOM Freight Widgets Loader (Zero Dependencies)
 * Automatically discovers and lazy-loads any of EXSPEEDITE's 12 Shadow DOM freight widgets
 * on WordPress, Webflow, Squarespace, Ghost, or static HTML sites with one script tag.
 *
 * Usage:
 *   <div data-exspeedite-widget="ifta-calculator"></div>
 *   <script src="https://exspeedite.com/widgets/exspeedite-widgets-loader.js" defer></script>
 */
(function (win, doc) {
  "use strict";

  var DEFAULT_BASE = "https://exspeedite.com/widgets/";

  // Canonical slug -> widget script filename
  var REGISTRY = {
    "lfd-perdiem": "lfd-perdiem-widget.js",
    "ifta-km-litre": "ifta-km-litre-widget.js",
    "edi-x12-decoder": "edi-x12-decoder-widget.js",
    "diesel-fsc": "diesel-fsc-widget.js",
    "broker-margin": "broker-margin-widget.js",
    "short-haul-hos": "short-haul-hos-widget.js",
    "scale-ticket-bushel": "scale-ticket-bushel-widget.js",
    "carrier-fraud-check": "carrier-fraud-check-widget.js",
    "driver-settlement-split": "driver-settlement-split-widget.js",
    "qbo-fee-savings": "qbo-fee-savings-widget.js",
    "reefer-detention-lumper": "reefer-detention-lumper-widget.js",
    "drop-trailer-detention": "drop-trailer-detention-widget.js",
    "lane-quote-blast": "lane-quote-blast-widget.js",
    "edi-van-savings": "edi-van-savings-widget.js",
    "chassis-pool-reconcile": "chassis-pool-reconcile-widget.js",
    "direct-to-load-time-saved": "direct-to-load-time-saved-widget.js",
    "lumper-accessorial-leak": "lumper-accessorial-leak-widget.js",
    "empty-deadhead-cost": "empty-deadhead-cost-widget.js",
    "mcp-status": "mcp-live-status-badge.js"
  };

  // Friendly aliases -> canonical slug
  var ALIASES = {
    "lfd": "lfd-perdiem",
    "drayage-lfd": "lfd-perdiem",
    "ifta-calculator": "ifta-km-litre",
    "ifta": "ifta-km-litre",
    "edi-decoder": "edi-x12-decoder",
    "edi-x12": "edi-x12-decoder",
    "fsc": "diesel-fsc",
    "fuel-surcharge": "diesel-fsc",
    "broker": "broker-margin",
    "short-haul": "short-haul-hos",
    "yard-spotter": "short-haul-hos",
    "scale-ticket": "scale-ticket-bushel",
    "grain-bushel": "scale-ticket-bushel",
    "carrier-fraud": "carrier-fraud-check",
    "fraud-shield": "carrier-fraud-check",
    "driver-settlement": "driver-settlement-split",
    "qbo": "qbo-fee-savings",
    "qbo-savings": "qbo-fee-savings",
    "reefer": "reefer-detention-lumper",
    "reefer-detention": "reefer-detention-lumper",
    "drop-trailer": "drop-trailer-detention",
    "yard-detention": "drop-trailer-detention",
    "spot-quote": "lane-quote-blast",
    "lane-margin": "lane-quote-blast",
    "edi-savings": "edi-van-savings",
    "van-calculator": "edi-van-savings",
    "chassis-perdiem": "chassis-pool-reconcile",
    "chassis-calculator": "chassis-pool-reconcile",
    "direct-to-load": "direct-to-load-time-saved",
    "dispatch-time-saved": "direct-to-load-time-saved",
    "lumper-recovery": "lumper-accessorial-leak",
    "tonu-calculator": "lumper-accessorial-leak",
    "deadhead-calculator": "empty-deadhead-cost",
    "backhaul-breakeven": "empty-deadhead-cost",
    "mcp-live-status-badge": "mcp-status",
    "mcp-badge": "mcp-status"
  };

  var loadedScripts = {};

  function resolveBaseUrl() {
    var cs = doc.currentScript;
    if (cs && cs.src) {
      var idx = cs.src.lastIndexOf("/");
      if (idx !== -1) return cs.src.slice(0, idx + 1);
    }
    var scripts = doc.getElementsByTagName("script");
    for (var i = scripts.length - 1; i >= 0; i--) {
      var src = scripts[i].src || "";
      if (src.indexOf("exspeedite-widgets-loader.js") !== -1) {
        var slash = src.lastIndexOf("/");
        if (slash !== -1) return src.slice(0, slash + 1);
      }
    }
    return DEFAULT_BASE;
  }

  var baseUrl = resolveBaseUrl();

  function resolveSlug(raw) {
    if (!raw) return null;
    var key = String(raw).trim().toLowerCase();
    if (REGISTRY[key]) return key;
    if (ALIASES[key]) return ALIASES[key];
    return null;
  }

  function injectScript(canonicalSlug) {
    var file = REGISTRY[canonicalSlug];
    if (!file || loadedScripts[file]) return;
    loadedScripts[file] = true;

    var url = baseUrl + file;
    var existing = doc.querySelector('script[src="' + url + '"], script[src$="/' + file + '"]');
    if (existing) return;

    var s = doc.createElement("script");
    s.src = url;
    s.async = true;
    s.defer = true;
    s.setAttribute("data-exspeedite-loaded", canonicalSlug);
    (doc.head || doc.body || doc.documentElement).appendChild(s);
  }

  function scanAndLoad(rootNode) {
    var scope = rootNode && rootNode.querySelectorAll ? rootNode : doc;
    var hosts = scope.querySelectorAll("[data-exspeedite-widget]");
    var count = 0;
    for (var i = 0; i < hosts.length; i++) {
      var el = hosts[i];
      var rawSlug = el.getAttribute("data-exspeedite-widget");
      var canonical = resolveSlug(rawSlug);
      if (!canonical) continue;
      // Normalize alias attribute to canonical slug so target widget script mounts it
      if (rawSlug !== canonical) {
        el.setAttribute("data-exspeedite-widget", canonical);
      }
      injectScript(canonical);
      count++;
    }
    return count;
  }

  function boot() {
    scanAndLoad(doc);
    // Support dynamic mounts (e.g., SPAs, CMS tabs) without polling
    if (typeof MutationObserver === "function" && doc.body) {
      var obs = new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i++) {
          var added = mutations[i].addedNodes;
          for (var j = 0; j < added.length; j++) {
            var node = added[j];
            if (node && node.nodeType === 1) {
              if (node.hasAttribute && node.hasAttribute("data-exspeedite-widget")) {
                scanAndLoad(node.parentNode || doc);
              } else if (node.querySelector && node.querySelector("[data-exspeedite-widget]")) {
                scanAndLoad(node);
              }
            }
          }
        }
      });
      obs.observe(doc.body, { childList: true, subtree: true });
    }
  }

  win.ExspeediteWidgets = {
    version: "1.0.0",
    baseUrl: baseUrl,
    slugs: Object.keys(REGISTRY),
    aliases: ALIASES,
    scan: scanAndLoad
  };

  if (doc.readyState === "loading") {
    doc.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(window, document);
