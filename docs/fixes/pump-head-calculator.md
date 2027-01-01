# Export Fixes — Pump Head Calculator (`pump-head-calculator.html`)

**Status:** Fixed & Verified | **Date:** 2027-01-01 | **Exports:** PDF, Word (.doc), Excel (.xlsx), Print

## Issues Found (Pre-Fix)

| # | Severity | Export | Line(s) | Root Cause |
|---|---|---|---|---|
| 1 | **Medium** | PDF | `L1194+` | Unsafe `const { jsPDF } = window.jspdf` destructure throws if library absent; old RGB colors `[3,105,161]` / `[13,148,136]` / `[217,119,6]`. |
| 2 | **Medium** | Excel | `L1560+` | Division by `d.flow.designFlow` causes `NaN`/`Infinity` when flow is `0`; no embedded logo. |
| 3 | **Low** | Word | `L1440+` | Synchronous `URL.revokeObjectURL` immediately after click. |

## Fixes Applied & Production Rationale

Migrated `exportPDF`, `exportWord`, and `exportExcel` to unified `ExportUtils` with MEPTech watermark/logo, safe `designFlow > 0` curve guard, and ExcelJS workbook styling.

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
