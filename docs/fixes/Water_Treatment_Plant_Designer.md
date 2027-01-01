# Export Fixes — Water Treatment Plant Designer (`Water_Treatment_Plant_Designer.html`)

**Status:** Fixed & Verified | **Date:** 2027-01-01 | **Exports:** PDF, Word (.docx), Excel (.xlsx), PNG (PFD/P&ID/3D)

## Issues Found (Pre-Fix)

| # | Severity | Export | Line(s) | Root Cause |
|---|---|---|---|---|
| 1 | **High** | PDF | `L1036-1041` | Added a blank 3rd page with only a title when `#threeCanvas` was not yet rendered. |
| 2 | **High** | Word | `L1166+` | Passed bare `<h1>...` fragment instead of full `<!DOCTYPE html>...<body>...` to `htmlDocx.asBlob()`; old `#0d4a6e`/`#1976D2` colors. |
| 3 | **High** | PDF | `L934+` | Unicode symbols (`³`, `¹`, `⁻`, `×`, `—`, `₹`) garbled in jsPDF Helvetica. |
| 4 | **Low** | Excel | `L453, L1171` | Variable typo `cnr_W` instead of `cwr_W`. |

## Fixes Applied & Production Rationale

Renamed `cnr_W` -> `cwr_W`. Migrated PDF/Excel/Word to `ExportUtils` (skips missing `#threeCanvas` page, full HTML5 Word wrapper, ASCII sanitization, ExcelJS embedded logo). Migrated PFD/P&ID/3D PNG exports to `ExportUtils.exportPNG()` (offscreen clone + bottom-right MEPTech logo badge).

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
