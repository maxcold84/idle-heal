# Manual QA: Browser Artifact Refresh

Overall verdict: PASS

Goal blocker resolved: the latest Playwright browser QA retry passed, and `.omo/evidence/playwright-task-1/.last-run.json` now contains `{"status":"passed","failedTests":[]}`.

## manualQa

### surfaceEvidence

| scenario id | criterion reference | surface | exact invocation | verdict | artifactRefs |
|---|---|---|---|---|---|
| browser-refresh-001 | Browser QA must pass after refreshing latest artifact | Playwright Chromium browser QA from `apps/web` | `npm run qa:browser -- --project=chromium` | PASS | A1, A2 |
| postcheck-last-run-001 | `.last-run.json` must be current and passed with no failed tests | Filesystem evidence check from repo root | `cat .omo/evidence/playwright-task-1/.last-run.json` | PASS | A1, A2 |
| postcheck-port-001 | Local preview server must not remain listening on port 4173 | OS socket table from repo root | `lsof -nP -iTCP:4173 -sTCP:LISTEN` | PASS | A2 |
| postcheck-node-modules-001 | Browser QA must not dirty `apps/web/node_modules` | Git worktree status from repo root | `git status --short --untracked-files=all apps/web/node_modules` | PASS | A2 |
| postcheck-desktop-shot-001 | Desktop screenshot artifact must exist and be non-empty | Filesystem evidence check from repo root | `test -s .omo/evidence/task-12-catsnsoup-desktop.png` | PASS | A3 |
| postcheck-mobile-shot-001 | Mobile screenshot artifact must exist and be non-empty | Filesystem evidence check from repo root | `test -s .omo/evidence/task-12-catsnsoup-mobile.png` | PASS | A4 |

### adversarialCases

| scenario id | criterion reference | adversarial class | expected behavior | verdict | artifactRefs |
|---|---|---|---|---|---|
| adv-stale-state-001 | Latest `.last-run.json` must not retain failed state | stale_state | Fresh browser QA updates `.last-run.json` to `status: passed` and empty `failedTests` | PASS | A1, A2 |
| adv-misleading-success-001 | PASS must be backed by runner and status artifact | misleading_success_output | Test runner output shows all Chromium tests passed, and JSON status independently agrees | PASS | A1, A2 |
| adv-flaky-tests-001 | Browser QA should complete successfully in the permitted retry | flaky_tests | The retry exits 0 with 4/4 tests passed | PASS | A2 |
| adv-hung-long-001 | Browser QA should not hang | hung_or_long_commands | Command completes and records `finished_at` plus `exit_status: 0` | PASS | A2 |
| adv-dirty-worktree-001 | QA run should not create `apps/web/node_modules` worktree noise | dirty_worktree | `git status --short --untracked-files=all apps/web/node_modules` outputs empty | PASS | A2 |

### artifactRefs

| id | kind | description | path |
|---|---|---|---|
| A1 | Playwright status JSON | Latest Playwright last-run status; content is `status: passed` with no failed tests | `.omo/evidence/playwright-task-1/.last-run.json` |
| A2 | Terminal transcript | Browser QA stdout/stderr, sandbox EPERM retry record, exit statuses, and post-check outputs | `.omo/evidence/review-work-browser-artifact-refresh-catsnsoup.txt` |
| A3 | Browser screenshot | Non-empty desktop screenshot produced by browser QA | `.omo/evidence/task-12-catsnsoup-desktop.png` |
| A4 | Browser screenshot | Non-empty mobile screenshot produced by browser QA | `.omo/evidence/task-12-catsnsoup-mobile.png` |

## Run Notes

- Initial sandbox run failed only with `listen EPERM: operation not permitted 127.0.0.1:4173`.
- The same narrow command was rerun with local preview socket permission.
- Retry result: `4 passed (37.1s)`, exit status `0`.
- Post-check port cleanup: no listener on `127.0.0.1:4173`.
- Post-check node_modules status: empty output.
