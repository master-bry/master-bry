# Visual Audit

This audit defines the quality bar for the README and docs SVGs.

## Audit Scope

Major visuals: SVGs used as navigation, headers, lab cards, project cards, profile maps, collaboration panels and domain diagrams under `docs/assets/svg/`.

## Current Standard

| Requirement | Standard |
| --- | --- |
| Text readability | Text fits inside its container and stays readable at README widths. |
| Layout | Shapes, labels and routes do not overlap. |
| Spacing | Dense panels have clear gutters between title, content and footer. |
| Motion | Border motion is slow, pulses are subtle, routes are staggered. |
| Repetition | New SVGs use a distinct composition unless part of a matched set. |
| Accessibility | Every major SVG usage has useful alt text. |

## README-Level Visuals

| Asset | Role | Decision |
| --- | --- | --- |
| `docs/assets/svg/pages/system_access_title.svg` | Section title | Keep. Clear entry point for the portal area. |
| `docs/assets/svg/system/portal_main.svg` | Identity and portfolio card | Keep prominent. |
| `docs/assets/svg/system/web_lab.svg`, `mobile_lab.svg`, `data_lab.svg` | Lab routes | Keep as a matched set. |
| `docs/assets/svg/system/explore_labs_button.svg` | Labs call to action | Keep. |
| `docs/assets/svg/pages/core_panel.svg` | Identity panel | Keep. |
| `docs/assets/svg/system/profile_architecture.svg` | System map | Keep below the core panel. |
| `docs/assets/svg/pages/tech_projects_panel.svg` | Projects route | Keep as navigation, not a hero. |
| `docs/assets/svg/pages/domains_panel.svg` | Domains route | Keep as navigation, not a hero. |
| `docs/assets/svg/pages/collaboration_panel.svg` | Collaboration route | Keep near the contact section. |

## Docs-Level Visuals

| Asset group | Standard |
| --- | --- |
| Navigation SVGs | Consistent size and simple labels. |
| Project cards | Slow border animation, no competing motion across all cards. |
| Collaboration diagrams | More structured than project cards. |
| Domain diagrams | Unique compositions for the domain map and principles. |

## Restraint Rule

Do not add a new major visual if a text section would be clearer.

## Verification

Run the local checks after moving or adding assets:

```bash
npm run check
```

For layout-sensitive SVG edits, also inspect the rendered result in GitHub preview or a browser before committing.
