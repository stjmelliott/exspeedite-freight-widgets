/**
 * Exspeedite Embeddable Freight Tracking & Portal Widget
 * Carriers and shippers can embed this widget on their own websites.
 * Generates an interactive tracking box with backlink attribution to Exspeedite TMS.
 */
(function() {
  const container = document.getElementById('exspeedite-track-widget') || document.currentScript?.parentElement;
  if (!container) return;

  const wrapper = document.createElement('div');
  wrapper.style.cssText = 'font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0f172a; color: #f8fafc; border: 1px solid #334155; border-radius: 12px; padding: 20px; max-width: 440px; box-shadow: 0 10px 25px rgba(0,0,0,0.3);';

  wrapper.innerHTML = `
    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px;">
      <div style="font-weight: 700; font-size: 15px; letter-spacing: 0.02em; color: #38bdf8; display: flex; align-items: center; gap: 8px;">
        <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #22c55e; box-shadow: 0 0 8px #22c55e;"></span>
        LIVE FREIGHT TRACKING
      </div>
      <span style="font-size: 11px; color: #94a3b8; text-transform: uppercase;">Pipeline Portal</span>
    </div>
    <form onsubmit="event.preventDefault(); var v=this.q.value.trim(); if(v) window.open('https://exspeedite.com/pipeline.html?pro=' + encodeURIComponent(v), '_blank');" style="margin: 0;">
      <div style="display: flex; gap: 8px; margin-bottom: 12px;">
        <input name="q" type="text" placeholder="Enter PRO #, BOL #, or Order #" required style="flex: 1; padding: 10px 14px; font-size: 13px; background: #1e293b; border: 1px solid #475569; border-radius: 6px; color: #ffffff; outline: none;">
        <button type="submit" style="background: #2563eb; hover: #1d4ed8; color: #ffffff; border: none; border-radius: 6px; padding: 10px 18px; font-size: 13px; font-weight: 600; cursor: pointer; transition: background 0.2s;">Track</button>
      </div>
    </form>
    <div style="font-size: 11px; color: #64748b; text-align: center; border-top: 1px solid #1e293b; padding-top: 10px; margin-top: 10px;">
      Real-time visibility powered by <a href="https://exspeedite.com/" target="_blank" rel="noopener" style="color: #38bdf8; text-decoration: none; font-weight: 600;">Exspeedite TMS Software</a>
    </div>
  `;

  container.appendChild(wrapper);
})();
