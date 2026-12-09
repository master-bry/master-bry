# Profile Style Guide

This repository is a public profile system. The visuals should feel technical, intentional and readable before they feel decorative.

## Visual Direction

A calm system interface: dark slate background, bright signal colors, compact labels and enough spacing for GitHub Markdown rendering.

Use visuals when they clarify structure, navigation or project identity. Do not add a large SVG just because a section feels short.

## SVG Layout Rules

- Design major SVGs with a clear reading path.
- Keep title, body and footer bands visually separated.
- Leave generous internal padding; GitHub scales images down aggressively.
- Avoid text sitting on animated routes, bright borders or dense lines.
- Use cards and nodes only when they explain a real concept.
- Render-check any major SVG after layout changes.
- Use `JetBrains Mono` with a `monospace` fallback. No emoji inside SVG text.

## Color Use

| Role | Color |
| --- | --- |
| Background | `#0f172a` |
| Panel | `#111c33` |
| Border | `#1e293b` |
| Primary signal (sky) | `#0ea5e9` |
| System state (green) | `#22c55e` |
| Highlight (amber) | `#f59e0b` |
| Body text | `#e2e8f0`, muted `#94a3b8` |

Use the signal colors as accents, not as full-panel fills. A page should not read as one color only.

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
