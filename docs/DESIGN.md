---
version: 2.0
name: MEPTech-Consultant-design-system
description: MEPTech Consultant engineering portal and calculator design system. Architectural, crisp, field-ready aesthetics pairing Royal Blue (`#29599f`) structural chrome, Accent Orange (`#ff7a00`) primary CTAs and section bars, Deep Navy (`#12294a`) typography and footer surfaces, and soft Ice-Blue (`#f3f6fa`) alternating bands over a pure white canvas.
---

# MEPTech Consultant Design System

## 1. Core Brand Palette (from `assets/css/tokens.css`)

| Role | Token | Raw Alias | Light Hex | Dark Hex |
|---|---|---|---|---|
| Brand Primary Blue | `--brand-blue` | `--b` | `#29599f` | `#4b83d1` |
| Brand Blue Active | `--brand-blue-active` | `--b-dark` | `#1f467f` | `#6296e0` |
| Primary CTA / Accent Orange | `--primary` | `--o` | `#ff7a00` | `#ff7a00` |
| CTA Active Orange | `--primary-active` | `--o-dark` | `#e66e00` | `#ff922b` |
| Ink / Deep Navy / Footer | `--ink` / `--surface-dark` | `--d` | `#12294a` | `#f1f5f9` (ink) / `#071222` (dark surface) |
| Soft Ice-Blue Band | `--canvas-soft` | `--p` | `#f3f6fa` | `#10233e` |
| Canvas / Card Surface | `--canvas` / `--surface-card` | — | `#ffffff` | `#0b192e` / `#12294a` |
| Secondary Body Text | `--body` | — | `#52627a` | `#b8c7dc` |
| Hairline Border | `--hairline` | — | `#dde4ee` | `#213a5e` |
| Strong Border | `--hairline-strong` | — | `#c8d3e3` | `#2d4c79` |

### Semantic Status Tokens
- **Success / Pass:** `#16a34a` (`--semantic-success`), bg `#dcfce7` (`--semantic-success-bg`)
- **Error / Fail:** `#dc2626` (`--semantic-error`), bg `#fee2e2` (`--semantic-error-bg`)
- **Warning:** `#c25e00` (`--accent-warning`), bg `#fff3e6` (`--accent-warning-bg`)

## 2. Typography
- **UI Sans (`--font-sans`):** `'Inter', 'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif`
- **Numeric / Code (`--font-mono`):** `'JetBrains Mono', 'SF Mono', Consolas, monospace`
- **Rule:** All numeric readouts, inputs, and table columns must use `font-variant-numeric: tabular-nums`.

## 3. Architectural Geometry & Radii
- Tool cards on landing portal: `--radius-none` (`0px`), `1px solid var(--hairline)`, `4px solid var(--brand-blue)` top accent turning `var(--o)` on hover.
- Buttons / inputs / cards inside calculators: crisp `--radius-sm` / `--radius-md` (`4px`).
- Status tags / badges only: `--radius-pill` (`9999px`).

## 4. Signature Components
- **`.mep-nav`:** 64px sticky top navigation with crisp white logo plate (`assets/img/meptech-logo.png`, 800×142 PNG) and `MEPTech Consultant` wordmark.
- **`.hero`:** Solid `#29599f` blue background, white headline, orange CTA (`#ff7a00` fill, `#12294a` ink), `10px solid #ff7a00` bottom border.
- **`.section-head h2`:** `border-left: 8px solid var(--o); padding-left: 14px;`.
- **`.category-heading`:** Blue category titles (`Fire and safety`, `Plumbing and drainage`, `Water and wastewater treatment`, `Heating`).
- **`.tool-card--pending`:** Muted disabled card for unreleased tools (`Fire fighting design` — `Coming Soon`, no `href`, `aria-disabled="true"`).
- **`.expertise-grid`:** 6-item grid with `2px solid var(--brand-blue)` top rules.
- **`.mep-back`:** Back-to-tools link (`index.html#tools`) on every calculator page.
- **`.footer`:** Deep navy (`#12294a`) footer with white text and `4px solid var(--o)` top rule.
