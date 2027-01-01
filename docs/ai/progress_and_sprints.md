# Progress & Sprint Context — MEPTech Consultant

## Session Accomplishments (2027-01-01)
1. **Full Rebrand & Portal Cutover to MEPTech Consultant:**
   - Preserved user-renamed legacy portal `index-atomep.html` untouched (SHA-256 verified).
   - Extracted 800×142 PNG logo from `index meptech.html` to `assets/img/meptech-logo.png` (67,437 bytes) eliminating 89 KB of inline base64.
   - Replaced `index meptech.html` with clean shared-CSS `index.html` wired to all 11 active calculator `.html` files (including `nbc2026_water_demand_calculator_v2` → `nbc_2026_water_demand_calculator.html`).
   - Added `Fire fighting design` as a disabled `Coming Soon` placeholder (no broken link).
2. **Centralized MEPTech Design System (`/assets/css/`):**
   - Updated `tokens.css` to MEPTech palette (`--b: #29599f`, `--o: #ff7a00`, `--d: #12294a`, `--p: #f3f6fa`, borders `#dde4ee`, body `#52627a`), crisp architectural radii, semantic helper tokens, and deep-navy dark mode overrides.
   - Updated `layout.css` (`.aet-*` → `.mep-*`, fixed dark-mode selector bug using `:root:not([data-theme="light"])`, MEPTech royal-blue hero with `10px` orange bottom bar, orange `h2` left bars, navy footer).
   - Updated `components.css`, `forms.css`, and `tables.css` (orange CTAs with navy ink, 4px blue→orange tool cards, `.tool-card--pending`, `.expertise-grid`, blue tabs & focus rings).
3. **11 Tool HTML Files Rebranded & Reverse-Wired:**
   - Updated all 11 calculators to use `MEPTech Consultant` branding, `assets/img/meptech-logo.png`, `.mep-*` classes, `index.html#tools`/`#expertise`/`#contact` links, and `aria-label` on all mobile nav toggle buttons.
4. **Hardcoded Color & Export Harmonization:**
   - Fixed contrast bug in `water_softener_plant_designer.html` (`#0a1118` → `var(--on-brand-blue)` / `var(--surface-dark)`).
   - Aligned Word/PDF export styles in `ai_dm_plant_platform.html`, `nbcs_2026_drainage_calculator.html`, `nbcs_2026_pipe_size_calculator.html`, `pump-head-calculator.html`, `stp_design_calculator.html`, `water_softener_plant_designer.html`, and `water_treatment_plant_designer.html` to MEPTech blue/navy/orange.
   - Zero changes made to engineering formulas or `assets/js/engines/pipe_sizing_engine.js` (10/10 unit tests passing).

## Earlier Completed Milestones
- Technical audit & documentation (`docs/AUDIT_REPORT.md`).
- Centralized CSS extraction across all 12 pages.
- Decoupled NBCS 2026 pipe sizing math engine (`assets/js/engines/pipe_sizing_engine.js`) with TDD test suite (`tests/pipe_sizing_engine.test.js`, 10/10 pass).

## Active Backlog
1. **Fire Fighting Calculator:** Implement `firefighting_calculator.html` and enable its card in `index.html`.
2. **Theme Switcher Feature & State Persistence:** Add Light/Dark toggle button to `.mep-nav` with `localStorage` persistence (`data-theme="dark"` / `data-theme="light"`).
3. **Decouple Remaining Calculation Engines:** Water demand, drainage DFU, pump head, storm sump.
4. **Optional Cleanup:** Confirm whether to delete archived `index-atomep.html` and `atomep_enteam_logo.png`.
