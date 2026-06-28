# Debugging Runtime Audit: catsnsoup-inspired-progression

Date: 2026-06-28
Workspace: `/Users/hanseunghun/cod25new/01. idle-heal`
Plan: `.omo/plans/catsnsoup-inspired-progression.md`
Overall verdict: PASS

## Scope

This audit did not edit product source, tests, docs, package files, or plan checkboxes. It exercised the final debugging-oriented runtime checks requested after review-work and visual QA passed.

Runtime/environment observed:
- Node: `v23.9.0`
- App package: `apps/web/package.json`, scripts include `test=vitest` and `qa:browser=playwright test`
- Git HEAD: `2b6cf0c5b10259165fbfaabc2fbb743db6b0a171`

## Hypotheses

- H1 Save compatibility regression: legacy/corrupt/new progression saves may lose fields, fail migration, or corrupt merge semantics.
  - Distinguishing check: `cd apps/web && npm run test -- --run src/lib/localSave.test.ts src/lib/saveMerge.test.ts --reporter=verbose`
  - Verdict: PASS. Focused save tests passed: 2 files, 12 tests, `EXIT_STATUS_H1=0`.

- H2 Progression economy/system regression: cat/equipment/decoration/milestone/local-event/expedition rules may allow invalid costs, duplicate one-shot rewards, unowned placement, or wrong reward scaling.
  - Distinguishing check: `cd apps/web && npm run test -- --run src/game/systems/CatProgressSystem.test.ts src/game/systems/EquipmentUpgradeSystem.test.ts src/game/systems/DecorationSystem.test.ts src/game/systems/CollectionMilestoneSystem.test.ts src/game/systems/LocalEventSystem.test.ts src/game/systems/ExpeditionSystem.test.ts src/game/systems/EconomySystem.test.ts src/game/systems/AquariumSystem.test.ts --reporter=verbose`
  - Verdict: PASS. Focused progression tests passed: 8 files, 49 tests, `EXIT_STATUS_H2=0`.

- H3 Browser runtime regression/stale artifact: production preview may fail to start, console/layout/localStorage assertions may fail, or `.last-run.json` may be stale/failed despite a PASS transcript.
  - Distinguishing check: `cd apps/web && npm run qa:browser -- --project=chromium`
  - Verdict: PASS after expected narrow socket-permission retry. Sandboxed run failed before tests with `listen EPERM: operation not permitted 127.0.0.1:4173` and `EXIT_STATUS_BROWSER_SANDBOX=1`. The same command rerun with local preview socket permission passed 4 Chromium tests with `EXIT_STATUS_BROWSER_ESCALATED=0`. Postchecks confirmed `.last-run.json` is passed, no preview listener remains, and `apps/web/node_modules` status output is empty.

- H4 Visual artifact regression: screenshots may be missing/blank or dimensions drifted.
  - Distinguishing check: `test -s` and `sips -g pixelWidth -g pixelHeight` for desktop/mobile/legacy screenshots.
  - Verdict: PASS. All screenshots were non-empty and reported dimensions: desktop `1280x800`, mobile `375x812`, legacy migration `1280x720`.

## manualQa

### surfaceEvidence

| scenario id | criterion reference | surface | exact invocation | verdict | artifactRefs |
|---|---|---|---|---|---|
| S1 | H1 save compatibility regression | Vitest focused save compatibility tests from `apps/web` | `npm run test -- --run src/lib/localSave.test.ts src/lib/saveMerge.test.ts --reporter=verbose` | PASS: 2 files, 12 tests passed, `EXIT_STATUS_H1=0` | A1 |
| S2 | H2 progression economy/system regression | Vitest focused progression systems tests from `apps/web` | `npm run test -- --run src/game/systems/CatProgressSystem.test.ts src/game/systems/EquipmentUpgradeSystem.test.ts src/game/systems/DecorationSystem.test.ts src/game/systems/CollectionMilestoneSystem.test.ts src/game/systems/LocalEventSystem.test.ts src/game/systems/ExpeditionSystem.test.ts src/game/systems/EconomySystem.test.ts src/game/systems/AquariumSystem.test.ts --reporter=verbose` | PASS: 8 files, 49 tests passed, `EXIT_STATUS_H2=0` | A1 |
| S3 | H3 browser runtime regression/stale artifact | Playwright Chromium browser QA from `apps/web` | `npm run qa:browser -- --project=chromium` | PASS after narrow rerun: sandbox attempt failed with `listen EPERM` and exit 1; same command with local socket permission passed 4 tests and exit 0 | A2 |
| S4 | H3 browser postchecks | Repo-root shell checks | `cat .omo/evidence/playwright-task-1/.last-run.json`; `lsof -nP -iTCP:4173 -sTCP:LISTEN`; `git status --short --untracked-files=all apps/web/node_modules`; `test -s` screenshot checks | PASS: last run JSON says passed; no listener found; node_modules status empty; screenshots non-empty | A3 |
| S5 | H4 visual artifact dimensions | macOS image metadata via `sips` | `sips -g pixelWidth -g pixelHeight .omo/evidence/task-12-catsnsoup-desktop.png`; same for mobile and legacy screenshots | PASS: dimensions reported for all three screenshots | A3, A4, A5, A6 |

### adversarialCases

| scenario id | criterion reference | adversarial class | expected behavior | verdict | artifactRefs |
|---|---|---|---|---|---|
| AD1 | H1 | malformed_input | Corrupt JSON, schema-invalid saves, duplicate/unknown keys, missing legacy progression fields, negative event progress, and bad placed decorations are normalized or removed without throwing | PASS: explicit focused local save test cases passed, including corrupt JSON and true pre-Todo-2 legacy migration | A1 |
| AD2 | H1 | stale_state | Save/merge tests must run in the current checkout after review-work and visual QA, not rely on old transcripts | PASS: artifact timestamp `2026-06-28T12:48:18+09:00`; command exit 0 | A1 |
| AD3 | H2 | misleading_success_output | Focused system command must expose exact exit status and full test summary rather than only a prose pass claim | PASS: artifact records `EXIT_STATUS_H2=0` and Vitest summary `Tests 49 passed (49)` | A1 |
| AD4 | H2 | malformed_input | Invalid progression operations such as unowned placement, duplicate placement, insufficient costs, capped training, duplicate claims, and dropped invalid placements must not mutate state incorrectly | PASS: targeted system test names for each invalid operation passed | A1 |
| AD5 | H3 | flaky_tests | Browser sandbox `listen EPERM` must be classified separately and retried only with the same browser command | PASS: sandbox exit 1 with EPERM recorded; same command rerun with socket permission passed with exit 0 | A2 |
| AD6 | H3 | stale_state | Browser artifact freshness must be checked after the current browser run | PASS: `.omo/evidence/playwright-task-1/.last-run.json` currently contains `{"status":"passed","failedTests":[]}` | A3 |
| AD7 | H3 | hung_or_long_commands | Production preview must not be left listening on `127.0.0.1:4173` | PASS: `lsof -nP -iTCP:4173 -sTCP:LISTEN` produced no listener and exit 1 | A3 |
| AD8 | H3 | dirty_worktree | Audit must not create or dirty `apps/web/node_modules` | PASS: `git status --short --untracked-files=all apps/web/node_modules` emitted no status lines and exit 0 | A3 |
| AD9 | H4 | stale_state | Visual screenshot artifacts must be current, non-empty files and dimension-readable | PASS: all three screenshots passed `test -s` and `sips` dimension reads | A3, A4, A5, A6 |

### artifactRefs

| id | kind | description | path |
|---|---|---|---|
| A1 | terminal transcript | Focused Vitest transcripts for H1 save compatibility and H2 progression systems, with exact invocations and exit statuses | `.omo/evidence/debugging-runtime-audit-focused-tests-catsnsoup.txt` |
| A2 | terminal transcript | Browser QA transcript with sandbox EPERM failure and same-command narrow socket-permission rerun pass | `.omo/evidence/debugging-runtime-audit-browser-catsnsoup.txt` |
| A3 | terminal transcript | Postcheck transcript for `.last-run.json`, `lsof`, node_modules status, screenshot non-empty checks, and `sips` dimensions | `.omo/evidence/debugging-runtime-audit-postchecks-catsnsoup.txt` |
| A4 | screenshot | Desktop visual QA screenshot used for non-empty and dimension checks | `.omo/evidence/task-12-catsnsoup-desktop.png` |
| A5 | screenshot | Mobile visual QA screenshot used for non-empty and dimension checks | `.omo/evidence/task-12-catsnsoup-mobile.png` |
| A6 | screenshot | Legacy migration visual QA screenshot used for non-empty and dimension checks | `.omo/evidence/task-12-legacy-migration.png` |

## Final Verdict

PASS. H1, H2, H3, and H4 were ruled out by current focused tests, current browser QA, and current postchecks. The only failure observed was the expected sandbox-only `listen EPERM` on `127.0.0.1:4173`; the same browser command passed after the narrow local socket-permission rerun, and postchecks confirmed no lingering preview listener.
