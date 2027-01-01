# Export Fixes — Heat Pump Sizing Tool (`heat_pump_sizing_tool.html`)

**Status:** Fixed & Verified | **Date:** 2027-01-01 | **Exports:** PDF (.pdf), Excel (.xlsx), Word (.doc), Chart PNG (.png), Clipboard Report, Print

## Issues Found (Pre-Fix)

| # | Severity | Export | Line(s) | Root Cause |
|---|---|---|---|---|
| 1 | **High** | Clipboard | `L617` | `navigator.clipboard.writeText()` fails silently on `file:///` and non-HTTPS HTTP origins with no fallback or error handler. |
| 2 | **High** | PDF / Excel / Word / PNG | Page | Tool had no downloadable PDF, Excel, Word, or Chart PNG exports and did not load local `exceljs.min.js` / `jspdf.umd.min.js` / `jspdf.plugin.autotable.min.js`. |
| 3 | **Medium** | Chart / PNG / PDF | `renderChart()` | Leftover dark-theme Chart.js colors (`#93a4c4`, `#2a3a57`) and transparent canvas background. |
| 4 | **Medium** | Math / Display | `calculate()`, `render()` | Missing zero-division guards (`occ_density`, `dhw_rec_h`, `COP_heat`, `COP_cool`, `Q_cool_total`) and `UA`-gated cooling `Internal gains` row. |
| 5 | **Low** | Print | CSS | Missing `@media print` rules hiding nav/tabs/export buttons. |

## Fixes Applied & Production Rationale

Migrated `copyReport()` to `ExportUtils.copyReport()` (adds MEPTech header banner, secure-context Clipboard API, hidden `<textarea>` + `execCommand('copy')` fallback for `file:///`, explicit user feedback). Added full offline export suite (`PDF`, `Excel` 3-sheet workbook with live formulas, `Word`, `Chart PNG`, `Print`) routed through `ExportUtils`, updated Chart.js to MEPTech light palette (`#ff7a00` Heating, `#29599f` Cooling) with solid `#ffffff` canvas fill plugin, hardened zero-division edge cases, fixed cooling `Internal gains` display row, and added `@media print` rules.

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
