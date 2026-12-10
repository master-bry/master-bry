# Profile Style Guide

This repository is a public profile system. The visuals should feel technical, intentional and readable before they feel decorative.

## Visual Direction

**Aurora Signal** — a deep-space interface with a calm navy field, an aurora rim (cyan → blue → violet), and emerald / amber signals. The system should feel precise and technical before it feels decorative: fine grids, defined corner brackets, compact mono labels and generous negative space.

Use visuals when they clarify structure, navigation or project identity. Do not add a large SVG just because a section feels short.

## SVG Layout Rules

- Design major SVGs with a clear reading path.
- Keep title, body and footer bands visually separated.
- Leave generous internal padding; GitHub scales images down aggressively.
- Avoid text sitting on animated routes, bright borders or dense lines.
- Use cards and nodes only when they explain a real concept.
- Keep text at least one full line above footer rules and labels.
- Render-check any major SVG after layout changes.
- Use `Space Grotesk` for display type and `JetBrains Mono` for labels, both with `sans-serif` / `monospace` fallbacks. No emoji inside SVG text.

## Color Use

| Role | Color |
| --- | --- |
| Background gradient | `#050a16` → `#081426` → `#0a1b32` |
| Panel | `#0b1729`, raised `#0e1e35` |
| Border / grid | `#1b304c`, soft `#13253d` |
| Primary signal (cyan) | `#22d3ee` |
| Secondary signal (blue) | `#3b82f6` |
| Aurora accent (violet) | `#8b5cf6` |
| System state (emerald) | `#34d399` |
| Highlight (amber) | `#fbbf24` |
| Alert (rose) | `#fb7185` |
| Body text | `#eaf2ff`, muted `#93a8c6`, dim `#6e86a6` |

Use the signal colors as accents, not as full-panel fills. The cyan → blue → violet rim is the shared signature; emerald and amber carry state. A page should not read as one color only.

## Motion

Follow [Motion System](./MOTION_SYSTEM.md) for timing and intensity. Borders move slowly, core nodes pulse slightly, and routes feel like slow signal flow.

## Alt Text

Every image embedded in Markdown needs meaningful alt text that names its function:

```html
<img src="../assets/svg/system/profile_architecture.svg" alt="Profile architecture from README to website, projects, labs, domains and collaboration" />
```

Avoid generic alt text such as `image`, `banner` or a repeated filename.

## Spacing

- Use `width="82%"` for hero cards that need breathing room.
- Use `32%` for three-card rows and `45%` for two-card rows.
- Separate large SVGs with a divider or a short paragraph.

## When Not To Add Another Visual

Do not add a new SVG when a text link is clearer, the section already has a strong anchor, the layout repeats a nearby pattern, or the content is not stable enough to maintain. Improve wording, spacing or navigation first.
