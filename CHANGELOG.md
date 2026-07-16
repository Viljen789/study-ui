# Changelog

## 0.5.0

- Add `CommandMenu`, composed from the accessible `Sheet` focus contract and
  cmdk keyboard/result semantics while keeping search and routing product-owned.
- Add structural `LearningQueue`, `ActivityHeatmap`, and `StudyOutcome`
  patterns for recommendation, activity, and session-completion surfaces.
- Add an explicit `Sheet` initial-focus API and tests for focus restoration.
- Add fixture examples, accessibility coverage, migration guidance, and release
  notes for the new study-level patterns.

## 0.4.0 — release candidate

- Add `TraceScrubber` with scoped keyboard playback, range scrubbing, status
  markers, live narration, reduced-motion behavior, and GSAP readout motion.
- Add `FeedbackStack` for the coaching → retry → reveal → continue contract.
- Add semantic `ComparisonRail` and compact `SourceNote` lesson primitives.
- Add fixture coverage and interaction tests for all four components.
- Strengthen `prepack` so release artifacts require tests, typechecking, and a
  production build.
