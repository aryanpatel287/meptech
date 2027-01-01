# Export Fixes — Storm Water Sump Design Tool (`Storm_Sump_Design_Tool.html`)

**Status:** Fixed & Verified | **Date:** 2027-01-01 | **Exports:** CSV, JSON, Print

## Issues Found (Pre-Fix)

| # | Severity | Export | Line(s) | Root Cause |
|---|---|---|---|---|
| 1 | **Medium** | CSV | `L672+` | Missing `\uFEFF` UTF-8 BOM (garbles `m²`/`m³` in Excel), naive quoting, no OWASP formula guard, silent return when `!_designData`. |
| 2 | **Low** | JSON | `L750+` | Silent return when `!_designData`, no MEPTech brand metadata, synchronous `URL.revokeObjectURL`. |

## Fixes Applied & Production Rationale

Migrated `downloadCSV()` and `downloadJSON()` to `ExportUtils.exportCSV()` and `ExportUtils.exportJSON()`, adding user alerts when uncalculated, BOM, RFC 4180 + OWASP guard, and MEPTech brand metadata.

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
