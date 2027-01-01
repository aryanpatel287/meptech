# System Architecture & Technical Context

## 1. Project Overview
The **MEPTech Consultant Engineering Tools Portal** is a web-based engineering suite for preliminary MEP (mechanical, electrical, plumbing), fire fighting, water, and environmental calculations compliant with:
- **NBCS 2026** (National Building Construction Standards — Water supply & Drainage)
- **Indian Standards (IS)** (e.g., IS 16220:2014 for storm water sumps)
- **CPHEEO Manuals** (water supply & sewerage)

## 2. Hard Architectural Constraints
- **Client-Side Computation:** Zero backend, zero database, zero authentication. All calculations run strictly in the browser.
- **Portability:** Must support both static web hosting (Vercel, Netlify, Nginx) and direct `file:///` local disk execution without CORS or build errors. All internal links must include `.html`.
- **Vanilla Stack:** Remains vanilla HTML/JS/CSS to preserve instant offline usability.

## 3. Centralized Asset Architecture (`/assets/`)
```
assets/
├── img/
│   └── meptech-logo.png  # Shared 800×142 PNG brand logo
├── css/
│   ├── tokens.css        # MEPTech tokens (#29599f, #ff7a00, #12294a, #f3f6fa), Inter/JetBrains fonts, radii
│   ├── layout.css        # 64px sticky header (.mep-nav), blue hero, navy footer, back button (.mep-back)
│   ├── components.css    # Tool cards, .tool-card--pending, .expertise-grid, orange CTAs, tabs, alerts
│   ├── forms.css         # 42px inputs, selects, radio/toggle groups, blue focus ring, tabular-nums
│   └── tables.css        # Responsive data tables with sticky headers, tabular numerals
└── js/
    └── engines/
        └── pipe_sizing_engine.js
```

## 4. Engineering Engine Decoupling Pattern
Calculation formulas are extracted from DOM handlers into pure functions in `/assets/js/engines/` using a dual export wrapper (`module.exports` + `window.*`) for both Node.js TDD and offline `file:///` compatibility.

## 5. Active File Inventory & Routing (Case-Sensitive Lowercase Standard)
1. `index.html` (Active MEPTech Consultant portal — 11 active tools + 1 disabled Coming Soon Fire fighting card)
2. `nbc_2026_water_demand_calculator.html`
3. `nbcs_2026_pipe_size_calculator.html`
4. `nbcs_2026_drainage_calculator.html`
5. `storm_sump_design_tool.html`
6. `water_treatment_plant_designer.html`
7. `water_softener_plant_designer.html`
8. `ro_plant_sizing_calculator.html`
9. `ai_dm_plant_platform.html`
10. `stp_design_calculator.html`
11. `heat_pump_sizing_tool.html`
12. `pump-head-calculator.html`

*(Archived reference only: `index-atomep.html` and `atomep_enteam_logo.png`.)*
