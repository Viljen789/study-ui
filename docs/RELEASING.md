# Releasing study-ui

The applications use sibling `file:` dependencies during shared-package work.
That is a development link, not an independently deployable dependency.

## Publish a tagged release

1. Confirm `package.json` carries the intended version.
2. Run `npm pack --dry-run`. The `prepack` gate runs tests, typechecking, and the
   production build before listing the package contents.
3. Review and commit the release changes.
4. Create an annotated tag: `git tag -a v0.4.0 -m "study-ui v0.4.0"`.
5. Push the commit and tag: `git push origin HEAD && git push origin v0.4.0`.

Steps 3–5 are release actions and should only be performed deliberately.

## Move consumers off local paths

Only after the remote tag is visible, change both consumers to:

```json
"@viljen789/study-ui": "github:Viljen789/study-ui#v0.4.0"
```

The current local references are:

- Tutor: `web/package.json` → `file:../../study-ui`
- AlgDatViz: `package.json` → `file:../study-ui`

Run `npm install` in each repository, commit the refreshed lockfiles, then run
their complete build and test suites. This ordering prevents a deployment from
resolving a tag that has not been pushed yet.
