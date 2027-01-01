# Export Fixes — Fire Fighting Design Calculator (`firefighting_calculator.html`)

**Status:** Fixed & Verified | **Date:** 2027-01-01 | **Exports:** PDF, Word (.doc), Excel (.xlsx), Print

## Issues Found (Pre-Fix)

| # | Severity | Export | Line(s) | Root Cause |
|---|---|---|---|---|
| 1 | **Critical** | Word | `L994-1017` | Injected Atomep Enteam `<nav>` + `<style>` block accidentally embedded inside `exportWord()` template string. |
| 2 | **Medium** | PDF | `L881-965` | Used non-MEPTech dark header (`[10,27,44]`), unguarded `window.jspdf`, Unicode symbols (`m³`, `m²`, `—`), no watermark. |
| 3 | **Medium** | Excel | `L1037+` | Used SheetJS CE (no embedded logo, unstyled cells) and lacked `try/catch`. |

## Fixes Applied & Production Rationale

Removed stray injected navbar from `exportWord()`. Routed `exportPDF`, `exportWord`, and `exportExcel` through unified `ExportUtils` with MEPTech header logo plate, 8% centered PDF watermark, embedded ExcelJS logo, and ASCII sanitization.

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
