# @viljen789/study-ui

Shared visual foundations for Tutor and AlgDatViz: warm paper themes, editorial typography, semantic study tones, and accessible React primitives.

```sh
npm install github:Viljen789/study-ui#v0.3.0
```

```tsx
import "@viljen789/study-ui/tokens.css";
import "@viljen789/study-ui/style.css";
import { Button, Card, Metric, MetricGroup, ProgressBar, Reveal } from "@viljen789/study-ui";
```

Set `data-theme="light"` or `data-theme="dark"` on the document root. Import `base.css` only when the consuming application wants the shared reset and global typography rules.

The root entry includes the component and motion styles. `motion.css` is also exported separately for consumers that assemble CSS explicitly. Motion primitives (`Reveal`, `Stagger`, `AnimatedNumber`, `CompletionMark`, `ProgressTransition`, `Stepper`, and `SpotlightSurface`) are dependency-free and automatically honor `prefers-reduced-motion`.

`Metric` and `MetricGroup` provide a semantic, borderless alternative to generic stat cards. `Badge` supports `status`, `tag`, and tabular `count` variants; `Eyebrow` supports sentence-case metadata while retaining the caps compatibility default.

## Boundaries

The package owns tokens and generic interaction primitives. Routing, persistence, curriculum, mastery logic, visualizations, product navigation, and icon libraries remain in consuming applications.

## Releasing

1. Run `npm test && npm run typecheck && npm run build`.
2. Update the version.
3. Commit and create an annotated `vX.Y.Z` tag.
4. Push the commit and tag. Consumers pin the tag deliberately.

See [docs/MIGRATION.md](docs/MIGRATION.md) for the consumer adapters.
