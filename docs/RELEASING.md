# Releasing study-ui

Tutor uses a sibling `file:` dependency during shared-package work. AlgDatViz
stays on a published git revision until the release candidate is tagged, keeping
its independent deployment reproducible.

## Publish a tagged release

1. Confirm `package.json` carries the intended version.
2. Run `npm pack --dry-run`. The `prepack` gate runs tests, typechecking, and the
   production build before listing the package contents.
3. Review and commit the release changes.
4. Create an annotated tag: `git tag -a v0.5.0 -m "study-ui v0.5.0"`.
5. Push the commit and tag: `git push origin HEAD && git push origin v0.5.0`.

Steps 3–5 are release actions and should only be performed deliberately.

## Move consumers off local paths

Only after the remote tag is visible, change both consumers to:

```json
"@viljen789/study-ui": "github:Viljen789/study-ui#v0.5.0"
```

The current consumer references are:

- Tutor: `web/package.json` → `file:../../study-ui`
- AlgDatViz: `package.json` → a pinned public git revision

After the tag exists, update AlgDatViz to the tag and run `npm install`; Tutor may
stay on the sibling path during coordinated development or move to the same tag.
Commit refreshed lockfiles only after each clean consumer build and test suite
passes. This ordering prevents a deployment from resolving a tag that has not
been pushed yet.
