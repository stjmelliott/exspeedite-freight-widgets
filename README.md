![EXSPEEDITE Freight Widgets](https://exspeedite.com/assets/brand-blast/github-banner-exspeedite-freight-widgets-1280x640.png)

# EXSPEEDITE Freight Widgets � Zero-Dependency Shadow DOM Trucking Calculators

[![Built by EXSPEEDITE](https://img.shields.io/badge/Built%20by-EXSPEEDITE%20(Since%202008)-0f172a.svg)](https://exspeedite.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0%20%7C%20Shadow%20DOM-38bdf8.svg)](https://exspeedite.com/widget-gallery)
[![19 Core Widgets](https://img.shields.io/badge/Core%20Widgets-19%20Embeddable%20Calculators-6366f1.svg)](https://exspeedite.com/widgets/manifest.json)
[![Live MCP v1.5.0](https://img.shields.io/badge/Live%20MCP-24%20Tools-34d399.svg)](https://exspeedite.com/mcp)

Zero-dependency, Shadow DOM-isolated embeddable freight & trucking calculator web components � **Built by EXSPEEDITE (since 2008)** ([exspeedite.com](https://exspeedite.com)). Runs 100% client-side with zero CSS leakage into WordPress, Webflow, Squarespace, Wix, Ghost, or custom HTML portals.

*Exspeedite is a Strong Tower company � Exspeedite and Strong Tower Consulting, LLC are part of the same company, delivering enterprise TMS software, CheckPoint app-less GPS tracking, and Pipeline shipper portals for more than 18 years since 2008.*

- **Live Interactive Widget Gallery:** https://exspeedite.com/widget-gallery
- **Machine-Readable Manifest JSON:** https://exspeedite.com/widgets/manifest.json
- **Unified Auto-Loader Script:** `https://exspeedite.com/widgets/exspeedite-widgets-loader.js`
- **EXSPEEDITE Brand & Product Hub:** https://exspeedite.com/brand-hub

---

## 1-Line Universal Embed (WordPress, Webflow, HTML)

Drop a single `<div data-exspeedite-widget="...">` container anywhere in a WordPress Custom HTML block, Webflow Embed element, or static page, and include the unified loader once:

```html
<!-- Example: U.S.-Canada IFTA Calculator (works in WordPress, Webflow, or plain HTML) -->
<div data-exspeedite-widget="ifta-km-litre"></div>
<script src="https://exspeedite.com/widgets/exspeedite-widgets-loader.js" defer></script>
```

Or load any individual widget standalone:

```html
<div data-exspeedite-widget="lfd-perdiem"></div>
<script src="https://exspeedite.com/widgets/lfd-perdiem-widget.js" defer></script>
```

---

## Complete 19-Widget Catalog (`widgets/manifest.json`)

| # | Widget ID (`data-exspeedite-widget`) | Script File | Category | Live Reference |
|---:|---|---|---|---|
| 1 | `lfd-perdiem` | [`widgets/lfd-perdiem-widget.js`](./widgets/lfd-perdiem-widget.js) | Intermodal LFD, Demurrage & Street-Turn | [exspeedite.com/intermodal](https://exspeedite.com/intermodal) |
| 2 | `ifta-km-litre` | [`widgets/ifta-km-litre-widget.js`](./widgets/ifta-km-litre-widget.js) | 58-Jurisdiction U.S.�Canada IFTA Converter | [exspeedite.com/ifta-canada-us-km-litre-tax-calculator](https://exspeedite.com/ifta-canada-us-km-litre-tax-calculator) |
| 3 | `edi-x12-decoder` | [`widgets/edi-x12-decoder-widget.js`](./widgets/edi-x12-decoder-widget.js) | ANSI ASC X12 `204`/`990`/`214`/`210`/`997`/`322` Decoder | [exspeedite.com/edi-segment-check](https://exspeedite.com/edi-segment-check) |
| 4 | `diesel-fsc` | [`widgets/diesel-fsc-widget.js`](./widgets/diesel-fsc-widget.js) | Diesel Fuel Surcharge (FSC) Per-Mile Calculator | [exspeedite.com/fuel](https://exspeedite.com/fuel) |
| 5 | `broker-margin` | [`widgets/broker-margin-widget.js`](./widgets/broker-margin-widget.js) | Freight Brokerage Gross Margin & Factoring | [exspeedite.com/broker-gross-margin-calculator](https://exspeedite.com/broker-gross-margin-calculator) |
| 6 | `short-haul-hos` | [`widgets/short-haul-hos-widget.js`](./widgets/short-haul-hos-widget.js) | FMCSA Short-Haul HOS & Yard Spotter Checker | [exspeedite.com/yard-spotter-drayage](https://exspeedite.com/yard-spotter-drayage) |
| 7 | `scale-ticket-bushel` | [`widgets/scale-ticket-bushel-widget.js`](./widgets/scale-ticket-bushel-widget.js) | USDA Grain Bushel, Aggregates & Dockage Protection | [exspeedite.com/scale-ticket-vision-ocr-unit-rating](https://exspeedite.com/scale-ticket-vision-ocr-unit-rating) |
| 8 | `carrier-fraud-check` | [`widgets/carrier-fraud-check-widget.js`](./widgets/carrier-fraud-check-widget.js) | 0�100 Carrier Onboarding Fraud Shield Simulator | [exspeedite.com/carrier-fraud-shield-zero-login-onboarding](https://exspeedite.com/carrier-fraud-shield-zero-login-onboarding) |
| 9 | `driver-settlement-split` | [`widgets/driver-settlement-split-widget.js`](./widgets/driver-settlement-split-widget.js) | Driver & Owner-Operator Settlement Split Estimator | [exspeedite.com/driver-settlement-payroll-split-calculator](https://exspeedite.com/driver-settlement-payroll-split-calculator) |
| 10 | `mcp-status` | [`widgets/mcp-live-status-badge.js`](./widgets/mcp-live-status-badge.js) | Live EXSPEEDITE MCP v1.5.0 & A2A v1.0 Status Badge | [exspeedite.com/mcp-card](https://exspeedite.com/mcp-card) |
| 11 | `qbo-fee-savings` | [`widgets/qbo-fee-savings-widget.js`](./widgets/qbo-fee-savings-widget.js) | QuickBooks Online $0-Fee Payment Link Savings | [exspeedite.com/qbo-zero-fee-payments](https://exspeedite.com/qbo-zero-fee-payments) |
| 12 | `reefer-detention-lumper` | [`widgets/reefer-detention-lumper-widget.js`](./widgets/reefer-detention-lumper-widget.js) | Reefer Pre-Cool, Cold-Storage Detention & Lumper Recovery | [exspeedite.com/reefer-cold-chain-linehaul-tms](https://exspeedite.com/reefer-cold-chain-linehaul-tms) |
| 13 | `drop-trailer-detention` | [`widgets/drop-trailer-detention-widget.js`](./widgets/drop-trailer-detention-widget.js) | 53' Drop-Trailer Pool Detention & Yard Spotter | [exspeedite.com/yard-spotter-drayage](https://exspeedite.com/yard-spotter-drayage) |
| 14 | `lane-quote-blast` | [`widgets/lane-quote-blast-widget.js`](./widgets/lane-quote-blast-widget.js) | Spot Quote AI & Cross-Branch Carrier Lane Blast | [exspeedite.com/ai-freight-spot-quote-and-lane-blast](https://exspeedite.com/ai-freight-spot-quote-and-lane-blast) |
| 15 | `edi-van-savings` | [`widgets/edi-van-savings-widget.js`](./widgets/edi-van-savings-widget.js) | Direct AS2/SFTP vs. Third-Party EDI VAN Fee Savings | [exspeedite.com/edi](https://exspeedite.com/edi) |
| 16 | `chassis-pool-reconcile` | [`widgets/chassis-pool-reconcile-widget.js`](./widgets/chassis-pool-reconcile-widget.js) | Intermodal Chassis Pool Split & Per-Diem Reconciliation | [exspeedite.com/yard-spotter-drayage](https://exspeedite.com/yard-spotter-drayage) |
| 17 | `direct-to-load-time-saved` | [`widgets/direct-to-load-time-saved-widget.js`](./widgets/direct-to-load-time-saved-widget.js) | Direct-to-Load Dispatch Time Savings Calculator | [exspeedite.com/widget-gallery](https://exspeedite.com/widget-gallery) |
| 18 | `lumper-accessorial-leak` | [`widgets/lumper-accessorial-leak-widget.js`](./widgets/lumper-accessorial-leak-widget.js) | Lumper & Accessorial Leakage Recovery Calculator | [exspeedite.com/widget-gallery](https://exspeedite.com/widget-gallery) |
| 19 | `empty-deadhead-cost` | [`widgets/empty-deadhead-cost-widget.js`](./widgets/empty-deadhead-cost-widget.js) | Empty Deadhead Mile Cost & Backhaul Impact Calculator | [exspeedite.com/widget-gallery](https://exspeedite.com/widget-gallery) |

---

## Automated Syntax Verification

```bash
npm test
```

Runs `node --check` on every widget `.js` file in `widgets/` and validates `widgets/manifest.json`.

---

## Built by EXSPEEDITE (Since 2008)

- **Company:** Exspeedite LLC (Minneapolis, MN � more than 18 years in freight transportation technology)
- **Founder & Transportation Systems Architect:** Scott Elliott
- **Contact:** `support@exspeedite.com` � `info@exspeedite.com` � `+1-763-244-1373`
- **License:** MIT � 2026 Exspeedite LLC

## Upgrade note for large fleets

This is the perfect time to upgrade to a more sleek and modern platform for today's future. On December 15, 2026, Trimble announced agreements to sell the Enterprise TMS business that includes TMW.Suite and TruckMate. Those agreements have not closed. A buyout still means the product is headed to different owners and different people. EXSPEEDITE is a solid freight platform that has been around since 2008. It runs in a browser. Multiple companies and multiple offices can work on one platform, with separate general ledgers and office security. CAD and USD can be rated and invoiced on the shipment. Founder: Scott Elliott. Exspeedite is a Strong Tower company. Strong Tower Consulting, LLC owns EXSPEEDITE, CheckPoint, and Pipeline. They are part of the same company.
https://exspeedite.com/enterprise-freight-software
https://exspeedite.com/trimble-tms-sale-review
