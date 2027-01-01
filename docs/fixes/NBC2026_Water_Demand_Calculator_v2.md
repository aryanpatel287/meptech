# Export Fixes — Water Demand Calculator v2 (`NBC2026_Water_Demand_Calculator_v2.html`)

**Status:** Fixed & Verified | **Date:** 2027-01-01 | **Exports:** PDF (.pdf), Excel (.xlsx), Word (.doc), CSV (Residential + Commercial), Print

## Issues Found (Pre-Fix)

| # | Severity | Export | Line(s) | Root Cause |
|---|---|---|---|---|
| 1 | **High** | PDF / Excel / Word | Page | Only provided CSV and Print; lacked local `exceljs.min.js` / `jspdf.umd.min.js` / `jspdf.plugin.autotable.min.js`. |
| 2 | **Medium** | CSV / Storage | `L880, L954` | Stripped `.` via `replace(/[^0-9]/g, '')`, scraped DOM text for exports (showing `—` for Storage if tab wasn't opened), missing BOM/RFC 4180/OWASP guard. |

## Fixes Applied & Production Rationale

Added local vendor libraries, structured `window._wdMain`/`window._wdComm` state, direct `wdComputeStorage()` calculation, decimal-safe `switchTab('storage')`, `@media print` cleanup, and **PDF, Excel (2 sheets with live formulas), and Word** buttons on both the Calculator and Commercial Demand tabs via `ExportUtils`. Kept both `ExportUtils.exportCSV()` buttons intact.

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
