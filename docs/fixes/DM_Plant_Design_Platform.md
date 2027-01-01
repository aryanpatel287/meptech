# Export Fixes — DM Plant Design Platform (`DM_Plant_Design_Platform.html`)

**Status:** Fixed & Verified | **Date:** 2027-01-01 | **Exports:** PDF, Word (.doc), Excel (.xlsx)

## Issues Found (Pre-Fix)

| # | Severity | Export | Line(s) | Root Cause |
|---|---|---|---|---|
| 1 | **Critical** | PDF & Word | `L729, L744` | Compliance `Bacterial` row had 9 values for an 8-column header, shifting every standard right by 1 column. |
| 2 | **Medium** | Word | `L738` | Old purple `#7c3aed` header color; synchronous `URL.revokeObjectURL`. |
| 3 | **Medium** | PDF/Excel | `L695+` | No `try/catch`, no CDN guards, no logo/watermark. |
| 4 | **Medium** | UI & All Exports | Page + `dmBuildSpec` | Page and exports claimed "AI Design Assistant", "AI-Generated", and "AI Report" despite using deterministic engineering calculations only. |

## Fixes Applied & Production Rationale

Fixed `Bacterial` row alignment to 8 columns. Migrated `downloadPDF`, `downloadWord`, and `downloadExcel` to unified `ExportUtils` with MEPTech palette, header logo plate, 8% PDF watermark, and embedded ExcelJS logo.

Removed the right-hand "Design Assistant" sidebar (tabs, chat, forecast), switched `.platform` to a single-column centered layout (`max-width: 1120px`), moved the deterministic rule checks into Section `10` (`Engineering Checks & Recommendations`), kept all calculation logic intact (`calc`, `analyzeDesign`), and stripped all "AI" / "AI-Generated" wording from page copy, `index.html` card tag, and PDF/Word/Excel reports & filenames (`DM_Plant_Design_Report.pdf/.doc/.xlsx`, sheet `Design Report`).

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
