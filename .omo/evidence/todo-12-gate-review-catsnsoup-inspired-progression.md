# Todo 12 Gate Review: catsnsoup-inspired-progression

recommendation: REJECT
AdversarialVerify verdict: needs-fix

## originalIntent

Todo 12 was supposed to prove the completed Cats & Soup-inspired progression work in a production browser flow, then close the docs. The expected user-visible outcome is that the orchestrator can safely flip Todo 12 only after browser QA demonstrates a fresh-game progression path, legacy-save migration, screenshots, persistence, final command health, docs guardrails, and cleanup state.

Per the process rule, `.omo/plans/catsnsoup-inspired-progression.md` still showing Todo 12 as `- [ ]` was not treated as a blocker.

## desiredOutcome

- Production browser QA covers fresh game, cat training, gear upgrade, controlled expedition completion, creature/milestone claim, decoration buy/place, local event claim, reload persistence.
- Browser legacy-save fixture missing new progression fields migrates to defaults without console errors or save deletion.
- Screenshots exist and are current: desktop `1280x800`, mobile `375x812`, legacy `1280x720`.
- Final commands pass: typecheck, build, full unit suite, full Chromium browser QA.
- Docs reflect final behavior and limits; copied-content and monetization/live-ops guardrails pass.
- No strict TypeScript escape hatch or Todo 12 touched-file LOC blocker.
- No preview server remains on TCP 4173; `node_modules` stays clean.
- Dirty worktree and generated dist churn are classified rather than treated as automatic blockers.

## userOutcomeReview

The main user-visible Todo 12 flow is present and the required single-run gates passed after rerunning the browser QA with localhost binding permission. However, the explicit `flaky_tests` probe failed: `npm run qa:browser -- --project=chromium --repeat-each=2` produced 4 failures out of 8 browser runs. That prevents a `confirmed` verdict because the browser QA is not stable enough to support final completion.

The failures are not just stale submitted evidence. They were produced during this independent gate run after the ordinary full Chromium QA passed once. Failure artifacts show visible/clickable UI targets timing out, which is a high-risk browser test reliability issue for the exact Todo 12 proof path.

## blockers

1. `flaky_tests`: Browser QA is unstable under repeat execution.
   - Command: `npm run qa:browser -- --project=chromium --repeat-each=2`
   - Status: FAIL, 4 failed / 4 passed, exit 1.
   - Failures:
     - `apps/web/e2e/progression-flow.spec.ts:54`: `locator.click` timed out on `button "보상 받기 / 조개 25 / 연구 2"`.
     - Same flow failed again on repeat 1 at the same event-claim click.
     - `apps/web/e2e/progression-panels.spec.ts:50`: timeout waiting for `.panel:not([hidden])` to become visible.
     - `apps/web/e2e/progression-panels.spec.ts:49`: timeout clicking bottom menu button `수족관`.
   - Failure artifacts:
     - `.omo/evidence/playwright-task-1/e2e-progression-flow-full--f7728--flow-persists-after-reload-chromium/error-context.md`
     - `.omo/evidence/playwright-task-1/e2e-progression-flow-full--f7728--flow-persists-after-reload-chromium-repeat1/error-context.md`
     - `.omo/evidence/playwright-task-1/e2e-progression-panels-res-88fd2-eep-dense-controls-readable-chromium/error-context.md`
     - `.omo/evidence/playwright-task-1/e2e-progression-panels-res-88fd2-eep-dense-controls-readable-chromium-repeat1/error-context.md`

## checkedArtifactPaths

- `.omo/plans/catsnsoup-inspired-progression.md`
- `.omo/evidence/task-12-catsnsoup-inspired-progression.txt`
- `.omo/evidence/todo-12-code-review-catsnsoup-inspired-progression.md`
- `.omo/evidence/task-12-catsnsoup-desktop.png`
- `.omo/evidence/task-12-catsnsoup-mobile.png`
- `.omo/evidence/task-12-legacy-migration.png`
- `.omo/evidence/playwright-task-1/e2e-progression-flow-full--f7728--flow-persists-after-reload-chromium/test-failed-1.png`
- `.omo/evidence/playwright-task-1/e2e-progression-flow-full--f7728--flow-persists-after-reload-chromium-repeat1/test-failed-1.png`
- `.omo/evidence/playwright-task-1/e2e-progression-panels-res-88fd2-eep-dense-controls-readable-chromium/test-failed-1.png`
- `.omo/evidence/playwright-task-1/e2e-progression-panels-res-88fd2-eep-dense-controls-readable-chromium-repeat1/test-failed-1.png`
- `apps/web/e2e/progression-flow.spec.ts`
- `apps/web/e2e/progression-panels.spec.ts`
- `apps/web/src/main.ts`
- `apps/web/src/game/ui/modal-overflow.css`
- `apps/web/package.json`
- `apps/web/playwright.config.ts`
- `docs/GAME_DESIGN.md`
- `docs/ECONOMY.md`
- `docs/CODEX_TASKS.md`

## commandsRun

- `npm run typecheck` from `apps/web`: PASS, exit 0.
- `npm run build` from `apps/web`: PASS, exit 0. Vite emitted the existing `>500 kB` chunk warning for `index-CmJ1zJcc.js`; non-blocking and documented.
- `npm run test -- --run --reporter=verbose` from `apps/web`: PASS, exit 0; 19 files, 94 tests.
- `npm run qa:browser -- --project=chromium` from `apps/web`: sandbox attempt FAIL with `listen EPERM: operation not permitted 127.0.0.1:4173`; rerun with localhost binding permission PASS, exit 0; 4 Chromium tests.
- `npm run qa:browser -- --project=chromium --repeat-each=2` from `apps/web`: FAIL, exit 1; 4 failed / 4 passed.
- `sips -g pixelWidth -g pixelHeight .omo/evidence/task-12-*.png`: PASS dimensions.
- `python3 -c ... pure LOC scan`: PASS; `progression-flow.spec.ts:239`, `main.ts:29`, `modal-overflow.css:4`.
- `rg -n "as any|: any|@ts-ignore|@ts-expect-error|as unknown|[A-Za-z0-9_\\])}]!" apps/web/e2e/progression-flow.spec.ts apps/web/src/main.ts`: PASS by no matches, exit 1.
- `rg -n -i "\\b(Little Trunk|soup facility|gem purchase)\\b" docs DESIGN.md apps/web/src apps/web/e2e`: PASS by no matches, exit 1.
- `rg -n -i "\\b(ad|ads|payment|payments|premium currency|season pass|paid pass|real money|cash shop|in-app purchase|external art assets?|gacha|watch ad|remote schedule|remote event|live-ops|time-limited pressure)\\b" docs DESIGN.md apps/web/src apps/web/e2e`: PASS after inspection; matches are negative guardrails or known limits.
- `lsof -nP -iTCP:4173 -sTCP:LISTEN`: PASS cleanup by no output, exit 1.
- `git status --short --untracked-files=all apps/web/node_modules`: PASS by no output, exit 0.
- `git status --short`: inspected broad dirty worktree and generated dist churn.
- `git diff --stat`: inspected scope and dist churn summary.

## screenshotChecks

- `.omo/evidence/task-12-catsnsoup-desktop.png`: exists, `1280x800`, mtime `Jun 28 09:26:05 2026`; visual inspection shows aquarium state after reload with placed decoration controls and no obvious overlap.
- `.omo/evidence/task-12-catsnsoup-mobile.png`: exists, `375x812`, mtime `Jun 28 09:26:06 2026`; visual inspection shows mobile aquarium layout with compact bottom menu and no obvious horizontal overflow.
- `.omo/evidence/task-12-legacy-migration.png`: exists, `1280x720`, mtime `Jun 28 09:26:09 2026`; visual inspection shows legacy/default aquarium state with default decoration/event surfaces.
- Screenshot mtimes are newer than `apps/web/dist/index.html` mtime `Jun 28 09:25:23 2026`, so stale screenshots were not found.

## explicitProbes

- stale_state: PASS. I reran typecheck, build, unit tests, Chromium QA, screenshots were refreshed after the current build, and screenshot mtimes are newer than `dist/index.html`.
- dirty_worktree: WATCH, not a blocker by itself. Worktree is broadly dirty across earlier todos, generated `apps/web/dist` hash churn, evidence files, and Todo 12 source/docs. This matches the multi-todo feature state, but remains broad.
- flaky_tests: FAIL. `--repeat-each=2` failed 4/8 Chromium runs with timeouts in Todo 12 browser proof specs.
- misleading_success_output: FAIL because the ordinary final command output can be green while repeat execution exposes instability. The submitted code review reported flake risk only as WATCH; the direct probe produced a hard failure.
- malformed_input: PASS. The legacy browser fixture intentionally omits new progression fields, asserts migrated fields in the raw save, keeps the save present, and records no console errors in passing runs.
- hung_or_long_commands: PASS. No command hung indefinitely. The failed repeat QA exited with Playwright timeouts and preserved failure artifacts.

## removeAiSlopsAndProgrammingReview

- Loaded and applied `omo:remove-ai-slops` criteria directly. The Todo 12 E2E tests are not deletion-only or requested-removal-only tests, and the main tests assert visible UI outcomes plus persistence. Minor brittleness exists in exact Korean button labels and one raw JSON substring assertion, but these are not the blocking issue.
- Loaded and applied `omo:programming` plus the TypeScript reference. No strict TS escape hatches were found in the Todo 12 TS files inspected. Touched Todo 12 files are below the 250 pure LOC ceiling.
- The submitted code review explicitly includes remove-ai-slops and programming perspectives, but its flakiness coverage is unsupported by this gate's repeat-run evidence.

## exactEvidenceGaps

- There is no stable repeated browser-QA evidence. The direct repeat probe failed after the normal full Chromium QA passed once.
- Failure artifacts show the test runner reaching valid UI states with buttons present, then timing out on click/panel visibility. That points to unresolved Playwright/app interaction timing instability in the exact proof specs.

## finalJudgment

Todo 12 should not be marked confirmed yet. The implementation appears functionally close, but the browser QA proof is flaky under an explicit repeat probe. Fix and re-run the browser suite until repeated Chromium runs are stable, then re-gate.
