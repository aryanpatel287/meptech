# Stabilization & Modularization Implementation Plan (Phase 1 & Phase 2)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix critical navigation, asset-loading, and visual stacking bugs across the 12 HTML tools (Phase 1), then extract a centralized CSS design system and decouple calculation formulas into testable, offline-compatible JavaScript engines (Phase 2) without converting to React.

**Architecture:** 
- Maintain 100% client-side, zero-server architecture compatible with direct `file:///` and static web hosting.
- Consolidate redundant styling (~3,500 lines across 12 files) into a structured `/assets/css/` library (`tokens.css`, `layout.css`, `components.css`, `forms.css`, `tables.css`).
- Decouple mathematical logic from DOM manipulation into pure, deterministic engine modules under `/assets/js/engines/` using dual ES Module + Global Window namespace fallbacks for offline `file:///` safety.

**Tech Stack:** Vanilla HTML5, CSS3 Custom Properties (Design Tokens), Vanilla JavaScript (ES6+), Chart.js 4, jsPDF 2.5.1, SheetJS (xlsx 0.18.5).

## Global Constraints
- **Zero Server Requirement:** Must run entirely in the browser without Node.js or web server runtime.
- **`file:///` Protocol Compatibility:** Must not break when opened directly from a local disk/USB drive in Chrome/Firefox/Edge.
- **Maintain No-Git Safety:** As this directory is not a git repository, all modifications are live in place. Create scratch backups before non-trivial multi-file edits.
- **Code Reference Integrity:** Must preserve all exact formula constants from NBCS 2026 Tables 2 & 3, IS 16220:2014, and CPHEEO manuals.

---

## Phase 1: Immediate Critical Fixes

### Task 1: Fix Case-Sensitive 404 Links in `index.html` and Align `REPO_CONTEXT.md`

**Files:**
- Modify: `index.html:179-277`
- Modify: `REPO_CONTEXT.md:23-31`

**Interfaces:**
- Consumes: Real lowercase disk filenames (`nbc_2026_water_demand_calculator.html`, etc.)
- Produces: Working navigation links resolving to HTTP 200 on all web and Linux servers.

- [ ] **Step 1: Update href attributes in `index.html`**
Update all tool card `href` links in `index.html`:
```html
<!-- Replace PascalCase hrefs with exact disk filenames -->
Line 179: href="nbc_2026_water_demand_calculator.html"
Line 190: href="nbcs_2026_pipe_size_calculator.html"
Line 201: href="nbcs_2026_drainage_calculator.html"
Line 212: href="storm_sump_design_tool.html"
Line 223: href="water_treatment_plant_designer.html"
Line 234: href="water_softener_plant_designer.html"
Line 245: href="ro_plant_sizing_calculator.html"
Line 256: href="ai_dm_plant_platform.html"
Line 267: href="stp_design_calculator.html"
```

- [ ] **Step 2: Update file table in `REPO_CONTEXT.md`**
Align the table in `REPO_CONTEXT.md` so that the file inventory column exactly mirrors disk filenames.

- [ ] **Step 3: Verification**
Verify with python test / ripgrep that no uppercase HTML links remain in `index.html` that do not exist on disk.

---

### Task 2: Core Web Vitals Quick Wins (Image Sizing, `defer`, Preconnects)

**Files:**
- Modify: `index.html:160`
- Modify: `nbcs_2026_pipe_size_calculator.html:7-10`
- Modify: `water_treatment_plant_designer.html:7-12`
- Modify: `water_softener_plant_designer.html:422-427`
- Modify: `pump-head-calculator.html:7-13`
- Modify: `ai_dm_plant_platform.html:7-11`
- Modify: `nbcs_2026_drainage_calculator.html:662-666`
- Modify: `heat_pump_sizing_tool.html:7-8`

**Interfaces:**
- Consumes: External CDN script tags
- Produces: Non-render-blocking scripts with `defer` + layout-stable hero image with explicit dimensions.

- [ ] **Step 1: Set dimensions on `atomep_enteam_logo.png` in `index.html`**
```html
<img src="atomep_enteam_logo.png" alt="Atomep Enteam Pvt Ltd" class="hero-logo" width="320" height="96" fetchpriority="high">
```

- [ ] **Step 2: Add `defer` and preconnect hints across HTML heads**
In all files loading external scripts, add `defer` attribute to `<script src="...">` tags:
```html
<link rel="preconnect" href="https://cdnjs.cloudflare.com" crossorigin>
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<script defer src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"></script>
<script defer src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
<script defer src="https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js"></script>
```

- [ ] **Step 3: Verification**
Verify that all HTML files load properly, console shows zero undefined errors upon load, and export buttons trigger correctly after user interaction.

---

### Task 3: Fix Sticky Header Overlap & Z-Index Collisions

**Files:**
- Modify: `nbcs_2026_drainage_calculator.html:19-24,102-120`
- Modify: `nbc_2026_water_demand_calculator.html:15,89-108`

**Interfaces:**
- Consumes: CSS sticky positioning properties
- Produces: Single sticky top navigation without header text clipping or stacking overlap.

- [ ] **Step 1: Fix `nbc_2026_water_demand_calculator.html` header stacking**
Remove `position: sticky; top: 0; z-index: 100` from `.header` (line 15). Keep `.aet-nav` as the sole sticky navbar.

- [ ] **Step 2: Fix `nbcs_2026_drainage_calculator.html` multi-bar collision**
In `nbcs_2026_drainage_calculator.html`:
- Remove `position: sticky; top: 0; z-index: 100` from `header` (line 19).
- Update `.nav` (line 24) sticky offset from `top: 72px` to `top: 60px` to dock cleanly directly underneath `.aet-nav`.

- [ ] **Step 3: Verification**
Scroll through both pages in browser subagent or verify computed styles to confirm no overlapping layers.

---

## Phase 2: Centralize Assets & Decouple Math Logic

### Task 4: Create Centralized Design System (`/assets/css/`)

**Files:**
- Create: `assets/css/tokens.css`
- Create: `assets/css/layout.css`
- Create: `assets/css/components.css`
- Create: `assets/css/forms.css`
- Create: `assets/css/tables.css`

**Interfaces:**
- Produces: Centralized CSS tokens, navigation styles, form controls, and tabular-numbers utilities.
- Exports: Custom properties `--primary`, `--bg`, `--card-bg`, `--border`, `--text`, `--status-pass`, `--font-sans`, `--font-mono`.

- [ ] **Step 1: Create `assets/css/tokens.css`**
Define complete color palette, typography (IBM Plex Sans / Mono), dark mode overrides (`@media (prefers-color-scheme: dark)`), and status variables.
- [ ] **Step 2: Create `assets/css/layout.css`**
Extract `.aet-nav`, `.aet-nav-inner`, `.aet-logo`, `.aet-nav-links`, `.aet-nav-toggle`, `.container`, `.footer`, and `.aet-back`.
- [ ] **Step 3: Create `assets/css/components.css`**
Extract `.card`, `.btn`, `.btn-primary`, `.btn-calc`, `.btn-export`, `.tag`, `.summary-bar`, `.result-banner`, and `.result-item`.
- [ ] **Step 4: Create `assets/css/forms.css`**
Extract input, select, radio-group styling with focus-visible and `font-variant-numeric: tabular-nums`.
- [ ] **Step 5: Create `assets/css/tables.css`**
Extract standard responsive table styles, sticky headers, and tabular number formatting.

---

### Task 5: Link Centralized CSS in `index.html` & Pilot Calculator

**Files:**
- Modify: `index.html`
- Modify: `nbcs_2026_pipe_size_calculator.html`

**Interfaces:**
- Consumes: `/assets/css/tokens.css`, `/assets/css/layout.css`, `/assets/css/components.css`, `/assets/css/forms.css`, `/assets/css/tables.css`
- Produces: Clean HTML without duplicated `<style id="aet-nav-style">` or redundant CSS rules.

- [ ] **Step 1: Replace inline nav style in `index.html` with link tags**
```html
<link rel="stylesheet" href="assets/css/tokens.css">
<link rel="stylesheet" href="assets/css/layout.css">
```
- [ ] **Step 2: Replace inline styles in `nbcs_2026_pipe_size_calculator.html`**
Remove duplicate `aet-nav-style` and point to the centralized CSS files.
- [ ] **Step 3: Verification**
Verify page visually in browser to ensure 100% aesthetic and layout parity with previous inline version.

---

### Task 6: Decouple Pipe Sizing Math into `/assets/js/engines/pipe_sizing_engine.js`

**Files:**
- Create: `assets/js/engines/pipe_sizing_engine.js`
- Create: `tests/pipe_sizing_engine.test.js`
- Modify: `nbcs_2026_pipe_size_calculator.html`

**Interfaces:**
- Produces:
  - `PipeSizingEngine.calculateTotalWsfu(fixtures, options)`
  - `PipeSizingEngine.wsfuToLpm(wsfu, systemType)`
  - `PipeSizingEngine.evaluatePipeSizes(flowRateLpm, pipeMaterial, customC)`
  - `PipeSizingEngine.wsfuData`
  - `PipeSizingEngine.table3`
  - `PipeSizingEngine.pipeSizes`
- Dual Export:
  ```javascript
  // Works both as an ES module and as a plain script tag for file:/// protocol
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = PipeSizingEngine;
  }
  if (typeof window !== 'undefined') {
    window.PipeSizingEngine = PipeSizingEngine;
  }
  ```

- [ ] **Step 1: Write standalone verification tests for Pipe Sizing Engine**
Create test vectors using standard values from NBCS 2026:
- 10 WSFU (Flush Tank) $\rightarrow$ 30.3 LPM
- 10 WSFU (Flush Valve) $\rightarrow$ 102.2 LPM
- 100 WSFU (Flush Tank) $\rightarrow$ 166.5 LPM
- 100 WSFU (Flush Valve) $\rightarrow$ 257.38 LPM
- [ ] **Step 2: Implement `assets/js/engines/pipe_sizing_engine.js`**
Extract constants and pure calculation algorithms from `nbcs_2026_pipe_size_calculator.html:353-620`.
- [ ] **Step 3: Run verification tests using Node/Bash**
Execute the test script to verify all math calculations match exact NBCS 2026 values.
- [ ] **Step 4: Connect `nbcs_2026_pipe_size_calculator.html` to `PipeSizingEngine`**
Include `<script src="assets/js/engines/pipe_sizing_engine.js"></script>` and update `init()`, `recalcTotal()`, and `calculate()` to call `PipeSizingEngine` methods.
- [ ] **Step 5: Verification**
Run calculation in the browser to ensure calculation outputs, WSFU totals, pipe sizing recommendations, and PDF/Excel outputs remain identical.

---

### Task 7: Update `CURRENT_SPRINT.md` and Documentation

**Files:**
- Create/Modify: `CURRENT_SPRINT.md`
- Modify: `REPO_CONTEXT.md`

- [ ] **Step 1: Document completed milestones in `CURRENT_SPRINT.md`**
Record Phase 1 completion, centralized CSS architecture, and engine decoupling status.
- [ ] **Step 2: Update `REPO_CONTEXT.md`**
Reflect the new `/assets/` directory structure and engineering engine pattern.
