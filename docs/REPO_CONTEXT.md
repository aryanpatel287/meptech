# Repo Context — MEPTech Consultant Engineering Tools Portal

## Overview

**MEPTech Consultant** offline-capable, browser-based engineering suite with **12** standalone HTML calculators covering fire fighting, plumbing & drainage, water & wastewater treatment, and HVAC/heating systems — designed for **Netlify** static hosting AND direct `file:///` offline execution.

## Stack & Architecture

- **CSS Design System (`css/`):** Light theme only (0 `prefers-color-scheme` dark overrides). Core palette: Royal Blue `#29599f` (`--b`), Accent Orange `#ff7a00` (`--o`), Deep Navy `#12294a` (`--d`), Ice Band `#f3f6fa` (`--p`), Hairline `#dde4ee`, Body `#52627a`. Files: `tokens.css`, `base.css`, `app.css`, `components.css`, `utilities.css`, and 13 `css/pages/*.css`.
- **Brand Assets:** `assets/img/meptech-logo.png` (800×142 PNG, displayed logo-only in navbar) and generated `assets/js/meptech_logo_data.js` (`window.MEPTECH_LOGO` Base64 module for offline export watermarking).
- **Local Offline Vendor Libs (`assets/vendor/`):** `exceljs.min.js` (4.4.0, MIT — replaces SheetJS CE for embedded logo `.xlsx`), `jspdf.umd.min.js`, `jspdf.plugin.autotable.min.js`, `html-docx.js`, `FileSaver.min.js`, `chart.umd.min.js`, `three.min.js`, `html2canvas.min.js`.
- **Unified Export Module (`assets/js/export_utils.js`):** Single parameterized function per format (`exportPDF`, `exportWord`, `exportExcel`, `exportCSV`, `exportJSON`, `exportPNG`, `copyReport`) with MEPTech logo watermarks/thumbnails, ASCII PDF sanitization, OWASP CSV formula-injection guard, RFC 4180 quoting, UTF-8 BOM, delayed `URL.revokeObjectURL`, and `file:///` clipboard fallback.
- **PWA Support:** `manifest.webmanifest`, `sw.js` (`meptech-tools-v1.6`), `favicon.ico`, `assets/icons/`.
- **Unit Tests (`tests/`):** `pipe_sizing_engine.test.js` (10/10) and `export_utils.test.js` (8/8).

## Active File Inventory (14 HTML Entry Points — Case-Sensitive for Netlify)

1. `index.html` — MEPTech Consultant portal hub
2. `firefighting_calculator.html` — Fire fighting design (NBC Part IV)
3. `NBC2026_Water_Demand_Calculator_v2.html` — Residential & commercial water demand
4. `NBCS_2026_Pipe_Size_Calculator.html` — Water supply pipe sizing
5. `NBCS_2026_Drainage_Calculator.html` — Internal/external drainage DFU sizing
6. `Storm_Sump_Design_Tool.html` — Basement storm sump (Rational Method)
7. `pump-head-calculator.html` — Pump head, TDH, NPSH & curves
8. `meptech-plumbing-estimator.html` — Plumbing & drainage BOQ estimator (AMC SOR 2023-24, Ch. 23 & 24)
9. `Water_Treatment_Plant_Designer.html` — WTP sizing + PFD/P&ID/3D
10. `Water_Softener_Plant_Designer.html` — Softener sizing + 3D
11. `RO_Plant_Sizing_Calculator.html` — RO plant sizing
12. `DM_Plant_Design_Platform.html` — DM plant design platform (deterministic sizing & checks)
13. `STP_Design_Calculator.html` — STP design (MBBR/SBR/MBR)
14. `heat_pump_sizing_tool.html` — Heat pump sizing

## Per-Tool Export Documentation
See [docs/fixes/README.md](fixes/README.md) for all 13 tool fix reports.
