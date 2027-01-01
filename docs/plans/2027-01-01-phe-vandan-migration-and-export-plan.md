# Migration, Rebrand & Unified Export Fixes Plan (`phe-vandan-main` → `meptech`)

> **Status:** Draft for User Review — **NO files copied, deleted, or modified yet.**
> **Source:** `/home/aryan-patel/Downloads/phe-vandan-main`
> **Target:** `/media/shared/Code/meptech`

## Why Migrate `phe-vandan-main` Into `meptech` (Instead of Deleting `meptech`)

| Area | Current `/media/shared/Code/meptech` | New `/home/aryan-patel/Downloads/phe-vandan-main` | Decision |
|---|---|---|---|
| **Tools count** | 11 (older Water Demand, no Firefighting) | **12** (adds `firefighting_calculator.html` + `NBC2026_Water_Demand_Calculator_v2.html`) | **Take all 12 from `phe-vandan-main`** |
| **Offline JS libraries** | 0 local (all CDN links) | **8 local vendor libs** in `assets/vendor/` (`2.4 MB`, `cdn=0`) | **Keep all 8 local** + add `exceljs.min.js` if approved |
| **CSS architecture** | `assets/css/` + big inline `<style>` in 8 HTMLs | Clean `css/` (`tokens`, `base`, `app`, `components`, `utilities`) + **13** `css/pages/*.css`, **0** `prefers-color-scheme` dark overrides | **Adopt `phe-vandan-main/css/`**, re-skin to MEPTech palette |
| **PWA support** | None | `manifest.webmanifest`, `sw.js`, `favicon.ico`, `assets/icons/` | **Adopt & rebrand** to MEPTech Consultant |
| **Portal `index.html`** | **Already MEPTech** (white/blue/orange/navy, logo-only navbar) | Atomep warm-paper Campsite theme | **Keep our MEPTech `index.html` design**, enable Fire fighting card + point Water Demand to v2 |
| **Brand assets** | `assets/img/meptech-logo.png` (800×142 PNG) | `atomep_enteam_logo.png` | **Keep `meptech-logo.png`**, do **not** copy `atomep_enteam_logo.png` |
| **Decoupled engine + tests** | `assets/js/engines/pipe_sizing_engine.js` + `tests/pipe_sizing_engine.test.js` (10/10) | Logic inline | **Preserve both** & wire cleanly into Pipe Size tool |
| **Export bugs** | Audited (10 bugs found) | **Same bugs + NEW bug:** `firefighting_calculator.html:994` has an injected Atomep navbar inside `exportWord()`! | **Fix all 12 tools** via unified `assets/js/export_utils.js` |

---

## Export Audit Delta (New Findings in `phe-vandan-main`)

- **`firefighting_calculator.html`** *(new tool)*:
  - Has `exportPDF()` (L881), `exportWord()` (L973), `exportExcel()` (L1037), `window.print()`.
  - **CRITICAL BUG (L994-1017):** An Atomep Enteam `<nav>` block was accidentally injected inside `exportWord()`'s HTML template string!
  - Uses local `assets/vendor/jspdf.umd.min.js`, `jspdf.plugin.autotable.min.js`, `xlsx.full.min.js`.
- **`NBC2026_Water_Demand_Calculator_v2.html`** *(upgraded v2)*:
  - Has **two** CSV exports: Residential `exportCSV()` (L954) and Commercial `exportCommCSV()` (L880). Both should delegate to `ExportUtils.exportCSV()`.
- **Confirmed identical bugs carried over from old files:**
  - `NBCS_2026_Drainage_Calculator.html:1459` — `new jsPDF(...)` crash (`ReferenceError`).
  - `AI_DM_Plant_Platform.html:729, 744` — `Bacterial` row has 9 values for an 8-column header.
  - `Water_Softener_Plant_Designer.html:866` — dark full-page PDF background (`setFillColor(15,22,32)`).
  - `Water_Treatment_Plant_Designer.html:1040-1041` — blank 3rd PDF page when `#threeCanvas` absent, bare Word HTML fragment, `cnr_W` typo.
  - `STP_Design_Calculator.html` — popup `window.open` PDF + `.csv` labelled Excel (no vendor libs linked yet).
  - `heat_pump_sizing_tool.html` — `copyReport()` missing `file:///` fallback.
  - `Storm_Sump_Design_Tool.html` — missing UTF-8 BOM & silent returns.
  - `RO_Plant_Sizing_Calculator.html` — print-only.

---

## Step-by-Step Migration & Fix Plan

### Phase 1: Copy Superior Foundation from `phe-vandan-main` → `/media/shared/Code/meptech`
1. Copy `assets/vendor/`, `assets/icons/`, `css/` (all 18 stylesheets), `scripts/`, `manifest.webmanifest`, `sw.js`, `favicon.ico`, and all **12** calculator HTML files into `/media/shared/Code/meptech` (do **not** copy `atomep_enteam_logo.png`, `phe-vandan-main/index.html`, or Atomep-specific `docs/` files).
2. Remove superseded old `assets/css/` (once `css/` is wired) and duplicate old lowercase/v1 HTML copies **after** verifying filename convention (see Decision #1).
3. Keep `assets/img/meptech-logo.png`, `assets/js/engines/pipe_sizing_engine.js`, `tests/pipe_sizing_engine.test.js`, and our clean `index.html`.
4. Generate `assets/js/meptech_logo_data.js` (Base64 PNG `window.MEPTECH_LOGO`) from `assets/img/meptech-logo.png`.

### Phase 2: Full MEPTech Consultant Rebrand (Light Theme Only)
5. Rewrite `css/tokens.css` with **MEPTech Consultant** tokens (`--b: #29599f`, `--o: #ff7a00`, `--d: #12294a`, `--p: #f3f6fa`, borders `#dde4ee`, body `#52627a`, crisp architectural radii, `Inter` + `JetBrains Mono` `tabular-nums`, **light theme only** — 0 `prefers-color-scheme` dark overrides).
6. Rewrite `css/app.css` (`.mep-nav` white sticky bar, **logo-only** `height: 30px`, `.mep-back`, `.mep-print-watermark` for `@media print`).
7. Update `css/base.css`, `css/components.css`, `css/utilities.css`, and all **13** `css/pages/*.css` (replace Atomep warm-paper `#fffdf9`/`#451a03`/`#171717` references with MEPTech tokens).
8. Update `manifest.webmanifest` (`name`: `"MEPTech Consultant — Engineering Tools"`, `short_name`: `"MEPTech"`, `theme_color`: `"#29599f"`, `background_color`: `"#ffffff"`), `sw.js` (cache `meptech-tools-v1`, update asset list incl. `assets/img/meptech-logo.png`, `assets/js/meptech_logo_data.js`, `assets/js/export_utils.js`, remove `atomep_enteam_logo.png`), and regenerate `assets/icons/` from MEPTech logo/badge.
9. Update our MEPTech `index.html` to:
   - Link the new `css/` cascade (`tokens`, `base`, `app`, `components`, `utilities`, `pages/index.css`).
   - **Enable the `Fire fighting design` card** (links to `firefighting_calculator.html` — all 12 tools LIVE!).
   - Point **Water demand** to `NBC2026_Water_Demand_Calculator_v2.html` (or lowercase equivalent per Decision #1).
   - Keep **logo-only navbar** (no `"Consultant"` text next to logo).
10. Rebrand nav bars, titles, comments, and back links on all **12** calculator HTML files (`.aet-*` → `.mep-*`, Atomep atom SVG → `assets/img/meptech-logo.png` logo-only, zero Atomep/Enteam strings).

### Phase 3: Unified Export Module + MEPTech Watermarks + Bug Fixes
11. Write TDD unit tests `tests/export_utils.test.js` (sanitizePdfText, csvCell + OWASP formula-injection guard + negative numbers, toCsvString, safeFilename, safeSheetName, wrapWordHtml).
12. Implement `assets/js/export_utils.js` — **one parameterized function per format**:
    - `ExportUtils.exportPDF(spec)` — header logo thumbnail + **8% centered watermark on every page** via `doc.GState` + ASCII Unicode sanitization + autoTable + optional diagram pages + `try/catch`.
    - `ExportUtils.exportWord(spec)` — `.docx` (`html-docx-js`) or `.doc`, full `<!DOCTYPE html>`, Base64 header logo, subtle footer/print watermark, `.doc` fallback if `htmlDocx` missing.
    - `ExportUtils.exportExcel(spec)` — **ExcelJS** (embedded PNG logo at `A1`, blue/orange headers, auto widths, safe sheet names; SheetJS fallback if needed).
    - `ExportUtils.exportCSV(spec)` — `\uFEFF` UTF-8 BOM, RFC 4180, OWASP guard, CRLF, MEPTech header/footer metadata.
    - `ExportUtils.exportJSON(spec)` — MEPTech `brand` & `logo` metadata.
    - `ExportUtils.exportPNG(spec)` — offscreen canvas clone with bottom-right MEPTech logo badge (optional center watermark).
    - `ExportUtils.copyReport(spec)` — Clipboard API + `file:///` `execCommand('copy')` fallback + MEPTech banner.
13. Migrate all **12** calculator HTML files to delegate to `ExportUtils` (fixing every bug including `firefighting_calculator.html:994` injected navbar, `NBCS_2026_Drainage_Calculator.html` `new jsPDF` crash, `AI_DM_Plant_Platform.html` 9-vs-8 row bug, `Water_Softener_Plant_Designer.html` dark PDF page, `Water_Treatment_Plant_Designer.html` blank 3rd page + Word wrapper + `cnr_W` typo, `STP_Design_Calculator.html` local vendor `jsPDF` + `autoTable` + `ExcelJS` upgrade, `pump-head-calculator.html` zero-flow `NaN`, `Water_Demand_v2` both CSVs, `Storm_Sump` BOM/alerts, `heat_pump` clipboard fallback, `RO` print watermark).

### Phase 4: Per-Tool Fix Docs (`docs/fixes/`) & Verification
14. Create `docs/fixes/README.md` + **12** per-tool fix documents (one per calculator).
15. Update `docs/DESIGN.md`, `docs/REPO_CONTEXT.md`, `docs/CURRENT_SPRINT.md`, `docs/ai/*.md`.
16. Run automated verification:
    - `node tests/pipe_sizing_engine.test.js` → 10/10 passed.
    - `node tests/export_utils.test.js` → 100% passed.
    - 0 `atomep`/`enteam`/`aet-` hits in active files.
    - 0 broken `href`/`src` links across all 13 HTML files (`index.html` + 12 tools).
    - 0 bare `new jsPDF(`, 0 sync `revokeObjectURL`, 0 unguarded `clipboard.writeText`, 0 `prefers-color-scheme` dark overrides.
    - Verify `sw.js` `OFFLINE_URLS` matches every real file on disk 1:1.

---

## Decisions to Confirm Before Starting

1. **Tool Filename Casing:**
   - **Option A (Recommended — clean & matches `phe-vandan-main` + `sw.js`):** Keep `phe-vandan-main`'s exact filenames (e.g., `firefighting_calculator.html`, `NBC2026_Water_Demand_Calculator_v2.html`, `NBCS_2026_Drainage_Calculator.html`, etc.) and remove old duplicate lowercase copies.
   - **Option B:** Rename all 12 tools to strictly lowercase (updating every `css/pages/*.css`, `index.html`, and `sw.js` reference to match).
2. **ExcelJS Offline Vendor File:**
   - Approve keeping `assets/vendor/` local (and adding `exceljs.min.js` locally into `assets/vendor/` if network allows, otherwise loading `exceljs@4.4.0` from CDN with `assets/vendor/xlsx.full.min.js` as offline fallback)?
3. **Existing `meptech` cleanup:** Confirm deleting the superseded old lowercase HTML duplicates and old `assets/css/` once migrated (keeping `assets/img/meptech-logo.png`, `assets/js/engines/pipe_sizing_engine.js`, `tests/pipe_sizing_engine.test.js`, and `docs/plans/`).
4. **Execution Mode:** **Subagent-Driven** or **Inline Execution**?
