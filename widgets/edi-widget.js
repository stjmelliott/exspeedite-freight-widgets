/**
 * Exspeedite Embeddable EDI Reference Widget
 * Usage: <div id="exspeedite-edi-widget"></div><script src="https://exspeedite.com/widgets/edi-widget.js" async></script>
 */
(function() {
  var container = document.getElementById("exspeedite-edi-widget");
  if (!container) return;

  var ediCodes = [
    { code: "204", type: "Motor Carrier Load Tender", desc: "Shipper/broker tenders shipment details, stops, weights & commodity to motor carrier." },
    { code: "990", type: "Response to a Load Tender", desc: "Carrier accepts or declines the tendered shipment within required SLA window." },
    { code: "214", type: "Transportation Carrier Status Message", desc: "Real-time shipment milestones: Dispatched, Arrived Shipper, Loaded, En Route, Arrived Consignee, Delivered." },
    { code: "210", type: "Motor Carrier Freight Details & Invoice", desc: "Final linehaul, fuel surcharge, accessorials & remittance details sent to payer." },
    { code: "997", type: "Functional Acknowledgment", desc: "Syntactical verification that the EDI envelope was received and parsed without syntax error." },
    { code: "322", type: "Terminal / Gate Operations", desc: "Intermodal rail or ocean terminal gate move (in-gate, out-gate, mount, dismount)." },
    { code: "211", type: "Motor Carrier Bill of Lading", desc: "Electronic BOL details establishing carriage contract terms and cargo details." }
  ];

  var html = '<div style="font-family: -apple-system, BlinkMacSystemFont, \'Segoe UI\', Roboto, sans-serif; background: #0f172a; border: 1px solid #1e293b; border-radius: 10px; padding: 18px; color: #f8fafc; max-width: 440px; box-sizing: border-box; text-align: left;">' +
    '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 12px; border-bottom: 1px solid #1e293b; padding-bottom: 8px;">' +
    '  <span style="font-size: 13px; font-weight: 700; color: #38bdf8; text-transform: uppercase; letter-spacing: 0.05em;">EDI Quick Reference</span>' +
    '  <span style="font-size: 11px; color: #94a3b8;">ANSI X12</span>' +
    '</div>' +
    '<select id="exp-edi-select" style="width: 100%; padding: 8px 10px; background: #020617; border: 1px solid #334155; border-radius: 6px; color: #38bdf8; font-family: monospace; font-size: 13px; margin-bottom: 12px; cursor: pointer;">';

  ediCodes.forEach(function(item) {
    html += '<option value="' + item.code + '">EDI ' + item.code + ' - ' + item.type + '</option>';
  });

  html += '</select>' +
    '<div id="exp-edi-desc" style="background: #020617; border: 1px solid #1e293b; border-radius: 6px; padding: 12px; min-height: 54px; font-size: 12px; line-height: 1.5; color: #cbd5e1; margin-bottom: 12px;">' +
    ediCodes[0].desc +
    '</div>' +
    '<div style="display:flex; justify-content:space-between; align-items:center; font-size: 11px; color: #64748b; border-top: 1px solid #1e293b; padding-top: 8px;">' +
    '  <a href="https://exspeedite.com/edi-dictionary" target="_blank" style="color: #38bdf8; text-decoration: none; font-weight: 500;">View Full EDI Dictionary &rarr;</a>' +
    '  <span>Powered by <a href="https://exspeedite.com/" target="_blank" style="color: #94a3b8; text-decoration: none; font-weight: 600;">EXSPEEDITE</a></span>' +
    '</div>' +
    '</div>';

  container.innerHTML = html;

  var sel = document.getElementById("exp-edi-select");
  var desc = document.getElementById("exp-edi-desc");
  if (sel && desc) {
    sel.addEventListener("change", function() {
      var found = ediCodes.find(function(i) { return i.code === sel.value; });
      if (found) desc.textContent = found.desc;
    });
  }
})();
