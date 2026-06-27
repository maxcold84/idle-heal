recommendation: REJECT

verdict: needs-fix

originalIntent:
- Rejudge Todo 1 only: Vitest, happy-dom, and Playwright browser QA harness setup for the current web app.
- Apply the cleanup-remediation discovery that `apps/web/node_modules` is tracked, so `git check-ignore` cannot prove tracked files are ignored.

desiredOutcome:
- Confirm Todo 1 if the harness/test evidence is sound and `apps/web/node_modules` is currently clean.
- Do not require `git check-ignore` for tracked paths as a Todo 1 blocker.
- If `apps/web/node_modules` is dirty, return needs-fix with the exact path/status.
- If remediation requires removing tracked `node_modules` from the git index, require human review before that cleanup.

userOutcomeReview:
- Harness functionality is still supported by direct reruns: focused Vitest, full Vitest, `qa:browser -- --list`, and `typecheck` all exited 0.
- Before rerunning tests in this review, `git status --short --untracked-files=all apps/web/node_modules` was empty.
- After rerunning Todo 1's own Vitest verification command, `apps/web/node_modules` became dirty again because Vitest updated a tracked cache result file.
- Therefore the clean state is not stable under the required verification workflow, and Todo 1 cannot be confirmed in the current workspace.

evidence:
- `npm run test -- --run src/game/systems src/lib --reporter=verbose`: exit 0, 5 files / 15 tests passed.
- `npm run test -- --run --reporter=verbose`: exit 0, 5 files / 15 tests passed.
- `npm run qa:browser -- --list`: exit 0, listed `[chromium] e2e/harness.spec.ts`.
- `npm run typecheck`: exit 0, `tsc --noEmit`.
- `lsof -nP -iTCP:4173 -sTCP:LISTEN`: exit 1 with empty output, no preview listener left behind.
- `git check-ignore -v apps/web/node_modules/vitest/package.json apps/web/node_modules/.package-lock.json`: exit 1 with empty output because the paths are tracked.
- `git ls-files apps/web/node_modules/.package-lock.json`: prints `apps/web/node_modules/.package-lock.json`.
- `git ls-files apps/web/node_modules | wc -l`: prints `9334`.
- Current node_modules status: ` M apps/web/node_modules/.vite/vitest/da39a3ee5e6b4b0d3255bfef95601890afd80709/results.json`.

repro:
- From repo root, run `cd apps/web && npm run test -- --run --reporter=verbose`.
- Then run `git status --short --untracked-files=all apps/web/node_modules`.
- The current observed dirty path is `M apps/web/node_modules/.vite/vitest/da39a3ee5e6b4b0d3255bfef95601890afd80709/results.json`.
- `git diff -- apps/web/node_modules/.vite/vitest/da39a3ee5e6b4b0d3255bfef95601890afd80709/results.json` shows only Vitest timing/result JSON changing, confirming this is generated test output inside a tracked dependency/cache tree.

blockers:
- `apps/web/node_modules` is currently dirty after the reviewer's required verification rerun.
- The dirty file is tracked, so `.gitignore` or `git check-ignore` cannot solve or prove the condition for that path.

riskNote:
- The repository tracks `apps/web/node_modules` at 9334 paths. This should be handled separately with explicit user authorization before any git-index cleanup.
- A one-off restore could clean the current generated JSON, but the next Vitest run can dirty it again while this cache path remains tracked.

checkedArtifactPaths:
- `.omo/plans/catsnsoup-inspired-progression.md`
- `.omo/evidence/task-1-catsnsoup-inspired-progression.txt`
- `.omo/evidence/task-1-stop-hook-verification-3.txt`
- `.omo/evidence/task-1-cleanup-catsnsoup-inspired-progression.txt`
- `.omo/evidence/todo-1-catsnsoup-inspired-progression-gate-review.md`
- `apps/web/package.json`
- `apps/web/tsconfig.json`
- `apps/web/vitest.config.ts`
- `apps/web/playwright.config.ts`
- `apps/web/e2e/harness.spec.ts`
- `apps/web/src/game/systems/EconomySystem.test.ts`
- `apps/web/src/game/systems/DiscoverySystem.test.ts`
- `apps/web/src/game/systems/AquariumSystem.test.ts`
- `apps/web/src/game/systems/OfflineRewardSystem.test.ts`
- `apps/web/src/lib/localSave.test.ts`
- `apps/web/node_modules/.package-lock.json`
- `apps/web/node_modules/.vite/vitest/da39a3ee5e6b4b0d3255bfef95601890afd80709/results.json`

slopAndReportCoverage:
- Direct remove-ai-slops/programming pass: no excessive harness abstraction, deletion-only tests, tautological removal tests, snapshot-only tests, or implementation-mirroring production extraction found in the reviewed harness files.
- Tests assert observable behavior for existing systems and local save boundaries, including corrupt/schema-invalid save handling.
- Evidence gap: no separate code-review report artifact with explicit remove-ai-slops/programming criterion coverage was provided in the inspected artifact set.

confidence: high
