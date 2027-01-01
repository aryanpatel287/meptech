# Export Fixes — STP Design Calculator (`STP_Design_Calculator.html`)

**Status:** Fixed & Verified | **Date:** 2027-01-01 | **Exports:** PDF, Word (.doc), Excel (.xlsx), Print

## Issues Found (Pre-Fix)

| # | Severity | Export | Line(s) | Root Cause |
|---|---|---|---|---|
| 1 | **High** | PDF | `L1936+` | Relied on `window.open('', '_blank')` popup (blocked by popup blockers) instead of generating a real PDF. |
| 2 | **High** | Excel | `L2096+` | Button labelled `Excel` downloaded a `.csv` file with unquoted `projectName` commas. |
| 3 | **Low** | Word | `L2330+` | Missing `URL.revokeObjectURL` and old cyan `#0891b2` styling. |

## Fixes Applied & Production Rationale

Added local offline `assets/vendor/jspdf.umd.min.js`, `jspdf.plugin.autotable.min.js`, and `exceljs.min.js`. Replaced popup PDF & CSV-as-Excel with direct `ExportUtils.exportPDF`, true multi-sheet `ExportUtils.exportExcel` (embedded logo), and `ExportUtils.exportWord`.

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
