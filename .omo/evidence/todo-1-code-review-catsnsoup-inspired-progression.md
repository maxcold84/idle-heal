# Todo 1 Code Quality / Slop Review - catsnsoup-inspired-progression

verdict: PASS

review_scope: Todo 1 only for `.omo/plans/catsnsoup-inspired-progression.md`: Vitest/happy-dom/browser QA harness, tests, cache cleanup config, and `.omo/evidence/task-1*` evidence. Current review compared the Todo 1 files against baseline commit `4b85bf6` plus the current worktree cache-dir cleanup. Unrelated/concurrent `.omo/start-work`, executor-verify, and prior gate-review artifacts were not judged except where Todo 1 evidence referenced them.

## Findings

### CRITICAL

None.

### HIGH

None.

### MEDIUM

None.

### LOW

- `apps/web/playwright.config.ts:16` sets `reuseExistingServer: true`. The configured `webServer.command` is the required production preview command at `apps/web/playwright.config.ts:14`, and cleanup evidence currently proves no listener remained on port 4173, so this is not a blocker. The residual risk is that a future local run could accidentally reuse a stale server already listening on 4173 instead of starting `npm run preview`.
- `.omo/evidence/task-1-catsnsoup-inspired-progression.txt:30` and `.omo/evidence/task-1-red-catsnsoup-inspired-progression.txt:27` show the RED evidence came from an intentionally wrong expected shell reward. It proves the new test can fail and the GREEN evidence follows, but it is weaker than a RED caused by an actual missing/changed behavior.

## Programming Review

Skill-perspective check ran. I loaded `omo:programming` and the TypeScript reference before judging TypeScript discipline.

Result: PASS.

- No `any`, `as any`, `@ts-ignore`, `@ts-expect-error`, `.only`, `.skip`, snapshot-only tests, or console logging were found in the reviewed Todo 1 files.
- `apps/web/tsconfig.json:3-12` keeps strict TypeScript flags including `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noFallthroughCasesInSwitch`, `noPropertyAccessFromIndexSignature`, and `verbatimModuleSyntax`.
- The harness/config files are small and direct: `apps/web/vitest.config.ts:3-8`, `apps/web/vite.config.ts:4-6`, and `apps/web/playwright.config.ts:3-24`.
- Source/test file sizes are below the 250 pure-LOC concern threshold. `apps/web/package-lock.json` is a generated lockfile and not treated as an oversized source module.
- The `MemoryStorage` fake in `apps/web/src/lib/localSave.test.ts:8-34` is a narrow local fake for the `Storage` boundary, not speculative production abstraction.

## Remove AI Slops Review

Skill-perspective check ran. I loaded `omo:remove-ai-slops` and applied its categories to the Todo 1 production/config/test/evidence scope.

Result: PASS.

- No deletion-only tests, requested-removal-only tests, snapshot-only tests, dead helpers, vague TODO/FIXME markers, or fake GREEN output were found.
- The tests characterize observable current behavior before gameplay changes: economy rewards, discovery success/exhaustion/cap behavior, aquarium passive income and upgrade mutation/no-op behavior, offline reward calculation/cap behavior, and local-save round trip/normalization/corrupt JSON/schema-invalid behavior.
- Numeric assertions in `EconomySystem.test.ts`, `AquariumSystem.test.ts`, and `OfflineRewardSystem.test.ts` intentionally lock current formulas/data for a characterization-test foundation. I did not classify them as tautological because they call public systems and assert observable outputs rather than duplicating private helper logic.
- Cache cleanup is scoped: `.gitignore:3-4`, `apps/web/vite.config.ts:5`, and `apps/web/vitest.config.ts:4` redirect Vite/Vitest caches to ignored app-local directories because tracked `apps/web/node_modules` exists.

## Test Quality

Result: PASS.

- `apps/web/src/game/systems/EconomySystem.test.ts:5-43` covers reward calculation with equipment/discovery and null-discovery behavior.
- `apps/web/src/game/systems/DiscoverySystem.test.ts:7-75` covers deterministic discovery, exhausted biome options, and discovery chance cap.
- `apps/web/src/game/systems/AquariumSystem.test.ts:7-54` covers passive income, affordable upgrade mutation, and insufficient-shell no-op.
- `apps/web/src/game/systems/OfflineRewardSystem.test.ts:7-30` covers elapsed-time reward and two-hour cap.
- `apps/web/src/lib/localSave.test.ts:37-133` covers round trip, unknown/duplicate key normalization, corrupt JSON removal, schema-invalid removal, and metadata defaults.

## Harness Quality

Result: PASS with the LOW caveat above.

- `apps/web/package.json:11-13` adds `test`, `test:watch`, and `qa:browser`.
- `apps/web/package.json:25-29` and `apps/web/package-lock.json:20-24` include `happy-dom` and `vitest` with the existing npm lockfile workflow; Playwright remains present.
- `apps/web/vitest.config.ts:4-7` uses `.vitest-cache`, Node environment, and scoped `src/**/*.test.ts` inclusion.
- `apps/web/playwright.config.ts:4-15` scopes specs to `e2e/*.spec.ts` and uses the required production preview command.
- `apps/web/e2e/harness.spec.ts:3-8` is a minimal browser-listable smoke spec for the game shell roots.
- `apps/web/vite.config.ts:5` uses `.vite-cache`, and `.gitignore:3-4` ignores both app-local cache directories. `git check-ignore -v apps/web/.vite-cache apps/web/.vitest-cache` confirmed both ignore rules.

## Evidence Inspected

Commands inspected or run read-only:

- `git status --short`
- `git diff 4b85bf6 -- <Todo 1 files>`
- `git diff --check -- <Todo 1 files>`
- `rg -n "as any|: any|@ts-ignore|@ts-expect-error|\\.only\\(|\\.skip\\(|toMatchSnapshot|console\\.|TODO|FIXME" <Todo 1 files>`
- `wc -l <Todo 1 source/config/test files>`
- `git check-ignore -v apps/web/.vite-cache apps/web/.vitest-cache`
- `git status --short --untracked-files=all apps/web/node_modules apps/web/.vite-cache apps/web/.vitest-cache`

Evidence files inspected:

- `.omo/evidence/task-1-catsnsoup-inspired-progression.txt`
- `.omo/evidence/task-1-red-catsnsoup-inspired-progression.txt`
- `.omo/evidence/task-1-focused-rerun-catsnsoup-inspired-progression.txt`
- `.omo/evidence/task-1-full-vitest-catsnsoup-inspired-progression.txt`
- `.omo/evidence/task-1-browser-list-catsnsoup-inspired-progression.txt`
- `.omo/evidence/task-1-typecheck-catsnsoup-inspired-progression.txt`
- `.omo/evidence/task-1-cache-cleanup-catsnsoup-inspired-progression.txt`
- `.omo/evidence/task-1-vite-cache-cleanup-catsnsoup-inspired-progression.txt`
- `.omo/evidence/task-1-cleanup-catsnsoup-inspired-progression.txt`
- `.omo/evidence/task-1-stop-hook-verification.txt`
- `.omo/evidence/task-1-stop-hook-verification-2.txt`
- `.omo/evidence/task-1-stop-hook-verification-3.txt`

Evidence quality result: PASS.

- RED then GREEN evidence exists.
- Focused and full Vitest evidence exists and reports 5 files / 15 tests passing.
- Typecheck evidence exists and reports `tsc --noEmit`.
- Browser-list evidence exists and lists `e2e/harness.spec.ts`.
- Cleanup proofs exist for ignored `.vite-cache` / `.vitest-cache`, clean tracked `apps/web/node_modules`, and no remaining preview listener.

## Residual Risks

- I did not rerun Vitest, typecheck, or Playwright because this review was requested read-only and those commands can create caches or start processes. I inspected recorded evidence and ran read-only diff/status/scan commands.
- The Playwright smoke spec only verifies shell roots attach. That is acceptable for Todo 1 harness setup; later Todo 12 owns full production browser QA.
- The RED evidence is intentionally induced rather than a natural missing-behavior failure, so it is weaker as TDD process evidence even though it satisfies the Todo 1 artifact requirement.

## Recommendation

APPROVE. No CRITICAL or HIGH findings remain, and there are no blockers for Todo 1 approval.
