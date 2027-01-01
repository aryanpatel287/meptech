# MEPTech Consultant Full Rebrand, Design Tokens & Wiring Plan

> **Status:** Approved & executing inline (2027-01-01).
> **For agentic workers:** Executed via `superpowers:executing-plans`.

**Goal:** Fully rebrand the project for **MEPTech Consultant**: preserve the user's archived `index-atomep.html` untouched, promote `index meptech.html` to `index.html`, extract the embedded MEPTech logo to `assets/img/meptech-logo.png`, replace the Expo tokens/styles in `assets/css/*` with the MEPTech design system (`#29599f`, `#ff7a00`, `#12294a`, `#f3f6fa`, `#dde4ee`), rename `.aet-*` classes to `.mep-*`, rebrand and wire all 11 calculator HTML files bidirectionally with `index.html`, harmonize residual hardcoded tool/export colors, and update all project context docs.

## Confirmed Decisions

1. **Legacy portal:** User already renamed old `index.html` → `index-atomep.html` (leave untouched; SHA-256 baseline recorded). Keep `atomep_enteam_logo.png` alongside the archive unless user requests deletion later.
2. **Active portal:** Rename `index meptech.html` → `index.html` (clean links `href="index.html"`, no `%20` encoding needed).
3. **Brand name:** `MEPTech Consultant` (matching `index meptech.html` and the extracted 800×142 PNG logo).
4. **Missing 12th tool (`firefighting_calculator`):** Keep the Fire fighting card as a **disabled Coming Soon placeholder** (no broken `href`, `aria-disabled="true"`).
5. **Water demand link:** Wire `nbc2026_water_demand_calculator_v2` → `nbc_2026_water_demand_calculator.html` (all 11 active links include `.html` for `file:///` offline portability).
6. **Typography:** Keep `Inter` + `JetBrains Mono` (`tabular-nums` for aligned numbers/tables) with `'Segoe UI', system-ui, sans-serif` fallback.
7. **Class naming:** Rename `.aet-*` (`.aet-nav`, `.aet-logo`, `.aet-back`, `.aet-menu-open`) to `.mep-*` across `assets/css/layout.css`, `index.html`, and all 11 calculator HTML files so zero Atomep identifiers remain in active code.

## Execution Checklist

- [x] **Task 1:** Baseline SHA-256 of `index-atomep.html` & extract `assets/img/meptech-logo.png` (800×142, 67,437 bytes).
- [ ] **Task 2:** Update `assets/css/tokens.css`, `layout.css`, `components.css`, and `forms.css` to MEPTech palette, crisp architectural styles, `.mep-*` classes, and dark-mode selector fix (`:root:not([data-theme="light"])`).
- [ ] **Task 3:** Convert `index meptech.html` into `index.html` (linked to shared CSS + `assets/img/meptech-logo.png`, all 11 `.html` links wired, disabled `Coming Soon` Fire fighting card, responsive mobile menu & skip link). Remove old `index meptech.html`.
- [ ] **Task 4:** Rebrand & reverse-wire all 11 calculator HTML files (`MEPTech Consultant` nav + logo + `.mep-*` classes + `aria-label` fixes on 3 files + `index.html#tools`/`#expertise`/`#contact` links).
- [ ] **Task 5:** Harmonize residual hardcoded colors in tool `<style>` blocks (incl. `water_softener_plant_designer.html` `#0a1118` contrast fix) and PDF/Word export templates (zero math changes).
- [ ] **Task 6:** Update all project context docs (`docs/DESIGN.md`, `docs/CURRENT_SPRINT.md`, `docs/REPO_CONTEXT.md`, `docs/ai/*.md`), verify `index-atomep.html` SHA-256 unchanged, run `node tests/pipe_sizing_engine.test.js`, and run automated link/brand/CSS verification.

## Verification Targets

- `index-atomep.html` SHA-256 unchanged: `2429dfe0172eb38b46c97faf8a9ab50de9ddb025389ca0014f7c868d939331a6`.
- `node tests/pipe_sizing_engine.test.js`: 10/10 passed.
- Zero broken `href`/`src` targets across `index.html` and all 11 calculators.
- Zero `atomep`/`enteam`/`aet-` references remaining in active HTML/CSS/docs (except historical note referencing archived `index-atomep.html` and `docs/AUDIT_REPORT.md` if preserved as historical record).
