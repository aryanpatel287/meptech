# Current Sprint: `phe-vandan-main` Migration, MEPTech Rebrand & Unified Exports

## Status: COMPLETE & VERIFIED (2027-01-01)

- [x] Migrated superior `phe-vandan-main` foundation (all 12 tools incl. `firefighting_calculator.html` and `NBC2026_Water_Demand_Calculator_v2.html`, `assets/vendor/`, `css/` + 13 `css/pages/*.css`, PWA `manifest.webmanifest` / `sw.js` / `assets/icons/`).
- [x] Replaced `xlsx.full.min.js` with local MIT **`assets/vendor/exceljs.min.js` (v4.4.0)** for native embedded MEPTech PNG logos and styled `.xlsx` workbooks on Netlify & offline.
- [x] Removed superseded old lowercase HTML duplicates and old `assets/css/`.
- [x] Re-skinned entire `css/` cascade to **MEPTech Consultant** light-theme-only palette (`#29599f`, `#ff7a00`, `#12294a`, `#f3f6fa`, `#dde4ee`, `#52627a`), logo-only navbar, zero `prefers-color-scheme` dark overrides.
- [x] Built `assets/js/meptech_logo_data.js` (90 KB) + unified `assets/js/export_utils.js` (one parameterized function per format + MEPTech watermarks/thumbnails) + TDD tests `tests/export_utils.test.js` (8/8 pass).
- [x] Rebranded & wired all 12 calculators to `ExportUtils`, fixing every audited export bug (incl. `firefighting_calculator.html` injected navbar, `NBCS_2026_Drainage_Calculator.html` `new jsPDF` crash, `AI_DM_Plant_Platform.html` 9-vs-8 row mismatch, `Water_Softener_Plant_Designer.html` dark PDF page, `Water_Treatment_Plant_Designer.html` blank 3rd page + Word wrapper + `cnr_W` typo, `STP_Design_Calculator.html` popup PDF & CSV-as-Excel upgrade, `pump-head-calculator.html` zero-flow `NaN`, `heat_pump_sizing_tool.html` clipboard fallback, `RO` print watermark).
- [x] Documented all 12 tools in `docs/fixes/<tool>.md` + `docs/fixes/README.md`.
- [x] Renamed `AI_DM_Plant_Platform.*` → `DM_Plant_Design_Platform.*` (HTML, page CSS, fix report), removed the fake AI Design Assistant sidebar and all AI wording across UI & exports.
- [x] Replaced old Atomep `assets/icons/icon-192.png`, `assets/icons/icon-512.png`, and `favicon.ico` with MEPTech-branded icons generated from `assets/img/meptech-logo.png`, replaced remaining `Atomep Enteam` mentions in `scripts/*.js` with `MEPTech Consultants`.
- [x] Integrated `meptech-plumbing-estimator.html` (AMC SOR 2023-24, Ch. 23 & 24, 135 items) with `css/pages/meptech-plumbing-estimator.css`, extended `ExportUtils.exportExcel()` for live Excel formulas, wired into `index.html` (now 13 tools), added `tests/plumbing_estimator.test.js`, documented in `docs/fixes/meptech-plumbing-estimator.md`.
- [x] Added full `ExportUtils` export suite (`PDF`, 3-sheet live-formula `Excel`, `Word`, `Chart PNG`, `Print`) to `heat_pump_sizing_tool.html`, fixed dark Chart.js colors & white canvas fill, added zero-division guards & `@media print`, added `tests/heat_pump_sizing_tool.test.js`.
- [x] Added unified `PDF`, `Excel (.xlsx)` (with live formulas), and `Word (.doc)` exports to `RO_Plant_Sizing_Calculator.html`, `NBC2026_Water_Demand_Calculator_v2.html`, and `Storm_Sump_Design_Tool.html` (plus cleaned 2 leftover `AI-powered` strings in Storm Sump) — **13/13 calculators** now have full PDF/Excel/Word coverage! Added `tests/remaining_exports.test.js` and bumped `sw.js` to `meptech-tools-v1.6`.
- [x] Verified 100% 1:1 asset match on disk.

## Next Backlog
- Deploy to Netlify and run live browser smoke test of downloaded `.pdf`, `.xlsx`, `.doc`/`.docx`, `.csv`, `.json`, `.png` files.
- Wire `assets/js/engines/pipe_sizing_engine.js` into `NBCS_2026_Pipe_Size_Calculator.html` (if desired) and decouple remaining math engines.
