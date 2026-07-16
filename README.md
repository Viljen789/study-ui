# @viljen789/study-ui

Shared visual foundations for Tutor and AlgDatViz: warm paper themes, editorial typography, semantic study tones, and accessible React primitives.

```sh
npm install github:Viljen789/study-ui#v0.3.0
```

`v0.5.0` is prepared locally and becomes the recommended pin once its annotated
tag is pushed. Until then, the two sibling applications intentionally keep their
current dependency references; Tutor exercises the local release candidate while
AlgDatViz stays on the last published revision so its remote build remains
reproducible.

```tsx
import "@viljen789/study-ui/tokens.css";
import "@viljen789/study-ui/style.css";
import {
  ActivityHeatmap,
  CommandMenu,
  ComparisonRail,
  FeedbackStack,
  LearningQueue,
  SourceNote,
  StudyOutcome,
  TraceScrubber,
} from "@viljen789/study-ui";
```

Set `data-theme="light"` or `data-theme="dark"` on the document root. Import `base.css` only when the consuming application wants the shared reset and global typography rules.

The root entry includes the component and motion styles. `motion.css` is also exported separately for consumers that assemble CSS explicitly. Motion primitives automatically honor `prefers-reduced-motion`; `TraceScrubber` uses GSAP for a scoped transform/opacity transition and keeps every control functional without animation.

`Metric` and `MetricGroup` provide a semantic, borderless alternative to generic stat cards. `Badge` supports `status`, `tag`, and tabular `count` variants; `Eyebrow` supports sentence-case metadata while retaining the caps compatibility default.

The lesson-level primitives are intentionally structural rather than card-like:
`TraceScrubber` owns playback, scrubbing, keyboard scope, and live narration;
`FeedbackStack` formalizes coaching, retry, reveal, and continue; `ComparisonRail`
aligns alternatives as a semantic comparison table; and `SourceNote` keeps source,
locator, and connected-concept metadata compact.

The study-level patterns follow the same boundary. `CommandMenu` supplies
keyboard, focus, and result semantics while applications retain filtering and
routing. `LearningQueue` standardizes the hierarchy of one recommended move and
its learning-state signals. `ActivityHeatmap` owns only the accessible calendar
layout, not analytics. `StudyOutcome` gives sessions a consistent close while
leaving scoring interpretation and next-step logic with each product.

## Boundaries

The package owns tokens, generic interaction primitives, and reusable structural
study patterns. Routing, persistence, curriculum, mastery logic, analytics,
domain-specific visualizations, product navigation, and icon libraries remain
in consuming applications.

## Releasing

`npm pack` runs the full test, typecheck, and build gate. See
[docs/RELEASING.md](docs/RELEASING.md) for the exact tag and consumer migration
sequence; the `file:` dependencies must not be replaced before the tag exists.

See [docs/MIGRATION.md](docs/MIGRATION.md) for the consumer adapters.
