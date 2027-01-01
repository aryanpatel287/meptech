# Design Tokens & UI Guidelines (MEPTech Consultant)

Referenced from `docs/DESIGN.md` and implemented in `assets/css/tokens.css`:

## 1. Color System
- **Primary CTA (Orange):** `--o` / `--primary` (`#ff7a00`), hover `#e66e00`, text `--on-primary` (`#12294a`).
- **Brand Blue:** `--b` / `--brand-blue` (`#29599f`), hover `#1f467f`, text `#ffffff`.
- **Ink & Deep Navy:** `--d` / `--ink` (`#12294a`), secondary body `#52627a`, muted `#6c7d96`.
- **Surfaces:**
  - Canvas: `#ffffff` (dark: `#0b192e`)
  - Ice-Blue Band: `--p` / `--canvas-soft` (`#f3f6fa`, dark: `#10233e`)
  - Card: `#ffffff` (dark: `#12294a`)
  - Footer / Dark Surface: `--surface-dark` (`#12294a`, dark: `#071222`)
- **Borders:** `--hairline` (`#dde4ee`), `--hairline-strong` (`#c8d3e3`).
- **Semantics:**
  - Pass/Success: `#16a34a` (`#dcfce7` tint)
  - Fail/Error: `#dc2626` (`#fee2e2` tint)
  - Warning: `#c25e00` (`#fff3e6` tint)

## 2. Typography
- **Primary Font:** `'Inter', 'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif`
- **Monospace / Numbers:** `'JetBrains Mono', 'SF Mono', Consolas, monospace` with `font-variant-numeric: tabular-nums`.

## 3. Shapes & Radii
- Tool portal cards: `0px` (`--radius-none`) with `4px` top blue bar turning orange on hover.
- Calculator controls, inputs, buttons, and cards: `4px` (`--radius-sm` / `--radius-md` / `--radius-lg`).
- Badges/tags only: `9999px` (`--radius-pill`).

## 4. Key Component Classes
- `.mep-nav`, `.mep-nav-inner`, `.mep-logo`, `.mep-logo-plate`, `.mep-nav-links`, `.mep-nav-toggle`, `.mep-back`.
- `.hero`: Solid royal blue with `10px` orange bottom bar.
- `.tool-card` & `.tool-card--pending` (disabled Coming Soon card).
- `.expertise-grid` & `.expertise-item`.
- `.btn-primary` / `.btn-calc` (orange `#ff7a00` with navy `#12294a` text).
- `.footer` (deep navy `#12294a` with `4px` orange top rule).
