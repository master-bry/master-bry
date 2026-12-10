# Visual Audit

This audit defines the quality bar for the README and docs SVGs. The shared system is **Aurora Signal**: navy depths, a cyan → blue → violet rim, emerald / amber state signals, fine grids and mono labels.

## Audit Scope

Major visuals: SVGs used as navigation, headers, lab cards, project cards, profile maps, collaboration panels and domain diagrams under `docs/assets/svg/`. Generated telemetry (`assets/stats.svg`, `assets/trophies.svg`) follows the same palette through `scripts/generate-stats.mjs`.

## Current Standard

| Requirement | Standard |
| --- | --- |
| Text readability | Text fits inside its container and stays readable at README widths. |
| Layout | Shapes, labels and routes do not overlap; no text sits on a footer rule. |
| Spacing | Dense panels have clear gutters between title, content and footer. |
| Palette | Navy gradient field, aurora rim, one primary signal per composition plus a state accent. |
| Type | `Space Grotesk` display, `JetBrains Mono` labels, consistent fallbacks. |
| Motion | Border motion is slow, pulses are subtle, routes are staggered. |
| Repetition | New SVGs use a distinct composition unless part of a matched set. |
| Accessibility | Every major SVG usage has useful alt text. |

## README-Level Visuals

| Asset | Role | Decision |
| --- | --- | --- |
| `assets/header.svg` | Hero banner | Keep full-width. Identity, status and monogram card. |
| `docs/assets/svg/system/start_here_control_surface.svg` | First navigation | Keep directly under the intro. |
| `docs/assets/svg/system/web_lab.svg`, `mobile_lab.svg`, `data_lab.svg` | Lab routes | Keep as a matched set with per-lab accent. |
| `docs/assets/svg/system/portal_main.svg` | Identity card | Keep as the compact profile summary. |
| `docs/assets/svg/pages/core_panel.svg` | Identity panel | Keep for the docs portal. |
| `docs/assets/svg/system/profile_architecture.svg` | System map | Keep as the structural overview. |
| `docs/assets/svg/pages/tech_projects_panel.svg` | Projects route | Keep as navigation, not a hero. |
| `docs/assets/svg/pages/domains_panel.svg` | Domains route | Keep as navigation, not a hero. |
| `docs/assets/svg/pages/collaboration_panel.svg` | Collaboration route | Keep near the contact section. |
| `docs/assets/svg/meta/*.svg` | Profile system footer cards | Keep as a matched 11-card live set: 9 standard cards plus 2 wide cards, slow border flow and one pulsing node each. |
| `assets/stats.svg`, `assets/trophies.svg` | Telemetry | Generated; never hand-edit. |

## Docs-Level Visuals

| Asset group | Standard |
| --- | --- |
| Navigation SVGs | Consistent 300×100 frame and simple labels. |
| Profile system cards | Matched 280×150 set (420×150 for two wide cards); slow signal routes and staggered border motion. |
| Project cards | Slow border animation, no competing motion across all cards. |
| Collaboration diagrams | More structured than project cards; signal color per track. |
| Domain diagrams | Unique compositions for the domain radar and principles. |

## Motion Baseline

Every interactive system, navigation, page and project SVG carries the same liveness baseline: a slow dashed rim (`18s-24s`), a pulsing top hairline (`9.5s-11s`), one traveling signal segment (`15s-18s`) and gently breathing ambient glows (`13s-17s`). Static geometry, labels and footer rules are never moved by the pass, so text stays readable when motion is disabled. Large panels stay calm: the baseline adds flow, not competing local loops.

## Restraint Rule

Do not add a new major visual if a text section would be clearer.

## Verification

Run the local checks after moving or adding assets:

```bash
npm run check
```

For layout-sensitive SVG edits, also render the SVG in a browser and confirm that no text leaves its card, collides with another label or crosses a footer rule. Regenerate telemetry with:

```bash
node scripts/generate-stats.mjs
```
