# Review Work QA: catsnsoup-inspired-progression

Overall verdict: PASS

Role: review-work lane 2, hands-on QA execution. Product source, tests, docs, package files, and plan checkboxes were not edited by this lane. New writes were limited to this report and QA transcripts under `.omo/evidence/`.

## Scenario Brainstorm

P0 scenarios:
- P0-1 Browser QA launches production preview and loads the game shell.
- P0-2 Full progression flow persists after reload.
- P0-3 Legacy save missing new progression fields migrates in browser storage.
- P0-4 Responsive progression panels remain readable on desktop and mobile.
- P0-5 Browser QA local preview listener is cleaned up after execution.
- P0-6 Required desktop, mobile, and legacy-migration screenshots are non-empty.
- P0-7 Prior final verification passed typecheck, build, full tests, and browser QA.

P1 scenarios:
- P1-1 Cat training increases visible level/affection state.
- P1-2 Equipment upgrade increases visible equipment level.
- P1-3 Expedition completion produces reward/discovery impact.
- P1-4 Aquarium decoration purchase works.
- P1-5 Aquarium decoration placement persists after reload.
- P1-6 Decoration/event progression enables local event goal claim.
- P1-7 Collection milestone text and claim surfaces appear in progression panels.
- P1-8 Local-first save persists state through localStorage and reload.

P2 scenarios:
- P2-1 Sandbox `listen EPERM` is separated from app/test failure.
- P2-2 Browser command rerun is the same narrow command with local preview permission.
- P2-3 `apps/web/node_modules` remains clean.
- P2-4 No copied monetization or external-asset scope drift is introduced.
- P2-5 Final evidence artifacts are present and non-empty before reuse.
- P2-6 Dirty worktree is preserved; this lane does not revert or clean unrelated changes.

Focused execution covered P0-1 through P0-7, P1-1 through P1-8, and P2-1 through P2-6 through a live browser QA rerun, required cleanup checks, screenshot `test -s` checks, scope-drift scan, and verification of the existing final evidence artifacts.

## Live Commands

Browser QA was run from `/Users/hanseunghun/cod25new/01. idle-heal/apps/web`.

Sandbox invocation:

```bash
npm run qa:browser -- --project=chromium
```

Result: exit 1 with `listen EPERM: operation not permitted 127.0.0.1:4173`. A clean sandbox rerun recorded the same status.

Narrow permission rerun invocation:

```bash
npm run qa:browser -- --project=chromium
```

Result: exit 0, `4 passed (39.6s)`.

Required post-check invocations from repo root:

```bash
lsof -nP -iTCP:4173 -sTCP:LISTEN
git status --short --untracked-files=all apps/web/node_modules
test -s .omo/evidence/task-12-catsnsoup-desktop.png
test -s .omo/evidence/task-12-catsnsoup-mobile.png
test -s .omo/evidence/task-12-legacy-migration.png
```

Results: no listener remained on TCP 4173, `apps/web/node_modules` status was empty, and all three screenshots were non-empty.

## Final Verification Confirmation

The existing final verification evidence was present and non-empty:
- `npm run typecheck`: prior final evidence says PASS, exit 0.
- `npm run build`: prior final evidence says PASS, exit 0.
- `npm run test -- --run --reporter=verbose`: prior final evidence says PASS, `19 passed (19)`, `94 passed (94)`.
- `npm run qa:browser -- --project=chromium`: prior final evidence says sandbox EPERM followed by allowed narrow rerun, exit 0, `4 passed`.

This lane also reran browser QA live and reproduced the same allowed pattern: sandbox EPERM, then the same narrow command passed with Chromium.

## manualQa

### surfaceEvidence

| scenario id | criterion reference | surface | exact invocation | verdict | artifactRefs |
| --- | --- | --- | --- | --- | --- |
| QA-P0-1 | Game shell browser smoke | Browser QA via terminal in `apps/web` | `npm run qa:browser -- --project=chromium` | PASS after allowed local-preview rerun; test `loads the game shell from production preview` passed | RW-BROWSER, RW-SANDBOX |
| QA-P0-2 | Persistence after reload | Browser QA via terminal in `apps/web` | `npm run qa:browser -- --project=chromium` | PASS; test `full progression flow persists after reload` passed and screenshot artifacts were refreshed/non-empty | RW-BROWSER, RW-SCREENSHOTS, RW-DESKTOP, RW-MOBILE |
| QA-P0-3 | Legacy save migration | Browser QA via terminal in `apps/web` | `npm run qa:browser -- --project=chromium` | PASS; test `legacy save missing progression fields migrates in browser storage` passed and legacy screenshot is non-empty | RW-BROWSER, RW-SCREENSHOTS, RW-LEGACY |
| QA-P0-4 | Responsive panels | Browser QA via terminal in `apps/web` | `npm run qa:browser -- --project=chromium` | PASS; test `responsive progression panels keep dense controls readable` passed for Chromium | RW-BROWSER, RW-DESKTOP, RW-MOBILE |
| QA-P0-5 | Preview cleanup | Terminal in repo root | `lsof -nP -iTCP:4173 -sTCP:LISTEN` | PASS; empty output with exit status 1, meaning no listener remained | RW-LSOF |
| QA-P0-6 | Screenshot artifacts | Terminal in repo root | `test -s .omo/evidence/task-12-catsnsoup-desktop.png`; `test -s .omo/evidence/task-12-catsnsoup-mobile.png`; `test -s .omo/evidence/task-12-legacy-migration.png` | PASS; desktop 88899 bytes, mobile 71907 bytes, legacy migration 82320 bytes | RW-SCREENSHOTS, RW-DESKTOP, RW-MOBILE, RW-LEGACY |
| QA-P0-7 | Final verification evidence integrity | Terminal in repo root | `test -s final verification artifacts` | PASS; final typecheck/build/test/browser/report artifacts are non-empty | RW-FINAL-EVIDENCE, FV-REPORT, FV-BROWSER |
| QA-P1-1 | Cat training/affection | Browser QA via terminal in `apps/web` | `npm run qa:browser -- --project=chromium` | PASS; full progression test trained Naro and asserted visible level 2 state | RW-BROWSER |
| QA-P1-2 | Equipment upgrade | Browser QA via terminal in `apps/web` | `npm run qa:browser -- --project=chromium` | PASS; full progression test upgraded first equipment and asserted `Lv. 2` state | RW-BROWSER |
| QA-P1-3 | Expedition reward impact | Browser QA via terminal in `apps/web` | `npm run qa:browser -- --project=chromium` | PASS; full progression test started/completed expedition, claimed rewards, and opened discovery flow | RW-BROWSER |
| QA-P1-4 | Decoration purchase | Browser QA via terminal in `apps/web` | `npm run qa:browser -- --project=chromium` | PASS; full progression test purchased `진주 방울` | RW-BROWSER |
| QA-P1-5 | Decoration placement persistence | Browser QA via terminal in `apps/web` | `npm run qa:browser -- --project=chromium` | PASS; full progression test placed decoration, reloaded, and asserted placement still visible | RW-BROWSER, RW-DESKTOP |
| QA-P1-6 | Local event goal and claim | Browser QA via terminal in `apps/web` | `npm run qa:browser -- --project=chromium` | PASS; full progression test claimed `포근한 수조 모서리` and verified saved claimed state | RW-BROWSER |
| QA-P1-7 | Collection milestone surfaces | Browser QA via terminal in `apps/web` | `npm run qa:browser -- --project=chromium` | PASS; responsive panel test asserted milestone text including `생물 3종 발견` and `생물 6종 발견` | RW-BROWSER |
| QA-P1-8 | Local-first reload persistence | Browser QA via terminal in `apps/web` | `npm run qa:browser -- --project=chromium` | PASS; full progression test read raw localStorage save after reload and found claimed event state | RW-BROWSER |
| QA-P2-4 | Monetization/external-asset scope drift | Terminal in repo root | `rg -n "iap|in-app|moneti[sz]|admob|adsense|rewarded|microtransaction|real.?money|http://|https://|cdn|unsplash|cats & soup|catsnsoup" apps/web/src apps/web/e2e docs apps/web/package.json` | PASS; matches were only local docs URLs, screenshot filenames, and optional local PocketBase URL; no monetization, ad network, CDN, copied-asset, or real-money scope found | RW-SCOPE |

### adversarialCases

| scenario id | criterion reference | adversarial class | expected behavior | verdict | artifactRefs |
| --- | --- | --- | --- | --- | --- |
| ADV-1 | Browser QA command status | sandbox_socket_block | A sandbox local-socket failure must be recorded separately from product behavior. | PASS; sandboxed command recorded `listen EPERM` and exit status 1. | RW-SANDBOX |
| ADV-2 | Browser QA rerun constraint | misleading_success_output | The successful rerun must be the same narrow browser command, not a broader or altered verification path. | PASS; transcript records the same `npm run qa:browser -- --project=chromium` invocation for the permission rerun and exit status 0. | RW-BROWSER |
| ADV-3 | Browser process cleanup | hung_or_long_commands | Vite preview must not remain listening after Playwright finishes. | PASS; `lsof -nP -iTCP:4173 -sTCP:LISTEN` returned no output and exit status 1. | RW-LSOF |
| ADV-4 | Dependency tree preservation | dirty_worktree | QA must not dirty `apps/web/node_modules`. | PASS; `git status --short --untracked-files=all apps/web/node_modules` returned empty output and exit 0. | RW-NODE-MODULES |
| ADV-5 | Screenshot validity | stale_or_missing_artifact | Browser screenshots reused as evidence must exist and be non-empty. | PASS; all three required screenshots passed `test -s` with byte counts. | RW-SCREENSHOTS, RW-DESKTOP, RW-MOBILE, RW-LEGACY |
| ADV-6 | Reused final evidence | stale_final_claims | Prior final verification can only be reused if the artifacts are present and non-empty. | PASS; final typecheck, build, test, browser, report, and F3 rerun artifacts all passed `test -s`. | RW-FINAL-EVIDENCE, FV-REPORT, FV-BROWSER |
| ADV-7 | Scope drift | copied_monetization_or_external_assets | Local-first Cats & Soup-inspired implementation must not introduce real-money monetization, ad tech, CDN/external asset dependence, or copied-scope references. | PASS; clean `rg` scan found only local development URLs, screenshot filenames, and optional local PocketBase URL. | RW-SCOPE |
| ADV-8 | Worktree preservation | unrelated_dirty_state | Existing dirty worktree state must be preserved rather than reverted or cleaned by QA. | PASS; this lane performed no cleanup/revert and only added QA evidence files under `.omo/evidence/`. | RW-REPORT |

### artifactRefs

| id | kind | description | path |
| --- | --- | --- | --- |
| RW-REPORT | markdown report | This lane 2 hands-on QA report. | `/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/review-work-qa-catsnsoup-inspired-progression.md` |
| RW-BROWSER | terminal transcript | Live browser QA transcript: sandbox EPERM plus narrow local-preview rerun passing 4 Chromium tests. | `/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/review-work-qa-browser-catsnsoup.txt` |
| RW-SANDBOX | terminal transcript | Clean sandbox rerun of the same browser QA command, recording `listen EPERM` and exit status 1. | `/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/review-work-qa-browser-sandbox-rerun-catsnsoup.txt` |
| RW-LSOF | terminal transcript | Required post-check showing no listener remained on TCP 4173. | `/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/review-work-qa-lsof-4173.txt` |
| RW-NODE-MODULES | terminal transcript | Required post-check showing empty `apps/web/node_modules` git status. | `/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/review-work-qa-node-modules-status.txt` |
| RW-SCREENSHOTS | terminal transcript | Required `test -s` checks for desktop, mobile, and legacy migration screenshots. | `/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/review-work-qa-screenshot-test-s.txt` |
| RW-SCOPE | terminal transcript | Clean scope-drift `rg` scan for monetization, ad tech, copied references, and external asset URLs. | `/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/review-work-qa-scope-drift-rg-clean.txt` |
| RW-FINAL-EVIDENCE | terminal transcript | Non-empty checks for reused final verification artifacts. | `/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/review-work-qa-final-evidence-test-s.txt` |
| RW-DESKTOP | browser screenshot | Desktop progression screenshot, non-empty. | `/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/task-12-catsnsoup-desktop.png` |
| RW-MOBILE | browser screenshot | Mobile progression screenshot, non-empty. | `/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/task-12-catsnsoup-mobile.png` |
| RW-LEGACY | browser screenshot | Legacy migration screenshot, non-empty. | `/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/task-12-legacy-migration.png` |
| FV-REPORT | markdown report | Existing final verification matrix confirming typecheck, build, full tests, browser QA, cleanup, and screenshot checks. | `/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/final-verification-catsnsoup-inspired-progression.md` |
| FV-BROWSER | terminal transcript | Existing final browser verification transcript with sandbox EPERM and allowed rerun pass. | `/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/final-verification-browser-catsnsoup-inspired-progression.txt` |

## Cleanup

No preview listener remained on `127.0.0.1:4173`. No cleanup kill was needed. `apps/web/node_modules` status remained empty. Existing dirty worktree state was preserved; this lane added only QA evidence files.
