# F3 Real Manual QA Review - catsnsoup-inspired-progression

Final verdict: FAIL

Blocker: the F3 commands supplied for build, browser QA, and screenshot checks use an unquoted absolute path containing a space: `/Users/hanseunghun/cod25new/01. idle-heal/...`. Executed exactly as requested, zsh splits the path and the commands fail before reaching the app.

## manualQa

### surfaceEvidence

| scenario id | criterion reference | surface | exact invocation | verdict | artifactRefs |
| --- | --- | --- | --- | --- | --- |
| F3-BUILD | F3 build command must pass exactly as specified | terminal | `cd /Users/hanseunghun/cod25new/01. idle-heal/apps/web && npm run build \| tee ../../.omo/evidence/f3-build-catsnsoup-inspired-progression.txt` | FAIL: exit 1, `cd` failed before build/tee | A1 |
| F3-BROWSER | F3 browser QA command must pass exactly as specified | terminal | `cd /Users/hanseunghun/cod25new/01. idle-heal/apps/web && npm run qa:browser -- --project=chromium \| tee ../../.omo/evidence/f3-browser-catsnsoup-inspired-progression.txt` | FAIL: exit 1, `cd` failed before browser QA/tee | A2 |
| F3-DESKTOP-SCREENSHOT-EXACT | screenshot existence command must pass exactly as specified | terminal | `test -s /Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/task-12-catsnsoup-desktop.png` | FAIL: exit 2, `zsh:test:1: too many arguments` | A3 |
| F3-MOBILE-SCREENSHOT-EXACT | screenshot existence command must pass exactly as specified | terminal | `test -s /Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/task-12-catsnsoup-mobile.png` | FAIL: exit 2, `zsh:test:1: too many arguments` | A4 |
| F3-DESKTOP-SCREENSHOT-SUPPLEMENTAL | confirm desktop screenshot is non-empty | terminal | `test -s '/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/task-12-catsnsoup-desktop.png'` | PASS: exit 0, file is non-empty | A3 |
| F3-MOBILE-SCREENSHOT-SUPPLEMENTAL | confirm mobile screenshot is non-empty | terminal | `test -s '/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/task-12-catsnsoup-mobile.png'` | PASS: exit 0, file is non-empty | A4 |
| F3-PORT-CLEANUP | hung_or_long_commands cleanup check for port 4173 | terminal | `lsof -nP -iTCP:4173 -sTCP:LISTEN` | PASS: exit 1 with no output, no listener found | A5 |

### adversarialCases

| scenario id | criterion reference | adversarial class | expected behavior | verdict | artifactRefs |
| --- | --- | --- | --- | --- | --- |
| ADV-STALE-STATE | F3 browser QA must use current production build and screenshots must exist/current enough | stale_state | Build and browser QA should run in this F3 wave, producing evidence tied to current production output; screenshots should be present and non-empty | FAIL: exact build/browser commands did not run; existing screenshots are present but cannot be tied to this F3 production build | A1, A2, A3, A4 |
| ADV-MISLEADING-SUCCESS | Report exact command statuses and confirm screenshots are non-empty | misleading_success_output | Do not infer success from prior artifacts; record exit codes and screenshot file sizes | PASS: exact failures recorded; supplemental screenshot checks passed with non-empty files | A1, A2, A3, A4 |
| ADV-HUNG-LONG | After browser QA, check port 4173 cleanup if feasible | hung_or_long_commands | Port 4173 should not be left listening after attempted browser QA | PASS: `lsof` found no listener on port 4173 | A5 |
| ADV-FLAKY-BROWSER | If browser QA fails once due sandbox/port bind, rerun once and record both statuses | flaky_tests | Rerun only for sandbox/port-bind failure; otherwise record the actual blocker | PASS: failure was deterministic shell path splitting, not sandbox/port bind, so no flake rerun was triggered | A2 |

### artifactRefs

| id | kind | description | path |
| --- | --- | --- | --- |
| A1 | terminal transcript | F3 build exact-command failure transcript | `.omo/evidence/f3-build-catsnsoup-inspired-progression.txt` |
| A2 | terminal transcript | F3 browser exact-command failure transcript | `.omo/evidence/f3-browser-catsnsoup-inspired-progression.txt` |
| A3 | screenshot | Existing desktop screenshot; supplemental stat: 88941 bytes, mtime Jun 28 12:01:18 2026 | `.omo/evidence/task-12-catsnsoup-desktop.png` |
| A4 | screenshot | Existing mobile screenshot; supplemental stat: 72237 bytes, mtime Jun 28 12:01:18 2026 | `.omo/evidence/task-12-catsnsoup-mobile.png` |
| A5 | terminal observation | Port 4173 cleanup check: `lsof -nP -iTCP:4173 -sTCP:LISTEN` exited 1 with no output | inline terminal output |

## Exact statuses

- Build: exit 1. `zsh:cd:1: no such file or directory: idle-heal/apps/web idle-heal`
- Browser QA: exit 1. `zsh:cd:1: no such file or directory: idle-heal/apps/web idle-heal`
- Desktop screenshot exact check: exit 2. `zsh:test:1: too many arguments`
- Mobile screenshot exact check: exit 2. `zsh:test:1: too many arguments`
- Supplemental quoted desktop screenshot check: exit 0.
- Supplemental quoted mobile screenshot check: exit 0.
- Port 4173 cleanup check: exit 1 with no output, meaning no listening process was found.
