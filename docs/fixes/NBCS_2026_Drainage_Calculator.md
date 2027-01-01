# Export Fixes — NBCS 2026 Drainage System Calculator (`NBCS_2026_Drainage_Calculator.html`)

**Status:** Fixed & Verified | **Date:** 2027-01-01 | **Exports:** PDF, Word (.docx), Excel (.xlsx), Print

## Issues Found (Pre-Fix)

| # | Severity | Export | Line(s) | Root Cause |
|---|---|---|---|---|
| 1 | **Critical** | PDF | `L1459` | `new jsPDF(...)` crashed with `ReferenceError` because jsPDF UMD v2.5.1 exposes `window.jspdf.jsPDF`. |
| 2 | **Medium** | PDF | `L1459+` | Old blue/green/orange header colors, em-dash Unicode in Helvetica, no MEPTech logo/watermark. |
| 3 | **Medium** | Word | `L1720+` | Incomplete styling, synchronous `URL.revokeObjectURL`, no fallback if `htmlDocx` missing. |
| 4 | **Low** | Print | `L1868+` | `exportPrint()` forced `#panel-project` active instead of restoring the previously active tab. |

## Fixes Applied & Production Rationale

Replaced all 3 export functions with `ExportUtils.exportPDF`, `ExportUtils.exportWord({ format: 'docx' })` (with `.doc` fallback), and `ExportUtils.exportExcel` (ExcelJS embedded logo). Fixed `exportPrint()` to restore the user's active tab ID.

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
