# Plumbing & Drainage Estimator Integration Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Integrate `meptech-plumbing-estimator.html` (AMC Ahmedabad Building SOR 2023–24, Chapters 23 & 24, 135 items) into the MEPTech Consultant Engineering Tools Portal with the shared light-theme design system, unified offline `ExportUtils` exports (preserving live Excel formulas), verified calculation logic, `index.html` portal wiring, `sw.js` precaching, and fix report documentation.

**Architecture:** Extract the estimator's styling into `css/pages/meptech-plumbing-estimator.css` built on `css/tokens.css` / `base.css` / `app.css` / `components.css` / `utilities.css`, add the logo-only `.mep-nav`, `.mep-back`, PWA tags, and `.mep-print-watermark`, replace all 3 CDN `<script>` tags with local `assets/vendor/` + `assets/js/export_utils.js`, add backward-compatible ExcelJS cell-object / `afterRows` hook support to `ExportUtils.exportExcel()` so live `.xlsx` formulas are preserved, and keep the filename `meptech-plumbing-estimator.html` (case-matched everywhere).

**Tech Stack:** Static HTML5, MEPTech CSS Design System (light theme only), Vanilla JS, local `assets/vendor/` (`exceljs.min.js`, `jspdf.umd.min.js`, `jspdf.plugin.autotable.min.js`), `assets/js/meptech_logo_data.js`, `assets/js/export_utils.js`, Node.js tests.

## Global Constraints
- **Case-sensitive paths** for Netlify Linux hosting (`meptech-plumbing-estimator.html`, `css/pages/meptech-plumbing-estimator.css`).
- **Light theme only** — zero `@media (prefers-color-scheme: dark)` overrides.
- **Logo-only navbar** — `.mep-nav` with `assets/img/meptech-logo.png` (no `"Consultant"` wordmark next to it) + `.mep-back` to `index.html#tools`.
- **Unified export module** — route PDF, Word, and Excel exclusively through `assets/js/export_utils.js` (one parameterized function per format, no duplicated boilerplate, zero external CDN dependencies).
- **Offline `file:///` safe** — zero runtime `fetch()` for local assets, SW registration guarded with `location.protocol !== 'file:'`.
- **Preserve calculation logic** — exact SOR dataset `D` (135 items: 90 Ch.23, 45 Ch.24; 51 `Rmt`, 84 `Each`; 0 duplicates; 0 invalid rates) and exact formulas (`r2`, `qty`, `amt`, compounding Escalation → Contingency → GST → Total).

---

## Audit Summary (Pre-Integration Findings)

| # | Area | Finding in `meptech-plumbing-estimator.html` | Fix |
|---|---|---|---|
| 1 | **Theme & Design System** | Uses standalone teal/brass palette (`#0f5c6e` / `#b98522`) + `@media(prefers-color-scheme:dark)`; missing `css/*`, `.mep-nav`, `.mep-back`, `.mep-print-watermark` | Replace with MEPTech light-theme CSS cascade + `css/pages/meptech-plumbing-estimator.css` |
| 2 | **Offline / CDN Scripts** | Loads SheetJS `xlsx.full.min.js`, `jspdf`, and `jspdf-autotable` from `cdnjs.cloudflare.com` (fails offline & on `file:///`) | Replace with local `assets/vendor/exceljs.min.js`, `jspdf.umd.min.js`, `jspdf.plugin.autotable.min.js`, `meptech_logo_data.js`, `export_utils.js` |
| 3 | **Excel Export (`xl()`)** | Uses SheetJS CE (no embedded MEPTech PNG logo, no styling, no `try/catch`); relies on live Excel formulas in cols `H`/`I` + summary block | Route through `ExportUtils.exportExcel()` with backward-compatible cell-object support (`formula`, `result`, `numFmt`, `alignment`, `font`) + optional `afterRows` hook so live Excel formulas AND MEPTech logo/banner are both preserved |
| 4 | **PDF Export (`pdf()`)** | Raw `new jspdf.jsPDF` call; no MEPTech header logo, no 8% watermark, no `sanitizePdfText`, no footer/page numbers, no `try/catch`, hardcoded `margin:{left:170}` on summary table | Route through `ExportUtils.exportPDF()` (landscape A4, tuned column widths for 9-column BOQ + separate Summary table + formula note/disclaimer) |
| 5 | **Word Export (`word()`)** | Hand-rolled `<html>` missing `<!DOCTYPE>`, incomplete escaping (misses `>`/`"`), sync `createObjectURL` without `revokeObjectURL`, no MEPTech logo/styling/watermark | Route through `ExportUtils.exportWord()` (`format: 'doc'`, landscape `@page` via `extraCss`) |
| 6 | **Calculation Logic & Edge Cases** | `D` verified clean (135 items, 0 dupes, 0 bad rates). `r2`/`qty`/`amt`/compounding verified accurate. Minor hardening: `#e`/`#c`/`#g` lack `min="0" step="any"`, `input` handler lacks `Number.isFinite` guard, `filter()` omits NBO (`i.n`) | Preserve exact math; add `min="0" step="any"`, `Number.isFinite` guard, and include `i.n` in search text |
| 7 | **Portal & PWA Wiring** | Not listed in `index.html` (count still says `12 engineering calculation tools`) or `sw.js` `OFFLINE_URLS`; missing manifest/theme-color/favicon/SW registration | Add card under **Plumbing and drainage**, update `12` → `13` in `index.html`, add HTML + CSS to `sw.js` (`meptech-tools-v1.3`) |

---

## File Map

- **Modify:** `assets/js/export_utils.js` — add backward-compatible support for rich ExcelJS cell objects (`{ formula, result, numFmt, align, bold, color, fill }`) and optional `sheetSpec.afterRows(ws, ctx)` hook in `exportExcel()`.
- **Create:** `css/pages/meptech-plumbing-estimator.css` — MEPTech light-theme page styles (controls bar, sticky BOQ table, KPI summary strip, `@media print`).
- **Modify:** `meptech-plumbing-estimator.html` — full MEPTech chrome, PWA tags, local vendor scripts, extracted page CSS, `ExportUtils`-routed PDF/Word/Excel exports, minor input guards, preserved `D` dataset & formulas.
- **Modify:** `index.html` — update count (`12` → `13`) in meta description + tools section heading; add **Plumbing estimator** card under **Plumbing and drainage**.
- **Modify:** `sw.js` — bump `CACHE_NAME` to `'meptech-tools-v1.3'`; add `./meptech-plumbing-estimator.html` and `./css/pages/meptech-plumbing-estimator.css` to `OFFLINE_URLS` (alphabetically).
- **Create:** `tests/plumbing_estimator.test.js` — Node unit/smoke tests verifying dataset integrity, `r2`/`qty`/`amt`/compounding math (including blank `Rmt` = 1, `Each` ignores length, `0` stays `0`, negative guard), filter logic, and PDF/Word/Excel export specs (including live Excel formulas).
- **Create:** `docs/fixes/meptech-plumbing-estimator.md` — per-tool integration & export report matching existing `docs/fixes/` template.
- **Modify:** `docs/fixes/README.md`, `docs/REPO_CONTEXT.md`, `docs/CURRENT_SPRINT.md`, `docs/ai/system_architecture.md` — update tool count (`12` → `13`), add estimator entry, sync `sw.js` version (`meptech-tools-v1.3`).

---

## Tasks

### Task 1: Add Backward-Compatible Formula & Format Support to `ExportUtils.exportExcel()`

**Files:**
- Modify: `assets/js/export_utils.js` (inside `exportExcel`, lines ~620–652)
- Test: `tests/export_utils.test.js` (verify existing 8/8 still pass)

**Interfaces:**
- Produces: In `sheetSpec.rows`, any cell value may be a plain object `{ formula, result, numFmt, align, bold }` (or `{ value, numFmt, align, bold }`) — `exportExcel` writes it to ExcelJS cleanly while keeping plain strings/numbers unchanged. Also supports optional `sheetSpec.headerRows` (existing), `sheetSpec.sectionRows` (optional explicit array), and `sheetSpec.colNumFmts` (optional per-column format string array).

- [ ] **Step 1:** Update `exportExcel()` cell-writing block so cell objects with `formula` set `cell.value = { formula: val.formula, result: val.result }`, apply `numFmt`, `alignment`, `bold`, and `fill` cleanly, and support `sheetSpec.skipDefaultStripe` / `sheetSpec.headerRows` cleanly so summary rows aren't mis-styled as data rows.
- [ ] **Step 2:** Run `node tests/export_utils.test.js` and verify **8/8 pass**.

---

### Task 2: Create MEPTech Page Stylesheet (`css/pages/meptech-plumbing-estimator.css`)

**Files:**
- Create: `css/pages/meptech-plumbing-estimator.css`

- [ ] **Step 1:** Build clean light-theme-only stylesheet using MEPTech design tokens (`--b: #29599f`, `--o: #ff7a00`, `--d: #12294a`, `--p: #f3f6fa`, `--hairline: #dde4ee`, `--body: #52627a`, `--font-sans`, `--font-mono`):
  - Masthead banner matching existing calculators (royal-blue eyebrow dot, orange left accent bar on section headings, crisp `4px` radius controls).
  - Compact live KPI strip showing Selected Items count, Subtotal, Total (with GST), and Chapter filter status.
  - Controls toolbar (`Project name`, `Chapter`, `Search`, `Selected only` toggle) + Export action bar (`Excel (.xlsx)`, `PDF (.pdf)`, `Word (.doc)`).
  - Formula reference note card (`#f3f6fa` background, `3px solid #29599f` left rule).
  - Sticky-header scrollable BOQ table (`max-height: 65vh`, `#29599f` header with white text, subtle zebra striping, `tabular-nums` right-aligned rates/qty/amounts, clear focus rings).
  - Summary table card (`Escalation %`, `Contingency %`, `GST %`, highlighted `Total` row in `#12294a` / `#ff7a00`).
  - `@media print` rules hiding nav/controls/export buttons and showing `.mep-print-watermark`.
  - Zero `@media (prefers-color-scheme: dark)` rules.

---

### Task 3: Migrate `meptech-plumbing-estimator.html` to MEPTech System & `ExportUtils`

**Files:**
- Modify: `meptech-plumbing-estimator.html`

- [ ] **Step 1:** Replace `<head>` CDN scripts and inline `<style>` with:
  - MEPTech stylesheets (`css/tokens.css`, `css/base.css`, `css/app.css`, `css/components.css`, `css/utilities.css`, `css/pages/meptech-plumbing-estimator.css`).
  - Local offline vendor libs (`assets/vendor/exceljs.min.js`, `assets/vendor/jspdf.umd.min.js`, `assets/vendor/jspdf.plugin.autotable.min.js`).
  - `assets/js/meptech_logo_data.js` and `assets/js/export_utils.js`.
  - PWA meta tags (`favicon.ico`, `manifest.webmanifest`, `theme-color: #29599f`) + `file:///`-guarded SW registration.
- [ ] **Step 2:** Add logo-only `.mep-nav`, `.mep-back` (`index.html#tools`), structured `<main>` header/KPIs/controls/formula note/BOQ table/summary card, compact footer, and `.mep-print-watermark`.
- [ ] **Step 3:** Keep `const D = [...]` (all 135 SOR items) byte-for-byte intact and preserve `r2`, `qty`, `amt`, `calc` formulas. Add `min="0" step="any"` on `#e`, `#c`, `#g`, `Number.isFinite` guard on numeric input parsing, and include `i.n` (NBO code) in `filter()`. Add live update for Selected Items count + Subtotal + Total KPIs.
- [ ] **Step 4:** Replace `xl()`, `pdf()`, `word()` with a single shared `estBuildSpec()` helper + thin delegates:
  - `downloadExcel()` → `ExportUtils.exportExcel(...)` with embedded MEPTech PNG logo, styled `#29599f`/`#ff7a00` banner, 9-column BOQ table, **live Excel formulas** (`IF(AND(F="",G=""),0,ROUND(...))`, `ROUND(H*E,2)`, `SUM`, Escalation, Contingency, GST, Grand Total), and `#,##0.00` / `0.00%` number formatting.
  - `downloadPDF()` → `ExportUtils.exportPDF(...)` (landscape A4, tuned column widths for 9 columns so zero truncation, `Summary` table, formula note, disclaimer, header logo + 8% watermark + footer/page numbers).
  - `downloadWord()` → `ExportUtils.exportWord(...)` (`format: 'doc'`, landscape `@page` via `extraCss`, BOQ table + Summary table + formula note, inline base64 logo + watermark).
  - Remove legacy `need()` alert and raw `URL.createObjectURL` leak.

---

### Task 4: Wire Into `index.html`, `sw.js`, and Project Docs

**Files:**
- Modify: `index.html`
- Modify: `sw.js`
- Create: `docs/fixes/meptech-plumbing-estimator.md`
- Modify: `docs/fixes/README.md`, `docs/REPO_CONTEXT.md`, `docs/CURRENT_SPRINT.md`, `docs/ai/system_architecture.md`

- [ ] **Step 1:** In `index.html`:
  - Update meta description & `#tools` heading from `12 engineering calculation tools` → `13 engineering calculation tools`.
  - Add card under **Plumbing and drainage**:
    - `href="meptech-plumbing-estimator.html"`
    - Title: `Plumbing estimator`
    - Desc: `BOQ & cost estimator (AMC SOR 2023-24, Ch. 23 & 24).`
    - Tag: `AMC SOR`
- [ ] **Step 2:** In `sw.js`:
  - Bump `CACHE_NAME` to `'meptech-tools-v1.3'`.
  - Add `./css/pages/meptech-plumbing-estimator.css` and `./meptech-plumbing-estimator.html` to `OFFLINE_URLS` in sorted order.
- [ ] **Step 3:** Write `docs/fixes/meptech-plumbing-estimator.md` documenting all migrated items, export upgrades, and preserved formulas; add row to `docs/fixes/README.md`; update `REPO_CONTEXT.md` (14 HTML entry points: `index.html` + 13 calculators), `CURRENT_SPRINT.md`, and `system_architecture.md`.

---

### Task 5: Automated Tests & Full Verification

**Files:**
- Create: `tests/plumbing_estimator.test.js`

- [ ] **Step 1:** Write `tests/plumbing_estimator.test.js` testing:
  - Dataset `D`: 135 items, 90 Ch.23, 45 Ch.24, 51 `Rmt`, 84 `Each`, 0 duplicate codes, all positive finite rates.
  - `qty()` edge cases: `Rmt` blank/blank → `0`; `Rmt` nos=3/len=blank → `3`; `Rmt` nos=blank/len=4.5 → `4.5`; `Rmt` nos=0/len=5 → `0`; `Rmt` nos=2.5/len=3.2 → `8`; `Each` nos=4/len=99 → `4`; `Each` nos=blank/len=10 → `0`.
  - `calc()` compounding math: Subtotal → Escalation → Contingency → GST (verified with realistic multi-item BOQ).
  - `filter()` by chapter `23`/`24`, multi-word search (code/description/NBO), and `Selected only`.
  - Exports via mocked `ExportUtils`: PDF, Word, Excel specs contain 0 CDN refs, valid `filename`s, matching row counts, and Excel live formula strings.
- [ ] **Step 2:** Run full verification suite:
  - `node tests/plumbing_estimator.test.js`
  - `node tests/export_utils.test.js`
  - `node tests/pipe_sizing_engine.test.js`
  - `node -c sw.js` + `node vm.Script` syntax check on `meptech-plumbing-estimator.html`
  - Case-sensitive link/asset check on `index.html`, `meptech-plumbing-estimator.html`, and all `sw.js` `OFFLINE_URLS`
  - Zero `prefers-color-scheme` dark overrides & zero CDN URLs in active HTML files.
- [ ] **Step 3:** Confirm completion and offer live browser visual smoke test (optional follow-up).
