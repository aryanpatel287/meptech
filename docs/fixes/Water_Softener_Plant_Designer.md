# Export Fixes — Water Softener Plant Designer (`Water_Softener_Plant_Designer.html`)

**Status:** Fixed & Verified | **Date:** 2027-01-01 | **Exports:** PDF, Word (.doc), Excel (.xlsx)

## Issues Found (Pre-Fix)

| # | Severity | Export | Line(s) | Root Cause |
|---|---|---|---|---|
| 1 | **High** | PDF | `L866` | Drew dark full-page navy rectangle (`setFillColor(15,22,32)`) wasting printer ink and conflicting with light theme. |
| 2 | **High** | PDF | `L866+` | Unicode symbols (`³`, `₃`, `≤`, `×`, `—`) garbled in jsPDF Helvetica. |
| 3 | **Medium** | Word | `L920+` | Old teal `#e6f3f5`/`#1a6e7a` colors and missing `URL.revokeObjectURL`. |

## Fixes Applied & Production Rationale

Migrated `exportDoc(fmt)` to `ExportUtils.exportPDF` (crisp white page + blue header banner + 8% watermark), `ExportUtils.exportExcel` (ExcelJS embedded logo), and `ExportUtils.exportWord` (full HTML5 + logo + MEPTech palette).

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
