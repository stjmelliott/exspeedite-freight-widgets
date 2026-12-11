/**
 * Exspeedite Embeddable Freight Glossary Widget
 * Usage: <div id="exspeedite-glossary-widget"></div><script src="https://exspeedite.com/widgets/glossary-widget.js" async></script>
 */
(function() {
  var container = document.getElementById("exspeedite-glossary-widget");
  if (!container) return;

  var terms = [
    { term: "BOL", title: "Bill of Lading", def: "Legal carriage contract and receipt issued by the shipper specifying freight description, quantity, destination, and hazardous classes." },
    { term: "POD", title: "Proof of Delivery", def: "Signed documentation confirming cargo receipt by the consignee, essential for triggering freight invoicing." },
    { term: "SCAC", title: "Standard Carrier Alpha Code", def: "Unique two-to-four letter identification code assigned by NMFTA to identify transportation companies across EDI and regulatory systems." },
    { term: "Drayage", title: "Port/Rail Drayage", def: "Specialized short-haul container transport between ocean ports, rail intermodal ramps, and regional cross-dock warehouses." },
    { term: "Deadhead", title: "Empty Miles", def: "Distance operated with an empty tractor and trailer to reposition equipment toward the next revenue-generating load." },
    { term: "Detention", title: "Demurrage / Detention", def: "Hourly surcharge billed when a shipper or consignee holds driver and equipment beyond free time allowance (typically 2 hours)." },
    { term: "Accessorial", title: "Accessorial Charge", def: "Fees assessed beyond linehaul for supplemental services such as liftgate, residential delivery, inside pickup, or driver assist." },
    { term: "Lumper", title: "Lumper Fee", def: "Third-party labor service contracted at distribution centers to unload, break down, or palletize incoming freight." }
  ];

  var html = '<div style="font-family: -apple-system, BlinkMacSystemFont, \'Segoe UI\', Roboto, sans-serif; background: #0f172a; border: 1px solid #1e293b; border-radius: 10px; padding: 18px; color: #f8fafc; max-width: 440px; box-sizing: border-box; text-align: left;">' +
    '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 12px; border-bottom: 1px solid #1e293b; padding-bottom: 8px;">' +
    '  <span style="font-size: 13px; font-weight: 700; color: #10b981; text-transform: uppercase; letter-spacing: 0.05em;">Freight Acronym Lookup</span>' +
    '  <span style="font-size: 11px; color: #94a3b8;">Transportation Ops</span>' +
    '</div>' +
    '<select id="exp-glossary-select" style="width: 100%; padding: 8px 10px; background: #020617; border: 1px solid #334155; border-radius: 6px; color: #10b981; font-family: monospace; font-size: 13px; margin-bottom: 12px; cursor: pointer;">';

  terms.forEach(function(item) {
    html += '<option value="' + item.term + '">' + item.term + ' &mdash; ' + item.title + '</option>';
  });

  html += '</select>' +
    '<div id="exp-glossary-desc" style="background: #020617; border: 1px solid #1e293b; border-radius: 6px; padding: 12px; min-height: 54px; font-size: 12px; line-height: 1.5; color: #cbd5e1; margin-bottom: 12px;">' +
    terms[0].def +
    '</div>' +
    '<div style="display:flex; justify-content:space-between; align-items:center; font-size: 11px; color: #64748b; border-top: 1px solid #1e293b; padding-top: 8px;">' +
    '  <a href="https://strongtoweronline.com/freight-glossary" target="_blank" style="color: #10b981; text-decoration: none; font-weight: 500;">Full freight glossary &rarr;</a>' +
    '  <span>Powered by <a href="https://exspeedite.com/" target="_blank" style="color: #94a3b8; text-decoration: none; font-weight: 600;">EXSPEEDITE</a></span>' +
    '</div>' +
    '</div>';

  container.innerHTML = html;

  var sel = document.getElementById("exp-glossary-select");
  var desc = document.getElementById("exp-glossary-desc");
  if (sel && desc) {
    sel.addEventListener("change", function() {
      var found = terms.find(function(i) { return i.term === sel.value; });
      if (found) desc.textContent = found.def;
    });
  }
})();
