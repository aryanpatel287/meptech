# Current Sprint: MEPTech Consultant Rebrand & Modularization

**Sprint Objective:** Fully rebrand the portal, shared CSS design system, all 11 engineering calculators, export templates, and context documentation for **MEPTech Consultant**.

## Status: MEPTech Rebrand & Wiring Complete

### Completed Milestones
- [x] **Legacy Archive Preserved:** Old Atomep portal renamed by user to `index-atomep.html` and kept untouched (verified by SHA-256).
- [x] **Brand Asset Extraction:** Extracted 800×142 PNG logo from `index meptech.html` to `assets/img/meptech-logo.png` (67,437 bytes) replacing 89 KB inline base64.
- [x] **Centralized MEPTech CSS Design System:**
  - Updated `assets/css/tokens.css` with MEPTech palette (`#29599f`, `#ff7a00`, `#12294a`, `#f3f6fa`, `#dde4ee`, `#52627a`), crisp architectural radii, semantic tint helpers, and deep-navy dark mode overrides.
  - Updated `assets/css/layout.css` (renamed `.aet-*` → `.mep-*`, fixed dark-mode selector scoping with `:root:not([data-theme="light"])`, added MEPTech blue hero with `10px` orange bottom rule, orange `h2` left bars, navy footer).
  - Updated `assets/css/components.css`, `forms.css`, and `tables.css` (orange primary CTAs, 4px blue→orange tool cards, `.tool-card--pending`, `.expertise-grid`, blue active tabs and focus rings).
- [x] **Active Portal Cutover (`index.html`):** Replaced `index meptech.html` with clean shared-CSS `index.html`, wired all 11 existing calculators with `.html` extensions (fixed `nbc2026_water_demand_calculator_v2` → `nbc_2026_water_demand_calculator.html`), kept `Fire fighting design` as a disabled `Coming Soon` placeholder.
- [x] **All 11 Calculator HTML Files Rebranded & Reverse-Wired:** Replaced Atomep Enteam nav bars and SVGs with `MEPTech Consultant` nav + `assets/img/meptech-logo.png` + `.mep-*` classes, fixed `#about` → `#expertise`, updated back links to `index.html#tools`, added missing `aria-label` on 3 mobile nav toggles.
- [x] **Page & Export Color Harmonization:** Fixed `#0a1118` contrast bug in `water_softener_plant_designer.html`, aligned export button blues in `ai_dm_plant_platform.html` and `pump-head-calculator.html`, and updated Word/PDF export template palettes across 7 tool files (zero calculation formula changes).
- [x] **Context Docs Synced:** Updated `docs/DESIGN.md`, `docs/REPO_CONTEXT.md`, `docs/CURRENT_SPRINT.md`, and `docs/ai/*.md`.

### Next Backlog
- [ ] Build `firefighting_calculator.html` (currently disabled `Coming Soon` placeholder on `index.html`).
- [ ] Add Light/Dark theme toggle button in `.mep-nav` with `localStorage` persistence.
- [ ] Decouple remaining calculation engines (`water_demand_engine.js`, `drainage_engine.js`, `pump_head_engine.js`, `storm_sump_engine.js`).
- [ ] Manual visual review in browser (`file:///` offline + mobile 375px + dark mode).
