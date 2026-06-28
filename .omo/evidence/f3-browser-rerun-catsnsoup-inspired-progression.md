# F3 Browser QA Rerun - catsnsoup-inspired-progression

Verdict: PASS

Surface under test: terminal browser QA command from `/Users/hanseunghun/cod25new/01. idle-heal/apps/web`.

Primary invocation:

```bash
npm run qa:browser -- --project=chromium
```

The first sandboxed run failed before app assertions because Playwright could not start the Vite preview server on `127.0.0.1:4173`:

```text
Error: listen EPERM: operation not permitted 127.0.0.1:4173
```

The narrow escalated rerun used the same QA command only. It exited 0:

```text
Running 4 tests using 1 worker
[1/4] [chromium] ... loads the game shell from production preview
[2/4] [chromium] ... full progression flow persists after reload
[3/4] [chromium] ... legacy save missing progression fields migrates in browser storage
[4/4] [chromium] ... responsive progression panels keep dense controls readable
  4 passed (33.3s)
exit_status: 0
```

Post-run checks:

```bash
lsof -nP -iTCP:4173 -sTCP:LISTEN
```

Result: no stdout, exit status 1. No preview listener remained and no cleanup kill was needed.

```bash
git status --short --untracked-files=all apps/web/node_modules
```

Result: no stdout, exit status 0. `apps/web/node_modules` status is empty.

```bash
test -s "/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/task-12-catsnsoup-desktop.png"
test -s "/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/task-12-catsnsoup-mobile.png"
```

Result: both commands exited 0.

## manualQa

### surfaceEvidence

| scenario id | criterion reference | surface | exact invocation | verdict | artifactRefs |
| --- | --- | --- | --- | --- | --- |
| F3-browser-sandbox | Required verification 1, F3 browser QA | Terminal in `apps/web` | `npm run qa:browser -- --project=chromium` | PASS as environment reproduction: failed with expected socket EPERM before assertions, exit status 1 | A1 |
| F3-browser-escalated | Required verification 2, F3 browser QA | Terminal in `apps/web` with escalation for local preview bind only | `npm run qa:browser -- --project=chromium` | PASS: 4 Chromium tests passed, exit status 0 | A1, A4 |
| F3-listener-cleanup | Required verification 3 | Terminal in repo root | `lsof -nP -iTCP:4173 -sTCP:LISTEN` | PASS: no listener remained, exit status 1 with empty stdout | A1 |
| F3-node-modules-status | Required verification 4 | Terminal in repo root | `git status --short --untracked-files=all apps/web/node_modules` | PASS: empty output, exit status 0 | A1 |
| F3-desktop-screenshot | Required verification 5 | Terminal in repo root | `test -s "/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/task-12-catsnsoup-desktop.png"` | PASS: non-empty screenshot, exit status 0 | A2 |
| F3-mobile-screenshot | Required verification 5 | Terminal in repo root | `test -s "/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/task-12-catsnsoup-mobile.png"` | PASS: non-empty screenshot, exit status 0 | A3 |

### adversarialCases

| scenario id | criterion reference | adversarial class | expected behavior | verdict | artifactRefs |
| --- | --- | --- | --- | --- | --- |
| ADV-stale-state | F3 command remediation and current artifacts | stale_state | Browser QA runs after the F3 command remediation against the current workspace/build artifacts, not a stale prior transcript. | PASS: rerun occurred in `apps/web`; screenshots were refreshed and non-empty; Playwright last-run artifact exists. | A1, A2, A3, A4 |
| ADV-misleading-success | Required verification 1-2 | misleading_success_output | Evidence must include exact exit statuses and must not hide EPERM or assertion failures. | PASS: sandbox exit status 1 and EPERM are recorded; escalated exit status 0 and `4 passed` are recorded. | A1 |
| ADV-flaky-binding | Required verification 2 | flaky_tests | If first run fails only due local socket bind, rerun the same narrow command with escalation and record both statuses. | PASS: sandbox EPERM status 1 and escalated status 0 are both recorded. | A1 |
| ADV-hung-listener | Required verification 3 | hung_or_long_commands | Browser QA must not leave a Vite preview listener on TCP 4173. | PASS: `lsof` found no listener; no cleanup action required. | A1 |
| ADV-dirty-worktree | Required verification 4 and no product edits | dirty_worktree | QA must not edit source, tests, package files, docs, plan checkboxes, dist, or node_modules. | PASS for required node_modules check: `git status --short --untracked-files=all apps/web/node_modules` returned empty output. Writes were limited to allowed evidence files and Playwright evidence artifacts. | A1 |

### artifactRefs

| id | kind | description | path |
| --- | --- | --- | --- |
| A1 | terminal transcript | Raw F3 browser QA, EPERM reproduction, narrow escalated pass, listener check, node_modules check, screenshot checks | `/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/f3-browser-catsnsoup-inspired-progression.txt` |
| A2 | browser screenshot | Desktop progression QA screenshot; `test -s` passed and file size was 88945 bytes | `/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/task-12-catsnsoup-desktop.png` |
| A3 | browser screenshot | Mobile progression QA screenshot; `test -s` passed and file size was 72199 bytes | `/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/task-12-catsnsoup-mobile.png` |
| A4 | Playwright run artifact | Playwright last-run metadata naturally produced by browser QA | `/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/playwright-task-1/.last-run.json` |
| A5 | QA report | This detailed manual QA matrix report | `/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/f3-browser-rerun-catsnsoup-inspired-progression.md` |
