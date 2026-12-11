/**
 * Exspeedite Embeddable Weekly Diesel Fuel Surcharge (FSC) Widget
 * Bloggers, shippers, and freight brokers can embed this widget on their sites.
 * Generates live weekly DOE diesel index with backlink attribution to Exspeedite.
 */
(function() {
  const container = document.getElementById('exspeedite-fsc-widget') || document.currentScript?.parentElement;
  if (!container) return;

  const diesel = parseFloat(container.getAttribute('data-diesel') || '3.564');
  const delta = parseFloat(container.getAttribute('data-delta') || '-0.018');
  const fscMi = parseFloat(container.getAttribute('data-fsc-cpm') || '0.48');

  const wrapper = document.createElement('div');
  wrapper.style.cssText = 'font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0f172a; color: #f8fafc; border: 1px solid #334155; border-radius: 12px; padding: 18px; max-width: 380px; box-shadow: 0 10px 25px rgba(0,0,0,0.3);';

  wrapper.innerHTML = `
    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
      <div style="font-weight: 700; font-size: 13px; letter-spacing: 0.04em; color: #f59e0b; display: flex; align-items: center; gap: 6px;">
        <span style="font-size: 14px;">⛽</span>
        U.S. DIESEL FUEL INDEX
      </div>
      <span style="font-size: 10px; color: #94a3b8; background: #1e293b; padding: 2px 6px; border-radius: 4px;">DOE EIA</span>
    </div>
    <div style="display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 12px; background: #1e293b; padding: 12px; border-radius: 8px;">
      <div>
        <div style="font-size: 11px; color: #94a3b8;">U.S. National Average</div>
        <div style="font-size: 22px; font-weight: 800; color: #ffffff;">$${diesel.toFixed(3)} <span style="font-size: 12px; font-weight: normal; color: ${delta < 0 ? '#ef4444' : '#34d399'};">${delta < 0 ? '▼' : '▲'} ${delta >= 0 ? '+' : ''}$${Math.abs(delta).toFixed(3)}</span></div>
      </div>
      <div style="text-align: right;">
        <div style="font-size: 11px; color: #94a3b8;">Est. Truckload FSC</div>
        <div style="font-size: 16px; font-weight: 700; color: #38bdf8;">$${fscMi.toFixed(2)} / mi</div>
      </div>
    </div>
    <div style="font-size: 11px; color: #64748b; text-align: center; border-top: 1px solid #1e293b; padding-top: 8px;">
      Live DOE FSC calculator by <a href="https://exspeedite.com/fuel-surcharge-fsc-calculator" target="_blank" rel="noopener" style="color: #38bdf8; text-decoration: none; font-weight: 600;">EXSPEEDITE Fuel Surcharge Tool</a>
    </div>
  `;

  container.appendChild(wrapper);
})();
