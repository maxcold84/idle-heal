recommendation: REJECT

verdict: needs-fix

originalIntent:
- Verify only Todo 1 from `.omo/plans/catsnsoup-inspired-progression.md`: add Vitest, happy-dom, and Playwright browser QA harnesses before gameplay work.
- Include the cache cleanup remediation that moves Vitest cache out of tracked `apps/web/node_modules`.

desiredOutcome:
- `apps/web` has Vitest and Playwright scripts, dev dependencies, configs, focused unit tests, and one browser QA spec.
- Evidence proves RED then GREEN, focused and full Vitest pass, `qa:browser -- --list` lists a spec, and `typecheck` passes.
- Malformed localSave tests exist and pass.
- Vitest cache writes to ignored `apps/web/.vitest-cache`, not tracked `apps/web/node_modules`.
- Current `git status --short --untracked-files=all apps/web/node_modules` is empty.
- No dev/preview server remains.

userOutcomeReview:
- Harness setup is present: `apps/web/package.json` has `test`, `test:watch`, and `qa:browser`; `vitest.config.ts` exists; `playwright.config.ts` uses preview on `127.0.0.1:4173`; `apps/web/e2e/harness.spec.ts` exists.
- Dependency setup is present in `apps/web/package.json` and `apps/web/package-lock.json`: `vitest`, `happy-dom`, and Playwright entries are present.
- Test coverage is present and behavior-focused for Todo 1: current `EconomySystem`, `DiscoverySystem`, `AquariumSystem`, `OfflineRewardSystem`, and `localSave` behavior each have tests.
- Malformed localSave coverage is present in `apps/web/src/lib/localSave.test.ts`: corrupt JSON and schema-invalid saves are rejected, removed, and do not throw.
- RED/GREEN evidence exists in `.omo/evidence/task-1-catsnsoup-inspired-progression.txt`, including an intentional RED reward expectation failure and later focused/full GREEN Vitest runs.
- Cache remediation is partially present: `apps/web/vitest.config.ts` sets `cacheDir: ".vitest-cache"` and `.gitignore` ignores `apps/web/.vitest-cache/`.
- The current user-visible cleanup outcome is not satisfied: tracked `apps/web/node_modules` is dirty, and a Node process is listening on `127.0.0.1:4173`.

evidence:
- `.omo/evidence/task-1-catsnsoup-inspired-progression.txt` shows the initial RED run failed on `EconomySystem` reward expectation, then full Vitest and focused rerun passed 5 files / 15 tests.
- `.omo/evidence/task-1-stop-hook-verification-3.txt` shows focused tests, full tests, browser spec listing, and typecheck passed.
- `.omo/evidence/task-1-cache-cleanup-catsnsoup-inspired-progression.txt` records cache remediation, repeated focused/full Vitest passes, `qa:browser -- --list`, `typecheck`, and node_modules clean checks at the time it was written.
- Direct read: `.gitignore` contains `apps/web/.vitest-cache/`.
- Direct read: `apps/web/vitest.config.ts` contains `cacheDir: ".vitest-cache"`.
- Direct check: `find apps/web/.vitest-cache -maxdepth 4 -type f` shows `apps/web/.vitest-cache/vitest/.../results.json`.
- Direct current check failed: `git status --short --untracked-files=all apps/web/node_modules` prints ` M apps/web/node_modules/.vite/deps/_metadata.json`.
- Direct current diff: `apps/web/node_modules/.vite/deps/_metadata.json` has generated Vite dependency-cache hash changes.
- Direct current port check failed: `lsof -nP -iTCP:4173 -sTCP:LISTEN` shows `node` PID `40469` listening on `127.0.0.1:4173` with cwd `apps/web`.
- Direct port 4174 check passed: `lsof -nP -iTCP:4174 -sTCP:LISTEN` exited 1 with empty output.

repro:
- From repo root, run `git status --short --untracked-files=all apps/web/node_modules`.
- Observed output: ` M apps/web/node_modules/.vite/deps/_metadata.json`.
- Run `git diff -- apps/web/node_modules/.vite/deps/_metadata.json`.
- Observed diff: generated `hash`, `lockfileHash`, `browserHash`, and optimized dependency `fileHash` values changed.
- Run `lsof -nP -iTCP:4173 -sTCP:LISTEN`.
- Observed output: Node process PID `40469` listening on `127.0.0.1:4173`.

blockers:
- Current `apps/web/node_modules` status is not empty, violating Check 5 and the cache cleanup success condition.
- A preview/dev server remains on port 4173, violating Check 6. This is stronger than the 4174 sub-question: port 4174 is clear, but the configured Playwright preview port is not.
- Process-wide `ps` was sandbox-blocked (`zsh:1: operation not permitted: ps`), so I used allowed `lsof` port checks and evidence for cleanup scope. No escalation was requested per the prompt.

risks:
- The repository still tracks Vite/Vitest generated files under `apps/web/node_modules/.vite`, so cache or server activity can dirty tracked generated files again unless Vite cache/deps output is moved or tracked generated cache paths are cleaned from the index with explicit human approval.
- `task-1-cache-cleanup-catsnsoup-inspired-progression.txt` says an existing workspace dev server on port 4174 was stopped. That is acceptable for the explicit no-dev-server-remains requirement, and port 4174 is currently clear. It is not the blocker.
- The inspected artifact set still does not include a separate code-review report artifact with explicit `remove-ai-slops`/`programming` overfit-slop criterion coverage; prior gate review 2 notes that gap. My direct pass found no harness-test slop blocker, but the report-coverage gap remains unsupported.

slopReview:
- Direct `remove-ai-slops`/`programming` pass over the Todo 1 harness diff found no snapshot-only tests, deletion-only tests, tests that merely verify requested removal, needless production extraction, pass-through abstractions, or implementation-mirroring assertions in the reviewed harness/test files.
- Test bodies assert observable behavior for existing systems and the localSave boundary.
- The unresolved slop/maintenance issue is generated cache state in a tracked dependency tree, not the test source itself.

checkedArtifactPaths:
- `.omo/plans/catsnsoup-inspired-progression.md`
- `.omo/evidence/task-1-catsnsoup-inspired-progression.txt`
- `.omo/evidence/task-1-stop-hook-verification-3.txt`
- `.omo/evidence/task-1-cleanup-catsnsoup-inspired-progression.txt`
- `.omo/evidence/task-1-cache-cleanup-catsnsoup-inspired-progression.txt`
- `.omo/evidence/todo-1-catsnsoup-inspired-progression-gate-review.md`
- `.omo/evidence/todo-1-catsnsoup-inspired-progression-gate-review-2.md`
- `.gitignore`
- `apps/web/package.json`
- `apps/web/package-lock.json`
- `apps/web/tsconfig.json`
- `apps/web/vitest.config.ts`
- `apps/web/playwright.config.ts`
- `apps/web/e2e/harness.spec.ts`
- `apps/web/src/game/systems/EconomySystem.test.ts`
- `apps/web/src/game/systems/DiscoverySystem.test.ts`
- `apps/web/src/game/systems/AquariumSystem.test.ts`
- `apps/web/src/game/systems/OfflineRewardSystem.test.ts`
- `apps/web/src/lib/localSave.test.ts`
- `apps/web/node_modules/.vite/deps/_metadata.json`

exactEvidenceGaps:
- Current-state cleanup evidence contradicts the prior cleanup artifact: current `git status --short --untracked-files=all apps/web/node_modules` is not empty.
- Current-state process cleanup evidence contradicts the no-server requirement: port 4173 has a live Node listener.
- `ps` process listing was sandbox-blocked, so I could not list every dev/preview process by command name. Specific `lsof` checks found port 4173 occupied and port 4174 clear.
- No separate code-review report artifact with explicit `remove-ai-slops`/`programming` criterion coverage was present in the inspected scope; prior gate review 2 explicitly calls this an evidence gap.

confidence: high
