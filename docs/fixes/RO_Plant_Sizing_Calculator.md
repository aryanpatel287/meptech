# Export Fixes — RO Plant Sizing Calculator (`RO_Plant_Sizing_Calculator.html`)

**Status:** Fixed & Verified | **Date:** 2027-01-01 | **Exports:** PDF (.pdf), Excel (.xlsx), Word (.doc), Print / Save PDF

## Issues Found (Pre-Fix)

| # | Severity | Export | Line(s) | Root Cause |
|---|---|---|---|---|
| 1 | **High** | PDF / Excel / Word | Page | Tool only had Print/Save PDF and lacked local `exceljs.min.js` / `jspdf.umd.min.js` / `jspdf.plugin.autotable.min.js`. |
| 2 | **Low** | Copy | HTML / JS | Minor typos: leading dot in `<h3>.Dialysis Water` and `Dialysis Ultrapore` in Standards table. |

## Fixes Applied & Production Rationale

Added local offline vendor libraries, `.dl-bar` export toolbar (`PDF`, `Excel`, `Word`, `Print / Save PDF`), `@media print` cleanup, structured `window._roExports` cache across all 11 views (Hospital Overview/Dialysis/CSSD/Lab/Kitchen, Residential, Commercial, Hotel, Dormitory, Comparison, Standards), auto-run fallback in `roGetActiveSpec()`, and unified `ExportUtils` delegation (`downloadROPDF`, `downloadROExcel`, `downloadROWord`). Fixed both minor typos. Kept `.mep-print-watermark` fixed print footer.

- **Logo / Watermark:** Embedded offline via `assets/js/meptech_logo_data.js` (`800x142` PNG, zero CORS on `file:///`).
  - PDF: white-plate header thumbnail + centered 8% opacity `GState` watermark on every page.
  - Word: Base64 header thumbnail + subtle footer thumbnail + CSS print watermark.
  - Excel: native ExcelJS `addImage()` embedded PNG logo at cell `A1` + MEPTech `#29599f`/`#ff7a00` banner & print footer.
  - PNG diagrams: offscreen canvas clone with bottom-right white-backed MEPTech logo badge.
  - Print: `.mep-print-watermark` fixed bottom-right footer in `@media print`.
- **Shared Engine:** All export logic delegates to `assets/js/export_utils.js` (single parameterized function per format, `try/catch`, CDN guards, `1000ms` delayed `URL.revokeObjectURL`).

## Verification

- Inline `<script>` passed Node `vm.Script` syntax check (0 errors).
- `node tests/export_utils.test.js` passed (8/8).
- All local `<link>` and `<script src>` paths verified on disk (case-sensitive for Netlify).

## Known Limitations

- `.docx` exports generated via `html-docx-js` (`altChunk`) render cleanly in Microsoft Word; LibreOffice/Google Docs users can alternatively open `.doc` exports or Print/Save PDF.
