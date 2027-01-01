# Heat Pump Sizing Tool — Export Features Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add full offline-ready MEPTech-branded exports (**PDF, Excel with live formulas, Word, Chart PNG, and Print**) to `heat_pump_sizing_tool.html` via the unified `assets/js/export_utils.js` module, fix leftover dark Chart.js styling and zero-division edge cases, and verify all thermal/electrical math with automated Node tests.

**Architecture:** Load local offline `assets/vendor/exceljs.min.js`, `assets/vendor/jspdf.umd.min.js`, and `assets/vendor/jspdf.plugin.autotable.min.js` in `heat_pump_sizing_tool.html`, add an export toolbar in `<header class="top">` matching the other tools, build one shared `hpBuildSpec()` spec generator feeding `ExportUtils.exportPDF()` / `exportWord()` / `exportExcel()` / `exportPNG()` (plus existing `copyReport()` and `window.print()`), and paint the Chart.js canvas with a solid `#ffffff` background + MEPTech light-theme colors so both screen and exported chart images look crisp.

**Tech Stack:** Static HTML5, MEPTech CSS Design System (light theme only), Vanilla JS, local `assets/vendor/` (`chart.umd.min.js`, `exceljs.min.js`, `jspdf.umd.min.js`, `jspdf.plugin.autotable.min.js`), `assets/js/meptech_logo_data.js`, `assets/js/export_utils.js`, Node.js tests.

## Global Constraints
- **Case-sensitive paths** for Netlify Linux hosting (`heat_pump_sizing_tool.html`, `css/pages/heat_pump_sizing_tool.css`).
- **Light theme only** — zero `@media (prefers-color-scheme: dark)` overrides; update Chart.js colors to MEPTech light theme.
- **Logo-only navbar** — leave `.mep-nav` and `.mep-back` intact; Contact link stays `https://meptech.in/contact-us/`.
- **Unified export module** — route every export through `assets/js/export_utils.js` (no duplicated boilerplate, no CDN dependencies, offline `file:///` safe).
- **No regressions in engineering formulas** — keep `BUILDINGS`, `CLIMATES`, psychrometrics (`pws`, `humRatio`, `enthalpy`), geometry, UA, airflow, heating/DHW, and cooling load equations exact for all valid inputs.

---

## Audit Summary

| # | Area | Finding in `heat_pump_sizing_tool.html` | Fix |
|---|---|---|---|
| 1 | **Missing Exports** | Only has `copyReport()` (Clipboard) + browser Print; lacks PDF, Excel, Word, and Chart PNG downloads and local `exceljs`/`jspdf`/`autotable` vendor `<script>` tags | Add local vendor libs + `.dl-bar` buttons (`PDF`, `Excel`, `Word`, `Chart PNG`, `Print`) routed through `ExportUtils` |
| 2 | **Chart.js Styling** | Uses leftover dark-theme colors (`#93a4c4` labels, `#2a3a57` gridlines, `#ffb454`/`#4aa3ff` bars) and transparent canvas background (turns dark/black in PNG/PDF viewers) | Switch to MEPTech light palette (`#12294a`/`#52627a` text, `#dde4ee` gridlines, `#ff7a00` Heating, `#29599f` Cooling) + 3-line `beforeDraw` solid `#ffffff` canvas fill plugin |
| 3 | **Zero-Division Edge Cases** | `occ_density = 0`, `dhw_rec_h = 0`, `COP_heat = 0`, `COP_cool = 0` produce `Infinity`; `Q_cool_total = 0` produces `NaN` SHF | Add safe denominator guards (`Math.max(val, 1e-6)` or conditional `0`) without changing valid results |
| 4 | **Load Table Consistency** | Line 380 renders cooling `Internal gains` as `r.meta.UA ? r.heat.Q_internal : 0`, inconsistent with `Q_cool_sens` which always includes `Q_internal` | Always display `r.heat.Q_internal` to match `calculate()` |
| 5 | **Print Stylesheet** | `css/pages/heat_pump_sizing_tool.css` has no `@media print` block — nav, back link, tabs, and buttons print onto reports | Add clean `@media print` block hiding `.mep-nav`, `.mep-back`, `.tabbar`, `.dl-bar`, `.copybtn`, and flattening `.grid`/`.formula` overflow |

---

## File Map

- **Modify:** `heat_pump_sizing_tool.html` — add local vendor `<script>`s, export button bar, `hpBuildSpec()`, `downloadPDF()`, `downloadExcel()`, `downloadWord()`, `downloadChartPNG()`, MEPTech light-theme Chart.js plugin & colors, safe zero-division guards, and `Internal gains` row consistency.
- **Modify:** `css/pages/heat_pump_sizing_tool.css` — add `.dl-bar` / `.dl-btn` export toolbar styling (MEPTech light tokens) and `@media print` layout rules.
- **Create:** `tests/heat_pump_sizing_tool.test.js` — Node unit/smoke tests covering all 7 building types, all 5 climates, psychrometrics, heating/cooling/DHW/UA calculations, zero-division guards, and PDF/Word/Excel/PNG export specs (including live Excel formulas).
- **Modify:** `docs/fixes/heat_pump_sizing_tool.md` and `docs/fixes/README.md` — document newly added exports and fixed audit issues.
- **Modify:** `docs/CURRENT_SPRINT.md` — log heat pump export upgrade. *(Note: `sw.js` already caches all vendor libs and `heat_pump_sizing_tool.html` / `.css`, so bump `CACHE_NAME` to `'meptech-tools-v1.5'` so installed PWAs refresh the updated HTML/CSS.)*
- **Modify:** `sw.js` — bump `CACHE_NAME` to `'meptech-tools-v1.5'`.

---

## Tasks

### Task 1: Add Local Vendor Scripts & Export Toolbar UI

**Files:**
- Modify: `heat_pump_sizing_tool.html` (`<head>` and `<header class="top">`)
- Modify: `css/pages/heat_pump_sizing_tool.css`

- [ ] **Step 1:** Add local offline vendor scripts in `<head>` (matching `DM_Plant_Design_Platform.html` / `NBCS_2026_Pipe_Size_Calculator.html`):
  ```html
  <script src="assets/vendor/exceljs.min.js"></script>
  <script src="assets/vendor/jspdf.umd.min.js"></script>
  <script src="assets/vendor/jspdf.plugin.autotable.min.js"></script>
  ```
- [ ] **Step 2:** Add `.dl-bar` inside `<header class="top">` with buttons:
  - `PDF (.pdf)` → `downloadPDF()`
  - `Excel (.xlsx)` → `downloadExcel()`
  - `Word (.doc)` → `downloadWord()`
  - `Chart PNG` → `downloadChartPNG()`
  - `Print` → `window.print()`
- [ ] **Step 3:** Style `.dl-bar` / `.dl-btn` (`4px` radius, `#dde4ee` border, hover tints red/green/blue/orange matching `meptech-plumbing-estimator.css`) and add `@media print` rules in `css/pages/heat_pump_sizing_tool.css`.

---

### Task 2: Harden `calculate()`, Fix Load Table Row, and Update Chart.js Light Theme

**Files:**
- Modify: `heat_pump_sizing_tool.html` (`calculate()`, `render()`, `renderChart()`)

- [ ] **Step 1:** Guard denominators in `calculate()`:
  - `people = occ_density > 0 ? area / occ_density : 0`
  - `m_dot_dhw = dhw_rec_h > 0 ? V_dhw_day / (dhw_rec_h * 3600) : 0`
  - `elec_h = COP_h > 0 ? Q_heat_safe / COP_h : 0`
  - `elec_c = COP_c > 0 ? Q_cool_safe / COP_c : 0`
  - `SHF = Q_cool_total > 0 ? Q_cool_sens / Q_cool_total : 0`
  *(Zero change to any valid input scenario.)*
- [ ] **Step 2:** Fix cooling `Internal gains` row in `render()` from `r.meta.UA ? r.heat.Q_internal : 0` to `r.heat.Q_internal`.
- [ ] **Step 3:** Update `renderChart()` to use:
  - Inline Chart.js `whiteBg` plugin (`beforeDraw`: fill canvas `#ffffff` so PNG & PDF exports never have transparent/black backgrounds).
  - Heating bars: `#ff7a00` (MEPTech Orange); Cooling bars: `#29599f` (MEPTech Royal Blue).
  - Title/legend/ticks: `#12294a` / `#52627a`; Gridlines: `#dde4ee`.

---

### Task 3: Implement Unified Exports (`PDF`, `Excel`, `Word`, `Chart PNG`)

**Files:**
- Modify: `heat_pump_sizing_tool.html`

- [ ] **Step 1:** Add `hpFilename()` helper (uses `#pname` + building type via safe slug) and shared `hpBuildSpec()` returning:
  - `title`: `'Heat Pump Sizing Report'`
  - `subtitle`: `<Building Type> | <Climate Zone> | ASHRAE/ISHRAE Method`
  - `metaLines`: Project name, area, floors, occupancy, volume, UA, design temps (winter/summer/RH/mains), COP/EER, safety factor
  - `kpis`: `Recommended Thermal` (`kW` / `TR`), `Governing Mode`, `Heating (Sized)`, `Cooling (Sized)`, `Peak Electrical`
  - `sections`:
    1. `1. Project, Envelope & Design Inputs` (Parameter / Value / Unit)
    2. `2. Load Breakdown (Heating vs Cooling)` (9 component rows + Net Subtotal + Sized × Safety + Governing Peak foot row)
    3. `3. Equipment Selection & Performance` (11 parameter rows)
    4. `4. Calculation Trace (Formulas)` (plain-text structured summary via `note` or clean rows matching on-screen trace)
  - `extraPages`: `[{ canvasId: 'chart', heading: 'Load Component Breakdown (kW)', skipIfMissing: true }]`
  - `disclaimer`: Early-stage sizing disclaimer (validate with HAP/Carrier, Trace 700, and local code compliance)
- [ ] **Step 2:** Wire 4 thin delegates to `ExportUtils` (no duplicated boilerplate):
  - `downloadPDF()` → `ExportUtils.exportPDF(Object.assign({ filename: hpFilename() + '.pdf' }, hpBuildSpec()))`
  - `downloadWord()` → `ExportUtils.exportWord(Object.assign({ filename: hpFilename() + '.doc', format: 'doc' }, hpBuildSpec()))`
  - `downloadChartPNG()` → `ExportUtils.exportPNG({ canvasId: 'chart', filename: hpFilename() + '_Chart.png', watermark: 'corner' })`
  - `downloadExcel()` → `ExportUtils.exportExcel(...)` with **3 sheets** using our rich cell-object support:
    - **`Summary`**: Project/Envelope/Climate inputs + Equipment Selection table
    - **`Load Breakdown`**: Heating vs Cooling component rows + **live Excel formulas** (`SUM` subtotals, `ROUND(...*Safety, 1)` sized rows, `MAX(...)` governing peak, `÷ 3.517` TR conversion, `÷ COP` / `÷ EER` electrical inputs) + `#,##0.0` formatting
    - **`Calculation Trace`**: Step-by-step plain-text trace lines
- [ ] **Step 3:** Keep existing `copyReport()` (already on `ExportUtils.copyReport()`).

---

### Task 4: Bump `sw.js`, Update Docs & Add Automated Tests

**Files:**
- Modify: `sw.js` (`CACHE_NAME = 'meptech-tools-v1.5'`)
- Create: `tests/heat_pump_sizing_tool.test.js`
- Modify: `docs/fixes/heat_pump_sizing_tool.md`, `docs/fixes/README.md`, `docs/CURRENT_SPRINT.md`, `docs/REPO_CONTEXT.md`, `docs/ai/system_architecture.md`

- [ ] **Step 1:** Write `tests/heat_pump_sizing_tool.test.js` testing:
  - Inline script syntax (`vm.Script`) and zero external CDN / dark-mode rules.
  - All 7 building types × 5 climate zones produce finite, positive `thermal_peak`, `elec_peak`, `SHF`, and `UA`.
  - Default Hospital + Composite exact baseline regression check (matches pre-edit `calculate()` output to `1e-6`).
  - Zero-division edge cases (`occ_density=0`, `dhw_rec_h=0`, `COP_heat=0`, `COP_cool=0`, zero area) yield finite `0` (no `Infinity`/`NaN`).
  - `downloadPDF()`, `downloadWord()`, `downloadExcel()`, `downloadChartPNG()`, and `copyReport()` all route through `ExportUtils` with expected filenames, 3 Excel sheets, live formulas (`SUM`, `MAX`, `ROUND`), and `extraPages` chart reference.
- [ ] **Step 2:** Run full verification:
  - `node tests/heat_pump_sizing_tool.test.js`
  - `node tests/export_utils.test.js`
  - Real ExcelJS round-trip E2E test confirming embedded PNG logo + live formulas survive `.xlsx` write/reload
  - `sw.js` case-sensitive `OFFLINE_URLS` check + `heat_pump_sizing_tool.html` local ref check
- [ ] **Step 3:** Update `docs/fixes/heat_pump_sizing_tool.md`, `docs/fixes/README.md`, `docs/CURRENT_SPRINT.md`, `docs/REPO_CONTEXT.md`, and `docs/ai/system_architecture.md`.
