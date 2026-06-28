# Visual QA Pass A - Cats & Soup-Inspired Progression

VERDICT: PASS
CONFIDENCE: HIGH
BLOCKING: []

## Summary

The task-12 progression UI is a real DOM/PixiJS implementation, not a pasted screenshot or mock-only composition. The visible desktop and mobile captures render live panels over a Pixi tank, the source builds the controls through shared UI factories and CSS primitives, and the browser QA evidence covers the intended train, upgrade, expedition, milestone, decoration, local-event, reload, and legacy-migration flows.

The task-11 screenshots are valid regression references rather than strict mocks. The measured drift is explainable by intentional task-12 state/content changes: desktop `diffRatio` 0.0915 / similarity 91, mobile `diffRatio` 0.2545 / similarity 75, both with `alphaChannelIntact: true`.

## Original Intent

Apply Cats & Soup-inspired progression features to the existing local-first undersea cat expedition game, while preserving the existing Web/PixiJS UI shape. This is not a pixel-perfect clone: the reference screenshots are regression baselines and task 12 intentionally changes state and content.

## User Outcome Review

From the user's perspective, the actual screenshots show the expected usable progression surface: dense aquarium/progression controls, visible Korean labels, bottom navigation, HUD, settings controls, and a live tank scene. Mobile is dense but scroll-oriented and does not show a blocking overlap, black/opaque alpha failure, missing glyphs, or incoherent clipped controls.

## Checked Artifacts

- Screenshots: `.omo/evidence/task-12-catsnsoup-desktop.png`, `.omo/evidence/task-12-catsnsoup-mobile.png`, `.omo/evidence/task-11-desktop.png`, `.omo/evidence/task-11-mobile.png`
- Diff evidence: `.omo/evidence/visual-qa-desktop-diff-catsnsoup-inspired-progression.json`, `.omo/evidence/visual-qa-mobile-diff-catsnsoup-inspired-progression.json`
- QA evidence: `.omo/evidence/visual-qa-objective-catsnsoup-inspired-progression.md`, `.omo/evidence/final-verification-catsnsoup-inspired-progression.md`, `.omo/evidence/final-verification-browser-catsnsoup-inspired-progression.txt`
- Source: `apps/web/src/main.ts`, `apps/web/src/styles.css`, `apps/web/src/game/ui/*.ts`, `apps/web/src/game/ui/*.css`, `apps/web/src/game/entities/AquariumTank.ts`, `apps/web/src/game/scenes/AquariumScene.ts`
- Browser specs: `apps/web/e2e/progression-panels.spec.ts`, `apps/web/e2e/progression-flow.spec.ts`

## Findings

No blocking Pass A findings.

Non-blocking delivery caveat: `apps/web/src/game/ui/progression-panels.css`, `apps/web/src/game/ui/expedition-preview.css`, `apps/web/src/game/ui/modal-overflow.css`, `apps/web/e2e/progression-panels.spec.ts`, and `apps/web/e2e/progression-flow.spec.ts` are untracked in the current worktree. They are present and imported/runnable in this workspace, but they must be included before treating this as a VCS-ready deliverable.

Non-blocking maintainability watch: `apps/web/e2e/progression-flow.spec.ts` measures 250 pure LOC and `apps/web/src/game/ui/ExpeditionPanel.ts` measures 242 pure LOC. That is under the `>250` blocker threshold, but the next substantive edit should split by responsibility.

## Evidence Trace

Real UI, not faked image: `apps/web/src/game/ui/dom.ts:18-50` creates real action and choice buttons; `AquariumPanel.ts:86-153`, `CatCollectionPanel.ts:36-77`, `EquipmentPanel.ts:50-92`, and `ExpeditionPanel.ts:173-210` build state-derived cards and controls. Search found no screenshot/base64/image substitute in the UI path; Pixi canvas rendering is real via `GameApp.ts:106-115`.

State-connected features: cat training is wired through `CatCollectionPanel.ts:38-73`; equipment upgrades through `EquipmentPanel.ts:53-99`; expedition preview/start/complete through `ExpeditionPanel.ts:173-249`; decoration purchase/place/remove and local-event claim through `AquariumPanel.ts:92-193`; milestones through `CollectionMilestoneSection.ts:17-75`.

Pixi tank integration: placed decorations are vector `Graphics`, not image overlays, via `AquariumTank.ts:74-97` and `AquariumTank.ts:150-199`; the aquarium scene applies placed decorations from store state in `AquariumScene.ts:37-43`.

Design system consistency: global tokens live in `apps/web/src/styles.css:3-18`; existing panel/button primitives are reused in `styles.css:178-323`; progression additions use the same tokens/classes in `progression-panels.css:1-40`, `expedition-preview.css:1-36`, and `modal-overflow.css:1-4`. CSS imports are wired in `main.ts:1-5`.

Responsive behavior: mobile panel sizing/scrolling is constrained in `styles.css:525-533`; mobile sticky action behavior is neutralized for nested progression stacks in `progression-panels.css:42-73`; dense buttons use `minmax(0, 1fr)`, `min-width: 0`, and wrapping in `progression-panels.css:18-40`.

Browser coverage: `progression-panels.spec.ts:36-52` checks mobile and desktop panels, and `progression-panels.spec.ts:82-197` asserts no horizontal overflow, clipped controls, or overlapping controls. `progression-flow.spec.ts:36-79` drives train, upgrade, expedition, modal reward, decoration placement, local event claim, reload persistence, and screenshot capture. `progression-flow.spec.ts:82-107` covers legacy save migration.

Verification evidence: final transcripts record `npm run typecheck` exit 0, `npm run build` exit 0, `npm run test -- --run --reporter=verbose` with 19 files / 94 tests passing, and browser QA passing after the known sandbox `listen EPERM` rerun with 4 Chromium tests.

## Good Aspects

- The UI is a live component tree over Pixi, with vector aquarium decorations and DOM controls.
- Shared tokens and button/panel primitives are reused instead of a one-off screenshot-shaped layout.
- Desktop and mobile screenshots are nonblank, dimension-matched to references, and alpha-safe.
- The browser QA covers the intended progression interactions and persistence path, not just visual existence.
- Korean text in the inspected captures is legible, with no tofu glyphs or blocking one-character wrap pattern.

## Evidence Gaps

- I did not rerun commands in this pass; I inspected current artifacts, final transcripts, screenshots, and source under the read-only review constraint.
- The supporting CSS and E2E spec files are untracked, so Pass A validates the current workspace surface, not a clean committed diff package.
