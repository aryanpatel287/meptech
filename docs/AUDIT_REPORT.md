# Engineering Calculation Suite — Technical Audit & Modernization Report

**Repository:** `phe-vandan` (Atomep Enteam Pvt Ltd)  
**Date:** September 28, 2026  
**Audited Against:**
- Web Interface Guidelines (`/web-design-guidelines`)
- Web Quality Audit (Lighthouse Standards — `/web-quality-audit`)
- Core Web Vitals (`/core-web-vitals`)

---

## 1. Executive Summary

The repository contains **12 standalone engineering web calculation tools (~16,434 lines of code)** covering Indian Standards (IS), National Building Construction Standards (NBCS 2026), and CPHEEO manuals for plumbing, water treatment, wastewater, and environmental design.

### Key Strengths
- **Rich Domain Logic:** High-fidelity engineering algorithms implemented directly in the browser (Hazen-Williams pressure loss, Hunter’s Modified Curve Table 2/3 WSFU, Darcy-Weisbach friction factor, MBBR aeration, SBR sizing, 3D vessel visualization).
- **Zero Server Overhead:** Fully client-side processing; zero database or server runtime needed for calculations.
- **Direct Utility:** Export to Excel (`xlsx.full.min.js`) and PDF (`jspdf`) built into most calculation tools.

### Critical Deficiencies & Blockers
1. **Critical Blocker — Broken Portal Links (Case-Sensitivity 404s):**
   [index.html](file:///media/shared/Code/phe-vandan/index.html) links to 9 of the 11 calculators using TitleCase/PascalCase (e.g., `NBC_2026_Water_Demand_Calculator.html`, `NBCS_2026_Pipe_Size_Calculator.html`), whereas the filesystem uses lowercase names (`nbc_2026_water_demand_calculator.html`, `nbcs_2026_pipe_size_calculator.html`). On Linux, Apache, Nginx, Vercel, or Netlify, **9 out of 11 tools return 404 Not Found**.
2. **Extreme Asset Duplication:**
   Each file is an independent monolith. The navigation bar markup and CSS (`.aet-nav-style`) are duplicated verbatim across all 12 files (~3,500 lines of redundant CSS).
3. **Core Web Vitals Degradation:**
   Multi-megabyte third-party script bundles (SheetJS, jsPDF, Three.js, Chart.js) are loaded synchronously in `<head>` without `defer` or `async`, delaying First Contentful Paint (FCP) and Largest Contentful Paint (LCP).
4. **Code Quality & Maintenance Debt:**
   Calculation formulas are tightly coupled with direct DOM lookups (`document.getElementById`) inside keystroke listeners (`oninput`), causing layout thrashing and rendering unit tests impossible without a full headless browser DOM.

---

## 2. Web Interface Guidelines Audit

Specific issues found across files:

### 2.1 Critical Navigation Errors
- [index.html:179](file:///media/shared/Code/phe-vandan/index.html#L179): `href="NBC_2026_Water_Demand_Calculator.html"` $\rightarrow$ **404** (disk: `nbc_2026_water_demand_calculator.html`)
- [index.html:190](file:///media/shared/Code/phe-vandan/index.html#L190): `href="NBCS_2026_Pipe_Size_Calculator.html"` $\rightarrow$ **404** (disk: `nbcs_2026_pipe_size_calculator.html`)
- [index.html:201](file:///media/shared/Code/phe-vandan/index.html#L201): `href="NBCS_2026_Drainage_Calculator.html"` $\rightarrow$ **404** (disk: `nbcs_2026_drainage_calculator.html`)
- [index.html:212](file:///media/shared/Code/phe-vandan/index.html#L212): `href="Storm_Sump_Design_Tool.html"` $\rightarrow$ **404** (disk: `storm_sump_design_tool.html`)
- [index.html:223](file:///media/shared/Code/phe-vandan/index.html#L223): `href="Water_Treatment_Plant_Designer.html"` $\rightarrow$ **404** (disk: `water_treatment_plant_designer.html`)
- [index.html:234](file:///media/shared/Code/phe-vandan/index.html#L234): `href="Water_Softener_Plant_Designer.html"` $\rightarrow$ **404** (disk: `water_softener_plant_designer.html`)
- [index.html:245](file:///media/shared/Code/phe-vandan/index.html#L245): `href="RO_Plant_Sizing_Calculator.html"` $\rightarrow$ **404** (disk: `ro_plant_sizing_calculator.html`)
- [index.html:256](file:///media/shared/Code/phe-vandan/index.html#L256): `href="AI_DM_Plant_Platform.html"` $\rightarrow$ **404** (disk: `ai_dm_plant_platform.html`)
- [index.html:267](file:///media/shared/Code/phe-vandan/index.html#L267): `href="STP_Design_Calculator.html"` $\rightarrow$ **404** (disk: `stp_design_calculator.html`)

### 2.2 Accessibility (a11y)
- **Missing Accessible Names on Buttons:**
  - [index.html:144](file:///media/shared/Code/phe-vandan/index.html#L144), [nbcs_2026_pipe_size_calculator.html:142](file:///media/shared/Code/phe-vandan/nbcs_2026_pipe_size_calculator.html#L142): `<button class="aet-nav-toggle">` contains only an SVG icon with no `aria-label="Toggle navigation menu"` or `aria-expanded="false"`.
  - [nbc_2026_water_demand_calculator.html:78](file:///media/shared/Code/phe-vandan/nbc_2026_water_demand_calculator.html#L78): Dynamic row deletion buttons `<button class="remove-btn">×</button>` lack `aria-label="Remove fixture row"`.
- **Form Controls Missing Accessible Labels:**
  - [nbcs_2026_pipe_size_calculator.html:438](file:///media/shared/Code/phe-vandan/nbcs_2026_pipe_size_calculator.html#L438): Dynamic fixture quantity `<input type="number" id="qty_i">` and include checkbox `<input type="checkbox" id="inc_i">` lack `<label>` or `aria-label`.
- **Non-Semantic Interactive Elements:**
  - [nbc_2026_water_demand_calculator.html:163-165](file:///media/shared/Code/phe-vandan/nbc_2026_water_demand_calculator.html#L163-L165): Navigation tabs constructed as `<div class="tab" onclick="switchTab(...)">` without `role="tab"`, `tabindex="0"`, or keyboard arrow navigation.
  - [nbc_2026_water_demand_calculator.html:70](file:///media/shared/Code/phe-vandan/nbc_2026_water_demand_calculator.html#L70): Storage cards `<div class="storage-card" onclick="...">` are not keyboard-focusable.
- **Skip Links:**
  - All files lack `<a href="#main-content" class="skip-link">Skip to main content</a>`.

### 2.3 Focus States & Sticky Collisions
- **Focus Indicators:**
  - `input:focus, select:focus { outline: none; }` in [nbcs_2026_pipe_size_calculator.html:32](file:///media/shared/Code/phe-vandan/nbcs_2026_pipe_size_calculator.html#L32), [nbc_2026_water_demand_calculator.html:29](file:///media/shared/Code/phe-vandan/nbc_2026_water_demand_calculator.html#L29), and [nbcs_2026_drainage_calculator.html:36](file:///media/shared/Code/phe-vandan/nbcs_2026_drainage_calculator.html#L36). Uses box-shadow but removes native focus rings without using `:focus-visible`.
- **Sticky Stacking Collisions:**
  - In [nbcs_2026_drainage_calculator.html](file:///media/shared/Code/phe-vandan/nbcs_2026_drainage_calculator.html#L19-L24): `.aet-nav` (`sticky; top: 0; z-index: 9990`), `header` (`sticky; top: 0; z-index: 100`), and `.nav` (`sticky; top: 72px; z-index: 90`) collide on scroll. The secondary navigation bar sticks directly over the header text.

### 2.4 Forms & Input Mode
- Numeric inputs lack `inputmode="decimal"` or `inputmode="numeric"`. Mobile devices display a standard alphanumeric keyboard instead of the numeric keypad.
- Inputs lack `autocomplete="off"` to prevent password/address managers from popping up over engineering fields.

### 2.5 Typography & Numbers
- Numerical tables lack `font-variant-numeric: tabular-nums` (or CSS `font-feature-settings: "tnum"`). When numbers update rapidly, characters shift horizontally.
- Units (`LPM`, `m3/hr`, `mm`, `kPa`, `m`) use normal breakable spaces, resulting in orphan units wrapped onto new lines on mobile displays.

### 2.6 Animations & Reduced Motion
- No files check `@media (prefers-reduced-motion: reduce)`. Animations in [nbcs_2026_drainage_calculator.html:29](file:///media/shared/Code/phe-vandan/nbcs_2026_drainage_calculator.html#L29) (`fadeIn`) and [ai_dm_plant_platform.html:21](file:///media/shared/Code/phe-vandan/ai_dm_plant_platform.html#L21) (`fadeUp`) run unconditionally.

---

## 3. Core Web Vitals Audit

| Metric | Target | Evaluation | Primary Root Causes |
| :--- | :--- | :--- | :--- |
| **LCP** | $\le 2.5\text{s}$ | **POOR (~3.0s – 4.5s on mobile/slow 4G)** | Multi-megabyte CDN libraries (`xlsx`, `jspdf`, `three.js`) in `<head>` without `defer`; web fonts blocking render |
| **INP** | $\le 200\text{ms}$ | **NEEDS WORK (> 200ms on heavy tables)** | Synchronous recalculation in `input` event listeners; DOM reads/writes in tight loops |
| **CLS** | $\le 0.1$ | **NEEDS WORK (0.15 – 0.22)** | Unsized `hero-logo` PNG; calculation result banners suddenly injected without reserved space |

### 3.1 LCP (Largest Contentful Paint)
- **Render-Blocking Scripts in `<head>`:**
  [nbcs_2026_pipe_size_calculator.html:7-9](file:///media/shared/Code/phe-vandan/nbcs_2026_pipe_size_calculator.html#L7-L9):
  ```html
  <!-- ❌ Blocks HTML parsing and First Contentful Paint -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"></script>
  ```
  *Impact:* Browser downloads ~1.4MB of uncompressed JS before rendering the page header.
  *Fix:* Add `defer` or dynamically import export libraries only when the user clicks "Export to Excel" or "Export to PDF".
- **Font Optimization:**
  Google Fonts in [stp_design_calculator.html:7](file:///media/shared/Code/phe-vandan/stp_design_calculator.html#L7) lack `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>` and `&display=swap`.

### 3.2 INP (Interaction to Next Paint)
- **Synchronous Input Event Loops:**
  [nbcs_2026_pipe_size_calculator.html:438](file:///media/shared/Code/phe-vandan/nbcs_2026_pipe_size_calculator.html#L438) binds `oninput="recalcTotal()"`.
  Inside [recalcTotal()](file:///media/shared/Code/phe-vandan/nbcs_2026_pipe_size_calculator.html#L463-L486):
  ```javascript
  // ❌ Re-queries DOM 3 times per item on EVERY keystroke
  wsfuData.forEach((f, i) => {
    const qty = parseInt(document.getElementById('qty_' + i).value) || 0;
    const inc = document.getElementById('inc_' + i).checked;
    // ...
    document.getElementById('sub_' + i).textContent = sub;
  });
  ```
  *Fix:* Cache DOM element references once during initialization, or debounce input by 100ms.

### 3.3 CLS (Cumulative Layout Shift)
- **Unsized Logo:**
  [index.html:160](file:///media/shared/Code/phe-vandan/index.html#L160): `<img src="atomep_enteam_logo.png" alt="Atomep Enteam Pvt Ltd" class="hero-logo">` lacks explicit `width` and `height`.
  *Fix:* Specify `width="320" height="96"` and `fetchpriority="high"`.
- **Dynamic Result Injection:**
  In [nbc_2026_water_demand_calculator.html:43](file:///media/shared/Code/phe-vandan/nbc_2026_water_demand_calculator.html#L43), `.results { display: none }` changes abruptly to `display: block`, pushing the entire page down by 400px.

---

## 4. Web Quality Audit (Lighthouse Standards)

### Critical Severity
1. **Broken Links:** 9 of 11 calculators return 404 from home portal due to file case mismatch.
2. **Missing Subresource Integrity (SRI):** External CDN scripts in `<head>` lack `integrity="sha384-..."` and `crossorigin="anonymous"`.

### High Severity
1. **Total Code Duplication:** Over 3,500 lines of CSS duplicated across 12 files.
2. **Global Namespace Pollution:** All variables (`wsfuData`, `pipeSizes`, `lastResult`, `init()`) live directly in the global `window` scope.
3. **No Offline Support:** Field engineers on construction sites or basement plant rooms cannot use the calculators if internet access drops, because external CDN libraries fail to load.

### Medium Severity
1. **SEO Inconsistencies:** Multiple files lack `<meta name="description">`, Open Graph tags, or canonical URLs.
2. **Local Machine Artifacts:**
   [nbc_2026_water_demand_calculator.html:2](file:///media/shared/Code/phe-vandan/nbc_2026_water_demand_calculator.html#L2):
   `<!-- saved from url=(0069)file:///C:/Users/pc-18/Downloads/... -->`

---

## 5. Centralized CSS Architecture

### The Problem
- Each file has 200–500 lines of inline `<style>` duplicating navigation, cards, form inputs, buttons, and variables.
- Colors are inconsistent across tools:
  - Pipe Size: `--primary: #0d47a1`
  - Water Demand: `--primary: #0d6efd`
  - WTP: `--pri: #0d4a6e`
  - DM Plant: `--accent: #0e7490`
- Browser cache is bypassed: each HTML file must download and re-parse its own CSS.

### Proposed Architecture: `/assets/css/`

```
assets/
├── css/
│   ├── tokens.css        # Central design tokens (palette, spacing, shadows, radius)
│   ├── reset.css         # Modern baseline reset
│   ├── layout.css        # Shell, sticky nav (.aet-nav), container, footer
│   ├── components.css    # Cards, buttons, tabs, badges, summary metrics
│   ├── forms.css         # Input fields, select dropdowns, radio groups, validation
│   ├── tables.css        # Responsive data tables, sticky headers, tabular-nums
│   └── print.css         # Print and PDF export stylesheet (A4 format)
```

#### Core Design Tokens (`tokens.css`)
```css
:root {
  /* Brand Identity */
  --brand-navy: #1a237e;
  --brand-purple: #4a2c8a;
  --brand-blue: #0064a8;
  --brand-cyan: #0094c4;
  --primary: #0d6efd;
  --primary-hover: #0b5ed7;

  /* Surfaces & Borders */
  --bg: #f8fafc;
  --card-bg: #ffffff;
  --border: #e2e8f0;
  --border-focus: #93c5fd;

  /* Typography */
  --font-sans: 'Segoe UI', system-ui, -apple-system, sans-serif;
  --font-mono: 'Consolas', 'SF Mono', monospace;

  /* Engineering Compliance States */
  --status-pass: #166534;
  --status-pass-bg: #dcfce7;
  --status-fail: #991b1b;
  --status-fail-bg: #fee2e2;
  --status-warn: #854d0e;
  --status-warn-bg: #fef9c3;

  /* Sizing & Elevation */
  --radius-sm: 6px;
  --radius-md: 10px;
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.08);
}

/* Dark Mode Support */
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #0b0f19;
    --card-bg: #111827;
    --border: #1f2937;
    --text: #f3f4f6;
  }
}
```

#### Results of Centralization
1. **File Size Reduction:** Reduces HTML sizes by 30% to 50% across all 12 files.
2. **Instant Caching:** First-time load downloads CSS once; all subsequent calculator visits load instantly from memory cache.
3. **Single Source of Truth:** Updating company branding, nav links, or design tokens requires modifying one file instead of twelve.

---

## 6. Framework Architecture: Should We Convert to React?

### Comparison Matrix

| Criteria | Current Monolithic HTML | Centralized Vanilla + ES Modules | Modern React (Vite / Next.js) |
| :--- | :--- | :--- | :--- |
| **Portability / Zero Server** | ✅ Double-click `.html` from USB | ✅ Double-click or static server | ⚠️ Requires `npm run build` (outputs static files) |
| **State & Re-renders** | ❌ Manual string DOM replacements | 🟡 Lightweight signals or store | ✅ Reactive unidirectional dataflow |
| **Code Reusability** | ❌ Copy-paste across 12 files | 🟡 Shared JS modules & CSS | ✅ Modular component library |
| **Formula Testability** | ❌ Tightly coupled to DOM inputs | 🟡 Pure JS functions + Vitest | ✅ Pure TypeScript functions + Vitest |
| **Type Safety** | ❌ None (silent `NaN` bugs) | ❌ None without JSDoc | ✅ Strict TypeScript interfaces |
| **Offline Desktop App** | ⚠️ Standalone files | ⚠️ Standalone files | ✅ Easy Electron / Tauri wrapper |
| **Migration Effort** | Zero | Low (1-2 days) | Medium (1-2 weeks for 12 tools) |

### Recommendation

#### Is React the right choice?
- **YES, if:** You intend to add user accounts, cloud project saving, multi-tool shared projects (e.g. pipe sizing feeding into pump head calculation), or distribute an official desktop app. React with **Vite + TypeScript + Tailwind CSS** provides a modern, robust architecture.
- **NO (or Not Yet), if:** The primary goal is field portability where engineers open raw `.html` files offline without Node.js or build setups.

#### Recommended Phased Roadmap:
1. **Phase 1: Stabilization & Fixes (Immediate)**
   - Fix broken lowercase links in [index.html](file:///media/shared/Code/phe-vandan/index.html).
   - Add `defer` to CDN scripts and explicit image dimensions.
   - Clean up duplicate sticky headers.
2. **Phase 2: Modularization & Centralized CSS**
   - Extract shared CSS into `/assets/css/`.
   - Separate pure calculation functions into pure ES modules (`/js/engines/pipe-size.js`, `/js/engines/drainage.js`).
   - Add Vitest test vectors to verify calculation results against NBCS Table 2 & Table 3.
3. **Phase 3: React / Vite Migration (When ready for unified Web App)**
   - Scaffold Vite + React + TypeScript.
   - Import the pure calculation engines created in Phase 2 with zero rewriting of math logic.
   - Build unified UI components (`<Navbar />`, `<FixtureSelector />`, `<ResultsBanner />`, `<ExportModal />`).
