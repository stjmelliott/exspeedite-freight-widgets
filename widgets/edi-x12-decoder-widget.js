/**
 * EXSPEEDITE ANSI ASC X12 Freight EDI Segment Decoder Widget
 * Zero external dependencies, Shadow DOM isolated dark-glassmorphism HUD.
 * Supports X12 204, 990, 214, 210, 997, and 322 with instant client-side decoding.
 * Usage:
 *   <div data-exspeedite-widget="edi-x12-decoder"></div>
 *   <script src="https://exspeedite.com/widgets/edi-x12-decoder-widget.js" defer></script>
 */
(function () {
  "use strict";

  var TX_MAP = {
    "204": "Motor Carrier Load Tender",
    "990": "Response to a Load Tender",
    "214": "Transportation Carrier Shipment Status",
    "210": "Motor Carrier Freight Details & Invoice",
    "997": "Functional Acknowledgment",
    "322": "Terminal Operations & Intermodal Gate Activity"
  };

  var PURPOSE_MAP = {
    "00": "Original",
    "01": "Cancellation",
    "04": "Change / Update",
    "05": "Replace",
    "A": "Accepted",
    "D": "Declined",
    "E": "Accepted with Conditions"
  };

  var AT7_STATUS = {
    "X3": "Arrived at Pickup Location",
    "AF": "Carrier Departed Pickup Location",
    "X6": "En Route to Delivery Location",
    "X1": "Arrived at Delivery Location",
    "D1": "Completed Unloading / Delivered",
    "AA": "Pickup Appointment",
    "AB": "Delivery Appointment",
    "SD": "Shipment Delayed"
  };

  var STOP_REASON = {
    "LD": "Load / Pickup",
    "UL": "Unload / Delivery",
    "CL": "Complete Load",
    "CU": "Complete Unload",
    "PL": "Partial Load",
    "PU": "Partial Unload"
  };

  var PARTY_QUAL = {
    "SH": "Shipper",
    "CN": "Consignee",
    "BT": "Bill-To Party",
    "SF": "Ship From",
    "ST": "Ship To",
    "CA": "Carrier",
    "BY": "Buying Party"
  };

  var GATE_STATUS = {
    "I": "Gate-In (Ingate)",
    "O": "Gate-Out (Outgate)",
    "RL": "Rail Released / Available",
    "AR": "Arrived at Ramp",
    "AL": "Loaded on Railcar",
    "AV": "Available for Pickup",
    "NF": "Notified / LFD Clock"
  };

  var SAMPLES = {
    edi204: [
      "ISA*00*          *00*          *ZZ*ACMESHIPPER    *02*EXSP           *261211*1430*U*00401*000001042*0*P*>~",
      "GS*SM*ACMESHIPPER*EXSP*20261211*1430*1042*X*004010~",
      "ST*204*0001~",
      "B2**EXSP**SHP-884210**PP~",
      "B2A*00*LT~",
      "L11*PO-559102*PO~",
      "G62*64*20261212*1*0800*CT~",
      "S5*1*LD*42000*L*26*PLT~",
      "N1*SH*ACME DISTRIBUTION CENTER*93*CHI-01~",
      "N3*1400 INDUSTRIAL PKWY~",
      "N4*CHICAGO*IL*60632*US~",
      "S5*2*UL*42000*L*26*PLT~",
      "N1*CN*HEARTLAND RETAIL HUB*93*DAL-04~",
      "N3*8800 LOGISTICS BLVD~",
      "N4*DALLAS*TX*75241*US~",
      "L3*42000*G**245000*******26~",
      "SE*14*0001~",
      "GE*1*1042~",
      "IEA*1*000001042~"
    ].join("\n"),
    edi214: [
      "ISA*00*          *00*          *02*EXSP           *ZZ*ACMESHIPPER    *261211*1615*U*00401*000002140*0*P*>~",
      "GS*QM*EXSP*ACMESHIPPER*20261211*1615*2140*X*004010~",
      "ST*214*0001~",
      "B10*PRO-774019*SHP-884210*EXSP~",
      "L11*TRL-53109*EQ~",
      "N1*SH*ACME DISTRIBUTION CENTER~",
      "N4*CHICAGO*IL*60632*US~",
      "AT7*X1*NS***20261211*1612*CT~",
      "MS1*DALLAS*TX*US~",
      "MS2*EXSP*TRL-53109*TL~",
      "AT8*G*L*42000*26~",
      "SE*9*0001~",
      "GE*1*2140~",
      "IEA*1*000002140~"
    ].join("\n"),
    edi322: [
      "ISA*00*          *00*          *ZZ*PORTTERMINAL   *02*EXSP           *261211*0945*U*00401*000003220*0*P*>~",
      "GS*SO*PORTTERMINAL*EXSP*20261211*0945*3220*X*004010~",
      "ST*322*0001~",
      "Q5*O*20261211*0942*PT~",
      "N7*EXPU*408921*44800*G*******CN****4000~",
      "W2*EXPU*408921*45G1*L~",
      "R4*D*UN*USLGB*LONG BEACH TERMINAL*CA*US~",
      "G62*17*20261214*1*1700*PT~",
      "N1*CA*NORTHSTAR DRAYAGE*2*EXSP~",
      "L11*BOL-9930124*BM~",
      "SE*8*0001~",
      "GE*1*3220~",
      "IEA*1*000003220~"
    ].join("\n")
  };

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fmtDate(d) {
    if (!d) return "";
    if (d.length === 8) return d.slice(0, 4) + "-" + d.slice(4, 6) + "-" + d.slice(6, 8);
    if (d.length === 6) return "20" + d.slice(0, 2) + "-" + d.slice(2, 4) + "-" + d.slice(4, 6);
    return d;
  }

  function fmtTime(t) {
    if (!t || t.length < 4) return t || "";
    return t.slice(0, 2) + ":" + t.slice(2, 4);
  }

  function fmtCents(val) {
    var n = parseFloat(val);
    if (!isFinite(n)) return val || "";
    var dollars = val.indexOf(".") === -1 ? n / 100 : n;
    return "$" + dollars.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function describeSegment(tag, el) {
    switch (tag) {
      case "ISA":
        return {
          name: "Interchange Control Header",
          detail: "Sender: " + (el[6] || "").trim() + " -> Receiver: " + (el[8] || "").trim() + " | Ctrl #" + (el[13] || "—") + " | X12 v" + (el[12] || "—")
        };
      case "GS":
        return {
          name: "Functional Group Header",
          detail: "Group: " + (el[1] || "—") + " | " + (el[2] || "") + " -> " + (el[3] || "") + " | Date: " + fmtDate(el[4]) + " " + fmtTime(el[5])
        };
      case "ST":
        return {
          name: "Transaction Set Header",
          detail: "EDI " + (el[1] || "—") + " (" + (TX_MAP[el[1]] || "X12 Transaction") + ") | Control #" + (el[2] || "—")
        };
      case "B2":
        return {
          name: "Beginning Segment (204 Tender)",
          detail: "SCAC: " + (el[2] || "—") + " | Shipment ID: " + (el[4] || "—") + " | Payment: " + (el[6] === "PP" ? "Prepaid (PP)" : el[6] === "CC" ? "Collect (CC)" : el[6] || "—")
        };
      case "B2A":
        return {
          name: "Set Purpose",
          detail: "Purpose: " + (el[1] || "—") + " (" + (PURPOSE_MAP[el[1]] || "Action") + ") | Type: " + (el[2] || "—")
        };
      case "B1":
        return {
          name: "Beginning Segment (990 Response)",
          detail: "SCAC: " + (el[1] || "—") + " | Shipment ID: " + (el[2] || "—") + " | Action: " + (el[4] || "—") + " (" + (PURPOSE_MAP[el[4]] || "Response") + ")"
        };
      case "B10":
        return {
          name: "Beginning Segment (214 Status)",
          detail: "PRO / Carrier Ref: " + (el[1] || "—") + " | Shipment ID: " + (el[2] || "—") + " | SCAC: " + (el[3] || "—")
        };
      case "B3":
        return {
          name: "Beginning Segment (210 Invoice)",
          detail: "Invoice #" + (el[2] || "—") + " | Shipper Ref: " + (el[3] || "—") + " | Net Charge: " + fmtCents(el[7]) + " | SCAC: " + (el[11] || "—")
        };
      case "S5":
        return {
          name: "Stop-Off Details",
          detail: "Stop #" + (el[1] || "—") + " (" + (STOP_REASON[el[2]] || el[2] || "Stop") + ")" + (el[3] ? " | Wt: " + el[3] + " " + (el[4] || "L") : "") + (el[5] ? " | Qty: " + el[5] + " " + (el[6] || "") : "")
        };
      case "N1":
        return {
          name: "Party Identification",
          detail: (PARTY_QUAL[el[1]] || el[1] || "Party") + ": " + (el[2] || "—") + (el[4] ? " (ID: " + el[4] + ")" : "")
        };
      case "N3":
        return {
          name: "Street Address",
          detail: [el[1], el[2]].filter(Boolean).join(", ")
        };
      case "N4":
        return {
          name: "Geographic Location",
          detail: [el[1], el[2], el[3], el[4]].filter(Boolean).join(", ")
        };
      case "L11":
        return {
          name: "Reference Number",
          detail: "Ref: " + (el[1] || "—") + " (Qualifier: " + (el[2] || "—") + ")"
        };
      case "G62":
        return {
          name: "Date / Time Milestone",
          detail: "Qual " + (el[1] || "—") + " | " + fmtDate(el[2]) + (el[4] ? " " + fmtTime(el[4]) + " " + (el[5] || "") : "")
        };
      case "AT7":
        return {
          name: "Shipment Status Details (214)",
          detail: "Status: " + (el[1] || "—") + " (" + (AT7_STATUS[el[1]] || "Milestone") + ") | " + fmtDate(el[5]) + " " + fmtTime(el[6]) + " " + (el[7] || "")
        };
      case "MS1":
        return {
          name: "Equipment / Shipment Location",
          detail: [el[1], el[2], el[3]].filter(Boolean).join(", ")
        };
      case "MS2":
        return {
          name: "Equipment / Trailer Owner",
          detail: "SCAC: " + (el[1] || "—") + " | Equipment #: " + (el[2] || "—") + (el[3] ? " (" + el[3] + ")" : "")
        };
      case "AT8":
        return {
          name: "Shipment Weight & Pieces",
          detail: "Weight: " + (el[3] || "—") + " " + (el[2] || "L") + " | Pieces/Pallets: " + (el[4] || "—")
        };
      case "Q5":
        return {
          name: "Terminal Gate Status (322)",
          detail: "Event: " + (el[1] || "—") + " (" + (GATE_STATUS[el[1]] || "Terminal Activity") + ") | " + fmtDate(el[2]) + " " + fmtTime(el[3]) + " " + (el[4] || "")
        };
      case "N7":
        return {
          name: "Equipment / Container Details",
          detail: "Container: " + (el[1] || "") + (el[2] || "") + (el[3] ? " | Wt: " + el[3] + " " + (el[4] || "") : "") + (el[11] ? " | Type: " + el[11] : "")
        };
      case "W2":
        return {
          name: "Equipment Identification (322)",
          detail: "Unit: " + (el[1] || "") + (el[2] || "") + " | ISO Code: " + (el[3] || "—") + " | Load Status: " + (el[4] === "L" ? "Loaded (L)" : el[4] === "E" ? "Empty (E)" : el[4] || "—")
        };
      case "R4":
        return {
          name: "Port / Terminal Function",
          detail: (el[4] || el[3] || "Terminal") + (el[3] ? " [" + el[3] + "]" : "") + (el[5] ? ", " + el[5] : "")
        };
      case "L3":
        return {
          name: "Total Weight & Charges",
          detail: "Weight: " + (el[1] || "—") + (el[5] ? " | Total Charge: " + fmtCents(el[5]) : el[4] ? " | Charge: " + fmtCents(el[4]) : "") + (el[11] ? " | Lading Qty: " + el[11] : "")
        };
      case "L1":
        return {
          name: "Rate & Charges Line",
          detail: "Charge: " + fmtCents(el[4]) + (el[8] ? " | Code: " + el[8] : "") + (el[12] ? " (" + el[12] + ")" : "")
        };
      case "AK1":
        return {
          name: "Functional Group Response (997)",
          detail: "Ack Group: " + (el[1] || "—") + " | Group Ctrl #" + (el[2] || "—")
        };
      case "AK9":
        return {
          name: "Functional Group Ack Status (997)",
          detail: "Status: " + (el[1] === "A" ? "Accepted (A)" : el[1] === "R" ? "Rejected (R)" : el[1] || "—") + " | Sets Included: " + (el[2] || "0") + " / Accepted: " + (el[4] || "0")
        };
      case "SE":
        return {
          name: "Transaction Set Trailer",
          detail: "Declared Segments: " + (el[1] || "—") + " | Control #" + (el[2] || "—")
        };
      case "GE":
        return {
          name: "Functional Group Trailer",
          detail: "Transaction Sets: " + (el[1] || "—") + " | Group Ctrl #" + (el[2] || "—")
        };
      case "IEA":
        return {
          name: "Interchange Control Trailer",
          detail: "Functional Groups: " + (el[1] || "—") + " | Interchange Ctrl #" + (el[2] || "—")
        };
      default:
        return {
          name: "X12 Segment (" + tag + ")",
          detail: el.slice(1).filter(Boolean).join(" | ") || "No additional elements"
        };
    }
  }

  function decodeX12(rawText) {
    var text = (rawText || "").trim();
    if (!text) {
      return {
        ok: false,
        txCode: "—",
        txName: "Empty Payload",
        segCount: 0,
        refId: "—",
        highlight: "Paste an ANSI ASC X12 payload or click a sample button.",
        warnings: ["No EDI segments found."],
        rows: []
      };
    }

    var elemSep = "*";
    if (text.indexOf("ISA") === 0 && text.length > 3) {
      elemSep = text.charAt(3);
    }

    var rawSegs = text.indexOf("~") !== -1
      ? text.split("~")
      : text.split(/\r?\n/);

    var segs = [];
    for (var i = 0; i < rawSegs.length; i++) {
      var clean = rawSegs[i].replace(/[\r\n]+/g, "").trim();
      if (clean) segs.push(clean);
    }

    var txCode = "—";
    var refId = "—";
    var highlight = "Decoded ANSI ASC X12 payload";
    var hasISA = false;
    var hasST = false;
    var hasSE = false;
    var rows = [];

    for (var j = 0; j < segs.length; j++) {
      var parts = segs[j].split(elemSep);
      var tag = (parts[0] || "").trim().toUpperCase();
      if (!tag) continue;

      if (tag === "ISA") hasISA = true;
      if (tag === "ST") {
        hasST = true;
        txCode = parts[1] || "—";
      }
      if (tag === "SE") hasSE = true;

      if (tag === "B2" && parts[4]) refId = parts[4];
      if (tag === "B10" && parts[1]) refId = parts[1];
      if (tag === "B1" && parts[2]) refId = parts[2];
      if (tag === "B3" && parts[2]) refId = parts[2];
      if (tag === "N7" && (parts[1] || parts[2]) && refId === "—") refId = (parts[1] || "") + (parts[2] || "");
      if (tag === "AK1" && parts[2] && refId === "—") refId = "GS#" + parts[2];

      if (tag === "AT7" && parts[1]) {
        highlight = "Status " + parts[1] + ": " + (AT7_STATUS[parts[1]] || "Milestone");
      } else if (tag === "Q5" && parts[1]) {
        highlight = "Gate Event " + parts[1] + ": " + (GATE_STATUS[parts[1]] || "Terminal Activity");
      } else if (tag === "L3" && (parts[5] || parts[4])) {
        highlight = "Linehaul / Total: " + fmtCents(parts[5] || parts[4]);
      } else if (tag === "B3" && parts[7]) {
        highlight = "Invoice Total: " + fmtCents(parts[7]);
      } else if (tag === "AK9" && parts[1]) {
        highlight = "997 Ack: " + (parts[1] === "A" ? "Accepted" : parts[1]);
      }

      var desc = describeSegment(tag, parts);
      rows.push({
        idx: rows.length + 1,
        tag: tag,
        name: desc.name,
        detail: desc.detail
      });
    }

    var warnings = [];
    if (!hasISA) warnings.push("Missing ISA interchange envelope header.");
    if (!hasST) warnings.push("Missing ST transaction set header.");
    if (!hasSE) warnings.push("Missing SE transaction set trailer.");

    var txName = TX_MAP[txCode] || (txCode !== "—" ? "ANSI X12 Set " + txCode : "Unknown Transaction Set");

    return {
      ok: hasST && hasSE,
      txCode: txCode,
      txName: txName,
      segCount: rows.length,
      refId: refId,
      highlight: highlight,
      warnings: warnings,
      rows: rows
    };
  }

  function buildStyles() {
    return [
      ":host { display: block; width: 100%; max-width: 780px; font-family: 'Manrope', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #f8fafc; }",
      "* { box-sizing: border-box; }",
      ".card { background: linear-gradient(180deg, #0b1326 0%, #050a14 100%); border: 1px solid rgba(56, 189, 248, 0.42); border-radius: 14px; padding: 20px; box-shadow: 0 18px 44px rgba(0, 0, 0, 0.48); }",
      ".head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: 12px; border-bottom: 1px solid #1e293b; margin-bottom: 12px; }",
      ".kicker { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: #38bdf8; }",
      ".title { font-size: 17px; font-weight: 800; color: #f8fafc; margin: 2px 0 0; }",
      ".presets { display: flex; flex-wrap: wrap; gap: 6px; }",
      ".pre-btn { background: #0f172a; color: #cbd5e1; border: 1px solid #334155; border-radius: 7px; padding: 5px 9px; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 10.5px; font-weight: 600; cursor: pointer; }",
      ".pre-btn:hover, .pre-btn.active { border-color: #38bdf8; color: #f8fafc; background: rgba(56, 189, 248, 0.12); }",
      "label.fld { display: flex; justify-content: space-between; font-size: 11px; font-weight: 600; color: #94a3b8; margin-bottom: 4px; }",
      "textarea { width: 100%; min-height: 110px; max-height: 220px; resize: vertical; background: #020617; color: #e2e8f0; border: 1px solid #334155; border-radius: 9px; padding: 9px 10px; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 11px; line-height: 1.45; margin-bottom: 10px; }",
      "textarea:focus { outline: none; border-color: #38bdf8; }",
      ".status-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 14px; border-radius: 10px; margin-bottom: 10px; border: 1px solid #1e293b; background: #030712; }",
      ".status-bar.CLEAR { border-color: rgba(52, 211, 153, 0.55); background: rgba(16, 185, 129, 0.09); }",
      ".status-bar.WARN { border-color: rgba(251, 191, 36, 0.6); background: rgba(245, 158, 11, 0.10); }",
      ".pill { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 999px; }",
      ".pill-CLEAR { background: rgba(16, 185, 129, 0.2); color: #34d399; border: 1px solid #34d399; }",
      ".pill-WARN { background: rgba(245, 158, 11, 0.2); color: #fbbf24; border: 1px solid #fbbf24; }",
      ".kpi-row { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin-bottom: 10px; }",
      "@media (max-width: 620px) { .kpi-row { grid-template-columns: repeat(2, minmax(0, 1fr)); } }",
      ".kpi { background: #020617; border: 1px solid #1e293b; border-radius: 9px; padding: 8px 10px; }",
      ".kpi-k { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 10px; color: #94a3b8; text-transform: uppercase; }",
      ".kpi-v { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 13.5px; font-weight: 800; margin-top: 2px; color: #f8fafc; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }",
      ".seg-box { background: rgba(15, 23, 42, 0.85); border: 1px solid #1e293b; border-radius: 9px; padding: 10px 12px; max-height: 270px; overflow-y: auto; }",
      ".seg-hdr { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 10.5px; font-weight: 700; color: #38bdf8; margin-bottom: 6px; text-transform: uppercase; }",
      ".seg-row { display: grid; grid-template-columns: 56px 190px minmax(0, 1fr); gap: 8px; align-items: baseline; font-size: 11.5px; padding: 5px 0; border-bottom: 1px solid rgba(30, 41, 59, 0.72); }",
      "@media (max-width: 620px) { .seg-row { grid-template-columns: 52px minmax(0, 1fr); } .seg-name { grid-column: 2; } .seg-det { grid-column: 1 / -1; } }",
      ".seg-row:last-child { border-bottom: none; }",
      ".seg-tag { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 11px; font-weight: 800; color: #38bdf8; background: rgba(56, 189, 248, 0.14); border: 1px solid rgba(56, 189, 248, 0.35); border-radius: 5px; padding: 1px 6px; text-align: center; }",
      ".seg-name { font-weight: 700; color: #e2e8f0; }",
      ".seg-det { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 11px; color: #94a3b8; word-break: break-word; }",
      ".warn-box { margin: 0 0 10px; padding: 7px 10px; border-radius: 8px; background: rgba(245, 158, 11, 0.12); border: 1px solid rgba(251, 191, 36, 0.45); color: #fef3c7; font-size: 11.5px; }",
      ".foot { margin-top: 12px; padding-top: 10px; border-top: 1px solid #1e293b; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px; font-size: 11.5px; color: #94a3b8; }",
      ".foot a { color: #38bdf8; text-decoration: none; font-weight: 700; }",
      ".foot a:hover { text-decoration: underline; }"
    ].join("\n");
  }

  function mountWidget(host) {
    if (!host || host.getAttribute("data-exp-mounted") === "1") return;
    host.setAttribute("data-exp-mounted", "1");

    var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
    root.innerHTML =
      "<style>" + buildStyles() + "</style>" +
      '<div class="card" role="region" aria-label="EXSPEEDITE ANSI ASC X12 Freight EDI Segment Decoder">' +
      '  <div class="head">' +
      '    <div>' +
      '      <div class="kicker">EXSPEEDITE Direct EDI &middot; 204 / 990 / 214 / 210 / 997 / 322</div>' +
      '      <div class="title">Instant ANSI ASC X12 Freight EDI Segment Decoder</div>' +
      '    </div>' +
      '    <div class="presets">' +
      '      <button type="button" class="pre-btn active" data-pre="edi204">EDI 204 Load Tender</button>' +
      '      <button type="button" class="pre-btn" data-pre="edi214">EDI 214 Status</button>' +
      '      <button type="button" class="pre-btn" data-pre="edi322">EDI 322 Gate Move</button>' +
      '    </div>' +
      '  </div>' +
      '  <label class="fld" for="edi-in"><span>Paste Raw ANSI ASC X12 Payload (Client-Side Only — Never Uploaded)</span><span>Supports ~ or newline</span></label>' +
      '  <textarea id="edi-in" spellcheck="false"></textarea>' +
      '  <div id="status-bar" class="status-bar CLEAR">' +
      '    <div><span id="status-pill" class="pill pill-CLEAR">VALID X12</span> <strong id="status-msg" style="margin-left:8px;font-size:12.5px;"></strong></div>' +
      '    <span id="status-tag" style="font-family:\'IBM Plex Mono\',monospace;font-size:11px;color:#38bdf8;"></span>' +
      '  </div>' +
      '  <div id="warn-wrap"></div>' +
      '  <div class="kpi-row">' +
      '    <div class="kpi"><div class="kpi-k">Transaction Set</div><div class="kpi-v" id="k-tx" style="color:#38bdf8;">EDI 204</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Segments</div><div class="kpi-v" id="k-cnt">19</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Primary Ref / Unit</div><div class="kpi-v" id="k-ref" style="color:#34d399;">SHP-884210</div></div>' +
      '    <div class="kpi"><div class="kpi-k">Key Signal</div><div class="kpi-v" id="k-sig">—</div></div>' +
      '  </div>' +
      '  <div class="seg-box">' +
      '    <div class="seg-hdr">Decoded X12 Segments (Human-Readable Breakdown)</div>' +
      '    <div id="out-segs"></div>' +
      '  </div>' +
      '  <div class="foot">' +
      '    <span>Native AS2 / SFTP Direct EDI &middot; 204/990/214/210/997/322</span>' +
      '    <span><a href="https://exspeedite.com/edi-segment-check" target="_blank" rel="noopener">Powered by EXSPEEDITE TMS &mdash; Zero VAN Fees</a></span>' +
      '  </div>' +
      "</div>";

    var $ = function (id) { return root.getElementById(id); };

    function setActiveButton(key) {
      var btns = root.querySelectorAll(".pre-btn");
      for (var i = 0; i < btns.length; i++) {
        if (key && btns[i].getAttribute("data-pre") === key) {
          btns[i].classList.add("active");
        } else {
          btns[i].classList.remove("active");
        }
      }
    }

    function render() {
      var res = decodeX12($("edi-in").value);
      $("status-bar").className = "status-bar " + (res.ok ? "CLEAR" : "WARN");
      $("status-pill").className = "pill " + (res.ok ? "pill-CLEAR" : "pill-WARN");
      $("status-pill").textContent = res.ok ? ("VALID X12 · " + res.txCode) : "CHECK ENVELOPE";
      $("status-msg").textContent = res.txName;
      $("status-tag").textContent = res.segCount + " SEGMENTS DECODED";

      $("k-tx").textContent = res.txCode !== "—" ? ("EDI " + res.txCode) : "—";
      $("k-cnt").textContent = String(res.segCount);
      $("k-ref").textContent = res.refId;
      $("k-sig").textContent = res.highlight;

      if (res.warnings.length > 0) {
        $("warn-wrap").innerHTML = '<div class="warn-box">' + res.warnings.map(escHtml).join(" ") + "</div>";
      } else {
        $("warn-wrap").innerHTML = "";
      }

      $("out-segs").innerHTML = res.rows.map(function (r) {
        return '<div class="seg-row"><span class="seg-tag">' + escHtml(r.tag) + '</span><span class="seg-name">' + escHtml(r.name) + '</span><span class="seg-det">' + escHtml(r.detail) + "</span></div>";
      }).join("");
    }

    function applySample(key) {
      if (!SAMPLES[key]) return;
      setActiveButton(key);
      $("edi-in").value = SAMPLES[key];
      render();
    }

    $("edi-in").addEventListener("input", function () {
      setActiveButton(null);
      render();
    });

    var preBtns = root.querySelectorAll(".pre-btn");
    for (var i = 0; i < preBtns.length; i++) {
      preBtns[i].addEventListener("click", function () {
        applySample(this.getAttribute("data-pre"));
      });
    }

    applySample("edi204");
  }

  function initAll() {
    var nodes = document.querySelectorAll('[data-exspeedite-widget="edi-x12-decoder"], #exspeedite-edi-x12-decoder-widget');
    for (var i = 0; i < nodes.length; i++) {
      mountWidget(nodes[i]);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
})();
