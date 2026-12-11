/**
 * EXSPEEDITE Embeddable Live MCP & A2A Status Badge Widget (Zero Dependencies, Shadow DOM)
 * Usage:
 *   <div data-exspeedite-widget="mcp-status"></div>
 *   <script src="https://exspeedite.com/widgets/mcp-live-status-badge.js" async></script>
 */
(function () {
  "use strict";
  const CARD_URL = "https://exspeedite.com/.well-known/mcp/server-card.json";
  const LINK_URL = "https://exspeedite.com/mcp-card";
  const FALLBACK = { version: "1.5.0", tools: 24, ms: 132, live: false };

  function render(host, state) {
    const root = host.shadowRoot || host.attachShadow({ mode: "open" });
    const statusDot = state.live ? "#10b981" : "#38bdf8";
    root.innerHTML =
      `<style>
        :host{display:inline-block;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
        a{display:inline-flex;align-items:center;gap:9px;padding:8px 14px;border-radius:999px;
          background:rgba(8,14,28,.9);border:1px solid rgba(0,229,255,.42);color:#f1f5f9;
          text-decoration:none;font-size:12px;font-weight:600;letter-spacing:.01em;
          backdrop-filter:blur(10px);box-shadow:0 6px 22px rgba(0,0,0,.35);transition:border-color .18s,transform .18s}
        a:hover{border-color:#00e5ff;transform:translateY(-1px)}
        .dot{width:8px;height:8px;border-radius:50%;background:${statusDot};box-shadow:0 0 10px ${statusDot};flex:0 0 auto}
        .brand{font-weight:800;color:#fff}
        .sep{color:#64748b}
        .mcp{color:#7dd3fc;font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
        .a2a{color:#6ee7b7;font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
        .ms{color:#cbd5e1;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px}
      </style>` +
      `<a href="${LINK_URL}" target="_blank" rel="noopener noreferrer" title="Open EXSPEEDITE Live MCP, A2A v1.0 &amp; NLWeb Playground">` +
      `<span class="dot" aria-hidden="true"></span>` +
      `<span class="brand">EXSPEEDITE</span>` +
      `<span class="mcp">Live MCP v${state.version} (${state.tools} Tools)</span>` +
      `<span class="sep">&bull;</span>` +
      `<span class="a2a">A2A v1.0 GREEN BADGE</span>` +
      `<span class="sep">&bull;</span>` +
      `<span class="ms">${state.ms} ms</span>` +
      `</a>`;
  }

  async function probe() {
    if (typeof fetch !== "function") return FALLBACK;
    const t0 = typeof performance !== "undefined" ? performance.now() : Date.now();
    try {
      const res = await fetch(CARD_URL, { method: "GET", mode: "cors", cache: "no-store" });
      if (!res.ok) return FALLBACK;
      const json = await res.json();
      const dt = Math.max(1, Math.round((typeof performance !== "undefined" ? performance.now() : Date.now()) - t0));
      return {
        version: String(json.version || FALLBACK.version),
        tools: Number(json._meta && json._meta.toolsCount) || FALLBACK.tools,
        ms: dt,
        live: true,
      };
    } catch (_) {
      return FALLBACK;
    }
  }

  function mountAll() {
    const hosts = document.querySelectorAll('[data-exspeedite-widget="mcp-status"]');
    if (!hosts.length) return;
    hosts.forEach((h) => render(h, FALLBACK));
    probe().then((state) => hosts.forEach((h) => render(h, state)));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountAll);
  } else {
    mountAll();
  }
})();
