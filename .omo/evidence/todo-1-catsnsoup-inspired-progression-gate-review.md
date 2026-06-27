recommendation: REJECT

blockers:
- Todo 1 leaves `apps/web/node_modules` dirty: `git status --porcelain=v1 -uall apps/web/node_modules` reports `untracked=3793` and `modified=1`.
- `.gitignore` only contains `.DS_Store` and `.codegraph`; `git check-ignore -v apps/web/node_modules/vitest/package.json apps/web/node_modules/.package-lock.json` returns no match, so newly installed dependency artifacts are not ignored.
- `apps/web/node_modules/.package-lock.json` is a tracked generated file with Vitest/happy-dom dependency entries. This is not a package-lock workflow artifact and should not remain modified for Todo 1 completion.

originalIntent:
- Verify only Todo 1 in `.omo/plans/catsnsoup-inspired-progression.md`: add Vitest, happy-dom, and browser QA harnesses before gameplay changes.

desiredOutcome:
- `apps/web` has npm scripts and configs for Vitest and Playwright browser QA.
- Current `EconomySystem`, `DiscoverySystem`, `AquariumSystem`, `OfflineRewardSystem`, and `localSave` behavior is covered by focused tests.
- Evidence proves focused tests, full Vitest suite, `qa:browser -- --list`, and typecheck pass.
- Browser QA list is a real CLI surface proof that lists at least one `apps/web/e2e` spec.
- No persistent preview server or generated dependency detritus remains.

userOutcomeReview:
- Functional harness outcome is mostly satisfied: `package.json` adds `test`, `test:watch`, and `qa:browser`; `vitest.config.ts` uses node environment and `src/**/*.test.ts`; `playwright.config.ts` uses preview on `127.0.0.1:4173`; `e2e/harness.spec.ts` lists under Playwright.
- Test outcome is satisfied: system/localSave tests cover happy and edge cases, including corrupt JSON/schema-invalid local saves.
- Evidence outcome is satisfied for command classes: task evidence and stop-hook evidence show focused tests, full Vitest, browser list, and typecheck passed.
- Cleanup outcome is not satisfied because generated `node_modules` changes remain visible in git status and are not ignored.

checked artifact paths:
- `.omo/plans/catsnsoup-inspired-progression.md`
- `.omo/evidence/task-1-catsnsoup-inspired-progression.txt`
- `.omo/evidence/task-1-stop-hook-verification-3.txt`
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
- `.gitignore`
- `apps/web/node_modules/.package-lock.json`

commands inspected:
- `sed -n '1,220p' .omo/plans/catsnsoup-inspired-progression.md`
- `sed -n '1,260p' .omo/evidence/task-1-catsnsoup-inspired-progression.txt`
- `sed -n '1,260p' .omo/evidence/task-1-stop-hook-verification-3.txt`
- `sed -n '1,220p' apps/web/package.json`
- `sed -n '1,220p' apps/web/tsconfig.json`
- `sed -n '1,220p' .gitignore`
- `sed -n '1,220p' apps/web/vitest.config.ts`
- `sed -n '1,220p' apps/web/playwright.config.ts`
- `sed -n '1,220p' apps/web/e2e/harness.spec.ts`
- `sed -n '1,320p' apps/web/src/lib/localSave.test.ts`
- `npm run qa:browser -- --list`
- `lsof -nP -iTCP:4173 -sTCP:LISTEN`
- `git check-ignore -v apps/web/node_modules/vitest/package.json apps/web/node_modules/.package-lock.json`
- `git diff -- apps/web/node_modules/.package-lock.json`
- `git status --porcelain=v1 -uall apps/web/node_modules | awk '$1=="??"{c++} $1=="M"{m++} END{print "untracked=" c+0; print "modified=" m+0}'`

exact evidence gaps:
- Dirty-worktree adversarial coverage is unsupported: evidence says unrelated dirty state was preserved, but current `apps/web/node_modules` has 3793 untracked entries and one modified tracked generated lockfile.
- Cleanup evidence only proves no port 4173 listener; it does not prove dependency-install generated files were cleaned or ignored.
- No separate code-review report artifact with explicit `remove-ai-slops`/`programming` overfit-slop coverage was present among the user-specified artifacts. Direct reviewer pass found no harness-code slop blocker beyond the generated dependency cleanup issue.

tsconfig judgment:
- The `apps/web/tsconfig.json` include change is justified for Todo 1 because the new TypeScript config/spec files (`e2e`, `vitest.config.ts`, and `playwright.config.ts`) should be included in `tsc --noEmit`.

remediation:
- Add an ignore rule for dependency directories, preferably `node_modules/`, unless the project intentionally tracks `apps/web/node_modules`.
- Restore the generated tracked npm install metadata: `git restore -- apps/web/node_modules/.package-lock.json`.
- Remove untracked generated dependency artifacts under `apps/web/node_modules` after confirming they are all install output, for example with `git clean -fd -- apps/web/node_modules` only if the team intends `node_modules` to be untracked/ignored; if tracked `node_modules` is intentional, clean only the new Vitest/happy-dom dependency paths.
- Re-run `git status --short --untracked-files=all apps/web/node_modules` and require no output before checking Todo 1 complete.
