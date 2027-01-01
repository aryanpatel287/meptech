# Repo Context — MEPTech Consultant Engineering Tools Portal

## Overview

This repository is a **browser-based engineering calculation suite** for **MEPTech Consultant**, an Indian MEP, fire fighting, water, and environmental engineering consultancy. It provides 11 active single-file HTML calculators (plus a disabled `Coming Soon` placeholder for Fire fighting design) for preliminary MEP design of water supply, drainage, wastewater treatment, and HVAC/heating systems. All tools run client-side in the browser — no server, no login, no installation. Computation is local and private.

**Primary audience:** MEP consultants, engineers, and project designers in India who need quick, code-compliant preliminary sizing before detailed design or procurement.

## Conventions & Tech Stack

- **Modular Web Apps:** Each calculation tool runs fully client-side (no server, no backend, zero installation).
- **Centralized CSS Design System:** Stored in `/assets/css/` (`tokens.css`, `layout.css`, `components.css`, `forms.css`, `tables.css`), linked across `index.html` and all 11 calculators.
- **Design System (per `docs/DESIGN.md`):** MEPTech Consultant palette — Royal Blue (`#29599f`), Accent Orange (`#ff7a00`), Deep Navy (`#12294a`), Ice-Blue Band (`#f3f6fa`), Hairline (`#dde4ee`), Body (`#52627a`). Typography uses `Inter` (fallback `'Segoe UI', system-ui, sans-serif`) + `JetBrains Mono` (`tabular-nums` for numbers).
- **Brand Asset:** Shared logo stored at `assets/img/meptech-logo.png` (800×142 PNG).
- **Code references:** Indian Standards (IS) and National Building Construction Standards (NBCS 2026). Results are explicitly labelled **preliminary** and must be verified against manufacturer curves and applicable IS/NBC codes before procurement.
- **File naming:** All active tools use lowercase filenames with `.html` extensions on disk and in every link for full `file:///` offline portability.
- **Class naming:** Shared portal chrome uses `.mep-*` classes (`.mep-nav`, `.mep-logo`, `.mep-logo-plate`, `.mep-nav-links`, `.mep-nav-toggle`, `.mep-back`, `.mep-menu-open`).

## File Inventory

| File | Purpose |
|---|---|
| `index.html` | Active MEPTech Consultant landing portal (hero, 4 categorized tool groups, 11 active tools + 1 disabled Coming Soon Fire fighting card, 6-card Expertise grid, Contact, Footer). |
| `index-atomep.html` | Archived legacy portal kept untouched for reference (not linked by any active tool). |
| `pump-head-calculator.html` | Pump sizing: TDH, friction (Darcy-Weisbach + Hazen-Williams), NPSH, pump/system curves, power, material recommendation, PDF/Word/Excel export. |
| `nbc_2026_water_demand_calculator.html` | Building water demand per NBCS 2026 (occupancy + fixture-based). |
| `nbcs_2026_pipe_size_calculator.html` | Water supply pipe sizing per NBCS 2026 (flow, velocity, pressure loss). |
| `nbcs_2026_drainage_calculator.html` | Internal/external drainage, DFU-based pipe sizing per NBCS 2026 Part E Section 2. |
| `storm_sump_design_tool.html` | Basement storm sump via Rational Method (IS 16220:2014 + CPHEEO), incl. fire-fighting LPM per NBC 2016. |
| `water_treatment_plant_designer.html` | WTP design: intake, filtration, disinfection, clear-water sump. |
| `water_softener_plant_designer.html` | Softener plant: resin volume, salt requirement, regeneration cycle. |
| `ro_plant_sizing_calculator.html` | RO plant sizing: recovery, flux, permeate for residential/commercial/hospital/hotel. |
| `ai_dm_plant_platform.html` | AI-powered DM (demineralised) plant design intelligence for hospitals. |
| `stp_design_calculator.html` | Sewage treatment plant: capacity, MBBR/MBR selection, aeration, sludge. |
| `heat_pump_sizing_tool.html` | Heat pump sizing/kW calculator for hospitals, hotels, hostels, schools, airports, residential. |
| `assets/img/meptech-logo.png` | Shared MEPTech Consultant logo (800×142 PNG). |
| `assets/css/` | Centralized design tokens and styles (`tokens.css`, `layout.css`, `components.css`, `forms.css`, `tables.css`). |
| `assets/js/engines/` | Decoupled pure calculation engines (`pipe_sizing_engine.js`). |
| `tests/` | Automated unit tests executed via Node.js (`tests/pipe_sizing_engine.test.js`). |

## Modular Engineering Engines Pattern

Calculation logic is extracted from UI event listeners into pure functions in `/assets/js/engines/` with dual CommonJS/browser exports so tests run in Node.js while HTML files work directly via `file:///`.

## Working Directory Notes

- Not a git repository. Files are edited in place.
- `atomep_enteam_logo.png` remains only as a companion asset for the archived `index-atomep.html`.
