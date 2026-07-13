# Migration matrix

| Existing surface | Shared primitive | Compatibility policy |
| --- | --- | --- |
| Tutor `Button` | `Button` | Tutor adapter maps `tone`, `icon`, and existing size names. |
| Tutor `Card` | `Card` | Tutor adapter preserves `as`, padding controlled by call-site classes. |
| Tutor `Pill` | `Badge` | Tutor keeps the `Pill` export name and maps tones. |
| Tutor `Eyebrow` | `Eyebrow` | Direct semantic-tone mapping. |
| Tutor `ProgressBar` | `ProgressBar` | Adapter converts the existing 0–1 value to the shared 0–100 contract. |
| Tutor `EmptyState` | `EmptyState` | Adapter instantiates the caller-provided icon component. |
| AlgDatViz `Button` | `Button` | Local wrapper preserves `variant`, `size`, and loading props. |
| AlgDatViz `Card` / `Surface` | `Card` / `Surface` | Local wrappers retain accent and elevation props. |
| AlgDatViz `Badge` / `Eyebrow` | matching shared primitive | Local wrappers preserve existing import paths and tone conventions. |
| AlgDatViz `Input` | `Field` target | Remains local in v0.1 because its size/adornment CSS contract is still used heavily. |
| AlgDatViz `Tabs` | `Tabs` target | Remains local in v0.1 to preserve its animated multi-panel track; keyboard behavior matches the shared contract. |
| AlgDatViz `OverlaySheet` | `Sheet` | Product wrapper may retain Framer Motion; focus and dismissal behavior must match the shared contract. |

## Shared guarantees

- Every interactive control has hover, pressed, disabled, and visible focus states.
- Buttons meet the 44px default touch target; compact controls are opt-in.
- Sheets trap focus, close on Escape/backdrop, lock background scrolling, and restore focus.
- Tabs implement roving focus with arrows, Home, and End and skip disabled tabs.
- Motion respects `prefers-reduced-motion`.
- Small semantic text uses the AA-safe `*-ink` token rather than the raw fill color.

## Product-owned surfaces

Tutor keeps adaptive-study components, Firebase state, reading typography, and responsive navigation. AlgDatViz keeps curriculum navigation, topic hues, animation playback, visualization state, and learning canvases.
