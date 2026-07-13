# @viljen789/study-ui

Shared visual foundations for Tutor and AlgDatViz: warm paper themes, editorial typography, semantic study tones, and accessible React primitives.

```sh
npm install github:Viljen789/study-ui#v0.1.0
```

```tsx
import "@viljen789/study-ui/tokens.css";
import "@viljen789/study-ui/style.css";
import { Button, Card, ProgressBar } from "@viljen789/study-ui";
```

Set `data-theme="light"` or `data-theme="dark"` on the document root. Import `base.css` only when the consuming application wants the shared reset and global typography rules.

## Boundaries

The package owns tokens and generic interaction primitives. Routing, persistence, curriculum, mastery logic, visualizations, product navigation, and icon libraries remain in consuming applications.

## Releasing

1. Run `npm test && npm run typecheck && npm run build`.
2. Update the version.
3. Commit and create an annotated `vX.Y.Z` tag.
4. Push the commit and tag. Consumers pin the tag deliberately.

See [docs/MIGRATION.md](docs/MIGRATION.md) for the consumer adapters.
