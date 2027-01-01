# Export Fixes — Water Demand Calculator v2 (`NBC2026_Water_Demand_Calculator_v2.html`)

**Status:** Fixed & Verified | **Date:** 2027-01-01 | **Exports:** CSV (Residential + Commercial), Print

## Issues Found (Pre-Fix)

| # | Severity | Export | Line(s) | Root Cause |
|---|---|---|---|---|
| 1 | **Medium** | CSV | `L880, L954` | Stripped `.` via `replace(/[^0-9]/g, '')`, missing `\uFEFF` UTF-8 BOM, no RFC 4180 quoting or OWASP formula-injection guard, synchronous `URL.revokeObjectURL`. |

## Fixes Applied & Production Rationale

Routed both `exportCSV()` and `exportCommCSV()` through `ExportUtils.exportCSV()` (preserves decimals, adds UTF-8 BOM, RFC 4180 quoting, OWASP formula guard, MEPTech header/footer metadata, 1000ms delayed `revokeObjectURL`).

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
