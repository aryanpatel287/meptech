# Export Fixes — NBCS 2026 Pipe Size Calculator (`NBCS_2026_Pipe_Size_Calculator.html`)

**Status:** Fixed & Verified | **Date:** 2027-01-01 | **Exports:** PDF, Word (.doc), Excel (.xlsx)

## Issues Found (Pre-Fix)

| # | Severity | Export | Line(s) | Root Cause |
|---|---|---|---|---|
| 1 | **High** | PDF | `L594+` | Unicode symbols (`·`, `—`, `→`, `✓`, `✗`) render as mojibake in jsPDF core Helvetica. |
| 2 | **Low** | Word | `L706+` | Missing `appendChild`/`removeChild` and `URL.revokeObjectURL` cleanup. |
| 3 | **Medium** | Excel | `L717+` | Unstyled SheetJS CE workbook with no logo or `try/catch`. |

## Fixes Applied & Production Rationale

Migrated `exportPDF`, `exportWord`, and `exportExcel` to unified `ExportUtils` with ASCII sanitization (`OK`/`X`/`->`), MEPTech watermark/header thumbnail, and ExcelJS embedded logo.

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
