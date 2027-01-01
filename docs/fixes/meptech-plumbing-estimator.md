# Integration & Export Fixes — Plumbing & Drainage Estimator (`meptech-plumbing-estimator.html`)

**Status:** Integrated & Verified | **Date:** 2027-01-01 | **Exports:** Excel (.xlsx), PDF (.pdf), Word (.doc)

## Issues Found (Pre-Integration)

| # | Severity | Area | Root Cause |
|---|---|---|---|
| 1 | **High** | Offline / Exports | Loaded `xlsx.full.min.js`, `jspdf`, and `jspdf-autotable` from `cdnjs.cloudflare.com` — failed offline and on `file:///`. |
| 2 | **Medium** | Theme / Brand | Used standalone teal/brass palette with `@media (prefers-color-scheme: dark)` and lacked `.mep-nav`, `.mep-back`, PWA tags, and `.mep-print-watermark`. |
| 3 | **Medium** | Word | Missing `<!DOCTYPE>`, incomplete HTML escaping (missed `>`/`"`), synchronous `createObjectURL` without `URL.revokeObjectURL`, no MEPTech branding/watermark. |
| 4 | **Medium** | PDF | Raw `new jspdf.jsPDF` call, hardcoded `margin:{left:170}` on summary table, no logo/watermark/footer/page numbers, no `try/catch`. |
| 5 | **Medium** | Excel | Used SheetJS CE (no embedded logo or styling); needed backward-compatible ExcelJS cell-object support to preserve live formulas. |
| 6 | **Low** | Inputs / Search | `#e`/`#c`/`#g` lacked `min="0" step="any"`, `input` parsing lacked `Number.isFinite`, and `filter()` omitted NBO code (`i.n`). |

## Fixes Applied & Production Rationale

- **Design System:** Extracted light-theme-only styles to `css/pages/meptech-plumbing-estimator.css` on MEPTech tokens (`#29599f`, `#ff7a00`, `#12294a`, `#f3f6fa`, `#dde4ee`, `#52627a`); added logo-only `.mep-nav`, `.mep-back`, live KPI strip, PWA metadata, and `.mep-print-watermark`.
- **Unified Export Engine:** Extended `ExportUtils.exportExcel()` backward-compatibly for rich cell objects (`{ formula, result, numFmt, align, bold, fillArgb, fontColorArgb, wrapText }`). Migrated:
  - `downloadExcel()` → `ExportUtils.exportExcel()` (embedded MEPTech PNG logo + styled headers + live Excel formulas in cols `H`/`I` & compounding Summary block).
  - `downloadPDF()` → `ExportUtils.exportPDF()` (landscape A4, tuned 9-column BOQ widths, summary table, formula note, disclaimer, header logo + 8% watermark).
  - `downloadWord()` → `ExportUtils.exportWord()` (`format: 'doc'`, landscape `@page`, inline base64 logo + watermark, safe escaping, delayed `URL.revokeObjectURL`).
- **Calculation Preservation:** Retained all 135 AMC Ahmedabad SOR 2023–24 items (90 Ch. 23, 45 Ch. 24; 51 `Rmt`, 84 `Each`) byte-for-byte and preserved `r2`, `qty`, `amt`, and compounding Escalation → Contingency → GST → Total formulas. Added `min="0" step="any"`, `Number.isFinite` guards, and NBO search.

## Verification

- `node tests/plumbing_estimator.test.js` — passed.
- `node tests/export_utils.test.js` — passed (8/8).
- Inline `<script>` syntax check (`vm.Script`) and `sw.js` case-sensitive asset verification — passed.
