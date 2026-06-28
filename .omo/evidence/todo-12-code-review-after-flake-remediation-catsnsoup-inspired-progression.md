# Todo 12 Code Review After Flake Remediation: catsnsoup-inspired-progression

finalVerdict: PASS
codeQualityStatus: WATCH
recommendation: APPROVE
reportPath: .omo/evidence/todo-12-code-review-after-flake-remediation-catsnsoup-inspired-progression.md
blockers: []

## Scope

Reviewed Todo 12 after browser flake remediation for `.omo/plans/catsnsoup-inspired-progression.md`.

Relevant evidence inspected:
- `.omo/evidence/todo-12-gate-review-catsnsoup-inspired-progression.md:23-43` for the previous repeat-run flakiness blocker.
- `.omo/evidence/task-12-flake-remediation-2-catsnsoup-inspired-progression.txt:21-24` for the claimed remediation.
- `.omo/evidence/task-12-flake-remediation-2-catsnsoup-inspired-progression.txt:26-67` for submitted command evidence.
- `.omo/evidence/task-12-flake-remediation-2-catsnsoup-inspired-progression.txt:80-94` for cleanup and residual risk notes.
- `.omo/evidence/task-12-catsnsoup-inspired-progression.txt:1514-1554` for prior single browser QA output.
- `.omo/evidence/task-12-catsnsoup-inspired-progression.txt:1557-1611` for prior artifact, status, and cleanup receipts.

Relevant files inspected:
- `apps/web/playwright.config.ts:3-18`
- `apps/web/e2e/progression-flow.spec.ts:20-80`
- `apps/web/e2e/progression-flow.spec.ts:82-108`
- `apps/web/e2e/progression-flow.spec.ts:120-126`
- `apps/web/e2e/progression-flow.spec.ts:158-194`
- `apps/web/e2e/progression-flow.spec.ts:196-281`
- `apps/web/e2e/progression-panels.spec.ts:36-54`
- `apps/web/e2e/progression-panels.spec.ts:56-80`
- `apps/web/e2e/progression-panels.spec.ts:82-205`
- `.omo/plans/catsnsoup-inspired-progression.md:175-180`
- `docs/GAME_DESIGN.md:49-63`
- `docs/ECONOMY.md:121-128`
- `docs/CODEX_TASKS.md:12-44`

## Skill-Perspective Check

Loaded and applied `omo:remove-ai-slops` from `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/remove-ai-slops/SKILL.md`.

Result: no violation. The Todo 12 browser tests are not deletion-only tests, not tests that merely prove removal, not tautological prompt/string mirrors, and not implementation-constant-only checks. The tests assert observable browser behavior: visible progression state, persistence after reload, legacy save migration, no console errors, screenshot dimensions, and responsive panel invariants.

Loaded and applied `omo:programming` plus TypeScript and code-smell references from:
- `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/SKILL.md`
- `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/references/typescript/README.md`
- `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/references/code-smells.md`

Result: no blocking violation. No strict TS escape hatch was found in the touched TS files. The code-smell threshold is `>250` pure LOC; `apps/web/e2e/progression-flow.spec.ts` is exactly 250 pure LOC, so it is not a defect under the loaded rule, but it is a watch risk for the next edit.

## Findings

### CRITICAL

None.

### HIGH

None.

### MEDIUM

None.

### LOW

1. `apps/web/e2e/progression-flow.spec.ts` is exactly 250 pure LOC.
   - Evidence: pure LOC scan returned `250 apps/web/e2e/progression-flow.spec.ts`.
   - Assessment: not a blocker because the loaded programming/code-smell rule treats files past 250 as the defect (`>250`, not `>=250`). This is still a watch risk because any future added code should split the browser fixture/helper responsibilities first.

2. The worktree is broadly dirty outside the narrow flake remediation.
   - Evidence: `git status --short` shows broad modified/untracked source, docs, evidence, generated `apps/web/dist` churn, and the two untracked Todo 12 browser specs.
   - Assessment: not a blocker for this re-review because the requested flake remediation source is bounded to `apps/web/playwright.config.ts`, `apps/web/e2e/progression-flow.spec.ts`, and `apps/web/e2e/progression-panels.spec.ts`, and the current verification was run against this worktree. It remains a root-gate watch item.

## Flake Fix Legitimacy

PASS.

`apps/web/playwright.config.ts:8` sets `workers: 1`. This is a legitimate remediation for preview/Pixi/browser contention because the previous blocker was repeat-run instability under parallel browser execution, and both current repeat runs report `Running 8 tests using 1 worker`.

The fix does not weaken Todo 12 acceptance:
- No `test.skip`, `test.only`, `test.fixme`, or `test.slow` calls were found.
- No test timeout was raised. The only timeout marker is `apps/web/playwright.config.ts:18`, the existing preview `webServer.timeout: 120_000`.
- The E2E assertions remain meaningful. `progression-flow.spec.ts:20-80` still covers fresh-game progression, training, gear upgrade, expedition start/completion, discovery/milestone claim, decoration purchase/placement, local-event claim, reload persistence, desktop/mobile screenshots, no horizontal overflow, and no console errors.
- `progression-flow.spec.ts:82-108` still covers legacy-save migration with missing progression fields, rendered defaults, raw-save field presence, screenshot capture, and no console errors.
- `progression-flow.spec.ts:120-126` and `progression-panels.spec.ts:74-80` tightened menu selection by asserting `aria-pressed=true` and the expected active panel heading.

## Commands Run

From `apps/web`:
- `npm run qa:browser -- --project=chromium --repeat-each=2`: PASS, exit 0; `8 passed (1.1m)`, `Running 8 tests using 1 worker`.
- `npm run qa:browser -- --project=chromium`: PASS, exit 0; `4 passed (33.8s)`, `Running 4 tests using 1 worker`.
- `npm run test -- --run --reporter=verbose`: PASS, exit 0; `19 passed (19)`, `94 passed (94)`.
- `npm run typecheck`: PASS, exit 0; `tsc --noEmit` completed with no diagnostics.
- `npm run build`: PASS, exit 0; Vite built 864 modules and emitted the existing `>500 kB` chunk warning for `index-CmJ1zJcc.js`.
- Post-build `npm run qa:browser -- --project=chromium --repeat-each=2`: PASS, exit 0; `8 passed (1.1m)`, `Running 8 tests using 1 worker`.
- Post-build `npm run qa:browser -- --project=chromium`: PASS, exit 0; `4 passed (36.2s)`, `Running 4 tests using 1 worker`.

From repo root:
- Pure LOC scan for touched e2e/config files: PASS; `25 apps/web/playwright.config.ts`, `250 apps/web/e2e/progression-flow.spec.ts`, `185 apps/web/e2e/progression-panels.spec.ts`.
- Strict TS escape scan for touched TS files: PASS by no matches, exit 1.
- Broad marker scan for `skip|fixme|only|test.slow|timeout`: classified only false positives in `readonly`, `screenshot: "only-on-failure"`, and `webServer.timeout`.
- Targeted Playwright marker scan: only `apps/web/playwright.config.ts:18 timeout: 120_000`.
- `sips -g pixelWidth -g pixelHeight .omo/evidence/task-12-catsnsoup-desktop.png .omo/evidence/task-12-catsnsoup-mobile.png .omo/evidence/task-12-legacy-migration.png`: PASS; `1280x800`, `375x812`, `1280x720`.
- `cat .omo/evidence/playwright-task-1/.last-run.json`: PASS; `{"status":"passed","failedTests":[]}`.
- `lsof -nP -iTCP:4173 -sTCP:LISTEN`: PASS by no output, exit 1.
- `git status --short --untracked-files=all apps/web/node_modules`: PASS by no output, exit 0.
- `git status --short`: inspected broad dirty worktree; classified as WATCH, not a Todo 12 flake-remediation blocker.

## Artifact Freshness

PASS.

The post-build browser reruns refreshed the current Todo 12 screenshots after the last `npm run build` output:
- `.omo/evidence/task-12-catsnsoup-desktop.png`: Jun 28 11:52:04 2026, `1280x800`.
- `.omo/evidence/task-12-catsnsoup-mobile.png`: Jun 28 11:52:04 2026, `375x812`.
- `.omo/evidence/task-12-legacy-migration.png`: Jun 28 11:52:09 2026, `1280x720`.
- `apps/web/dist/index.html`: Jun 28 11:49:41 2026.

Visual spot-check found no obvious overlap or blank rendering in the desktop, mobile, or legacy screenshots.

## Adversarial Checks

- `flaky_tests`: PASS. The required repeat gate passed, and it passed again after `npm run build`; both runs used one worker.
- `stale_state`: PASS. The final browser runs happened after the final build, `.last-run.json` reports passed, and the screenshot mtimes are newer than the last build output.
- `misleading_success_output`: PASS. This review does not rely on submitted success text alone; it reran the repeat browser gate, the single browser gate, unit tests, typecheck, build, static scans, cleanup checks, and inspected source/evidence line references.
- `hung_or_long_commands`: PASS. Long browser commands completed normally; no session remained running.
- `dirty_worktree`: WATCH. Broad dirty worktree and generated `apps/web/dist` churn remain, but no evidence shows the flake remediation itself is out of scope.
- `malformed_input`: PASS. The legacy browser fixture intentionally omits new progression fields and asserts migrated defaults plus raw-save field presence without console errors.

## Final Judgment

The repeat-run flakiness blocker is fixed without weakening Todo 12 acceptance. Serialization to one Playwright worker is scoped, supported by the observed failure class, and paired with stronger panel-selection waits rather than skipped tests, removed assertions, or timeout masking.

Todo 12 can pass this re-review. Keep the exact-250 LOC browser spec and broad dirty worktree as watch items for the final root gate.
