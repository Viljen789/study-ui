# Migration matrix

| Existing surface                         | Shared primitive                        | Compatibility policy                                                                                                               |
| ---------------------------------------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Tutor `Button`                           | `Button`                                | Tutor adapter maps `tone`, `icon`, and existing size names.                                                                        |
| Tutor `Card`                             | `Card`                                  | Tutor adapter preserves `as`, padding controlled by call-site classes.                                                             |
| Tutor `Pill`                             | `Badge`                                 | Tutor keeps the `Pill` export name and maps tones.                                                                                 |
| Tutor `Eyebrow`                          | `Eyebrow`                               | Direct semantic-tone mapping.                                                                                                      |
| Tutor `ProgressBar`                      | `ProgressBar`                           | Adapter converts the existing 0–1 value to the shared 0–100 contract.                                                              |
| Tutor `EmptyState`                       | `EmptyState`                            | Adapter instantiates the caller-provided icon component.                                                                           |
| AlgDatViz `Button`                       | `Button`                                | Local wrapper preserves `variant`, `size`, and loading props.                                                                      |
| AlgDatViz `Card` / `Surface`             | `Card` / `Surface`                      | Local wrappers retain accent and elevation props.                                                                                  |
| AlgDatViz `Badge` / `Eyebrow`            | matching shared primitive               | Local wrappers preserve existing import paths and tone conventions.                                                                |
| AlgDatViz `Input`                        | `Field` target                          | Remains local in v0.1 because its size/adornment CSS contract is still used heavily.                                               |
| AlgDatViz `Tabs`                         | `Tabs` target                           | Remains local in v0.1 to preserve its animated multi-panel track; keyboard behavior matches the shared contract.                   |
| AlgDatViz `OverlaySheet`                 | `Sheet`                                 | Product wrapper may retain Framer Motion; focus and dismissal behavior must match the shared contract.                             |
| Tutor daily goal values                  | `AnimatedNumber` + `ProgressTransition` | Counts animate only when values change; completion remains fully legible without motion.                                           |
| Tutor onboarding guide                   | `Stepper`                               | Product content and navigation remain local; the shared primitive owns step state and keyboard-accessible controls.                |
| Tutor activity grids                     | `Reveal` + `Stagger`                    | Page structure remains local; shared timing prevents unrelated one-off entrance animations.                                        |
| Tutor / AlgDatViz primary recommendation | `SpotlightSurface`                      | Used only on the highest-priority action surface and disabled for coarse pointers.                                                 |
| Tutor / AlgDatViz completion feedback    | `CompletionMark`                        | Replaces decorative celebration with a semantic, reduced-motion-safe completion state.                                             |
| Tutor / AlgDatViz stat-card grids        | `MetricGroup` + `Metric`                | Semantic description lists with shared dividers replace repeated bordered cards.                                                   |
| Repeated pills and all-caps labels       | `Badge` variants + `Eyebrow.casing`     | Counts use tabular figures; sentence-case metadata is opt-in during compatibility migration.                                       |
| AlgDatViz scene playback                 | `TraceScrubber`                         | TopicScrolly keeps scene state; shared UI owns controls, scrubbing, keyboard scope, status markers, narration, and reduced motion. |
| AlgDatViz lesson correction flow         | `FeedbackStack`                         | LessonCheck keeps grading and retry state; shared UI owns coaching, reveal, retry, and continue presentation.                      |
| AlgDatViz comparison cards               | `ComparisonRail`                        | Content is adapted to an aligned semantic table with horizontal overflow rather than independent cards.                            |
| Tutor connected-note header              | `SourceNote`                            | Existing provenance and connected-concept copy moves into a compact citation treatment.                                            |
| Tutor global library search              | `CommandMenu` + command parts           | Tutor keeps filtering, prerequisite routing, and direct-access policy; shared UI owns focus, shortcuts, and result interaction.    |
| Tutor daily recommendation               | `LearningQueue`                         | Tutor keeps recommendation and navigation logic while the shared section owns hierarchy, learning-state signals, and action slots. |
| Tutor review activity                    | `ActivityHeatmap`                       | Tutor keeps analytics and local-date labels; shared UI owns the accessible calendar layout and intensity presentation.             |
| Tutor drill completion                   | `StudyOutcome`                          | Tutor keeps session copy and routes; shared UI owns the calm completion hierarchy and action placement.                            |

## Shared guarantees

- Every interactive control has hover, pressed, disabled, and visible focus states.
- Buttons meet the 44px default touch target; compact controls are opt-in.
- Sheets trap focus, support explicit initial focus, close on Escape/backdrop, lock background scrolling, and restore focus.
- Tabs implement roving focus with arrows, Home, and End and skip disabled tabs.
- Motion respects `prefers-reduced-motion`.
- Shared motion animates only opacity and transforms; pointer spotlights are omitted on touch-first input.
- Small semantic text uses the AA-safe `*-ink` token rather than the raw fill color.

## Product-owned surfaces

Tutor keeps adaptive-study logic, Firebase state, reading typography, and responsive navigation. AlgDatViz keeps curriculum navigation, topic hues, playback state, visualization state, and learning canvases.
