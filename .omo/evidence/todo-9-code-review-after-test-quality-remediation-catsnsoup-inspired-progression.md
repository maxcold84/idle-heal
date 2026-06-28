# Todo 9 Code Review After Test-Quality Remediation

Final verdict: PASS
codeQualityStatus: PASS
recommendation: APPROVE
reportPath: .omo/evidence/todo-9-code-review-after-test-quality-remediation-catsnsoup-inspired-progression.md

## Goal And Scope

- Goal: re-review Todo 9 after test-quality remediation for `.omo/plans/catsnsoup-inspired-progression.md`.
- Process note honored: Todo 9 being unchecked at `.omo/plans/catsnsoup-inspired-progression.md:151` was not treated as a failure by itself.
- Evidence inspected:
  - `.omo/evidence/todo-9-code-review-after-remediation-catsnsoup-inspired-progression.md`
  - `.omo/evidence/task-9-test-quality-remediation-catsnsoup-inspired-progression.txt`
- Relevant source/tests inspected:
  - `apps/web/src/game/systems/LocalEventSystem.test.ts:1-122`
  - `apps/web/src/game/systems/LocalEventSystem.ts:1-66`
  - `apps/web/src/game/data/localEvents.ts:1-60`
  - `apps/web/src/game/data/progressionEconomy.ts:203-248`
  - `apps/web/src/game/systems/ExpeditionSystem.ts:92-120`, `:202-216`
  - `apps/web/src/game/systems/ExpeditionSystem.test.ts:15-77`, `:142-155`
  - `apps/web/src/game/systems/AquariumSystem.ts:61-71`
  - `apps/web/src/game/stores/gameStore.ts:103-108`, `:134-167`
  - `apps/web/src/game/ui/AquariumPanel.ts:141-227`, `:247-255`
  - `apps/web/src/game/ui/AquariumPanel.test.ts:60-96`
  - `apps/web/src/game/ui/ExpeditionPanel.ts:51-257`
  - `apps/web/src/game/ui/ExpeditionPanel.test.ts:17-92`
  - `apps/web/src/lib/localSave.ts:237-275`
  - `apps/web/src/lib/localSave.test.ts:247-279`
  - `apps/web/src/lib/saveMerge.ts:184-227`
  - `apps/web/src/lib/saveMerge.test.ts:10-99`

## Skill Perspective Check

- Ran the required skill-perspective check by loading:
  - `omo:remove-ai-slops`: `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/remove-ai-slops/SKILL.md`
  - `omo:programming`: `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/SKILL.md`
  - TypeScript reference: `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/references/typescript/README.md`
  - Code-smells reference: `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/references/code-smells.md`
- `remove-ai-slops` result: the prior deletion-only/path-existence test blocker is fixed. The replacement LocalEventSystem test is observable behavior and not a requested-removal/path assertion.
- `programming` result: PASS. The non-const TypeScript assertion in `apps/web/src/game/systems/ExpeditionSystem.test.ts` was replaced with a compiler-checked `satisfies` fixture.

## Findings By Severity

### CRITICAL

- None.

### HIGH

- None.

### MEDIUM

- None.

### LOW

- None.

## Must-Check Results

1. No deletion-only/filesystem/path-existence test remains: PASS.
   - `rg -n "ExpeditionLocalEvents|existsSync|node:fs|import\\.meta\\.url|new URL" apps/web/src/game/systems/LocalEventSystem.test.ts` exited 1 with no output.
   - `LocalEventSystem.test.ts:109-120` now records `completeCoralExpedition` and asserts only `first-coral-patrol` advances while training/decor/milestone events stay at `0`.

2. Replacement test is observable behavior: PASS.
   - `apps/web/src/game/systems/LocalEventSystem.test.ts:109-120` calls `recordLocalEventAction(current, "completeCoralExpedition")` and checks resulting progress by event key.
   - Related integration coverage still exists in `apps/web/src/game/systems/ExpeditionSystem.test.ts:28-54` and `:56-77` for coral vs non-coral completion behavior.

3. Original Todo 9 blockers remain fixed: PASS.
   - `test ! -e apps/web/src/game/systems/ExpeditionLocalEvents.ts` exited 0.
   - `rg -n "ExpeditionLocalEvents" apps/web/src/game -g '!**/*.test.ts'` exited 1 with no production references.
   - `find apps/web/src/game/systems -maxdepth 1 -name '*LocalEvent*' -print` returned only `LocalEventSystem.ts` and `LocalEventSystem.test.ts`.
   - Aquarium reward text renders independently from claim button state at `apps/web/src/game/ui/AquariumPanel.ts:207-216`.
   - `apps/web/src/game/ui/AquariumPanel.test.ts:84-95` asserts incomplete, claimable, and claimed local-event reward/card states.

4. Todo 9 acceptance and guardrails: PASS.
   - Static event definitions are local one-shot data with action kinds at `apps/web/src/game/data/localEvents.ts:21-46`.
   - Progress path is centralized through `recordLocalEventAction` at `apps/web/src/game/systems/LocalEventSystem.ts:18-23` and `applyLocalEventProgress` at `apps/web/src/game/data/progressionEconomy.ts:224-248`.
   - No scoped non-data file exceeds 250 pure LOC: `AquariumPanel.ts` 246, `ExpeditionPanel.ts` 241, `LocalEventSystem.ts` 60, `LocalEventSystem.test.ts` 86, `AquariumPanel.test.ts` 80, `ExpeditionPanel.test.ts` 78.
   - Exact guardrail grep only matched the intentional negative guardrail test text at `LocalEventSystem.test.ts:91` and `:93`.

## Commands Run

- `git status --short`: exit 0. Worktree is heavily dirty with many tracked and untracked changes.
- `git diff --name-status`: exit 0.
- `git diff --stat`: exit 0. Tracked diff summary showed 32 tracked files changed.
- `cat .omo/evidence/todo-9-code-review-after-remediation-catsnsoup-inspired-progression.md`: exit 0.
- `cat .omo/evidence/task-9-test-quality-remediation-catsnsoup-inspired-progression.txt`: exit 0.
- `nl -ba` on scoped source/test/evidence files listed above: exit 0.
- `rg -n "ExpeditionLocalEvents|existsSync|node:fs|import\\.meta\\.url|new URL" apps/web/src/game/systems/LocalEventSystem.test.ts`: exit 1/no matches.
- `test ! -e apps/web/src/game/systems/ExpeditionLocalEvents.ts`: exit 0.
- `rg -n "ExpeditionLocalEvents" apps/web/src/game -g '!**/*.test.ts'`: exit 1/no matches.
- `find apps/web/src/game/systems -maxdepth 1 -name '*LocalEvent*' -print`: exit 0; only `LocalEventSystem.ts` and `LocalEventSystem.test.ts`.
- `rg -n "recordLocalEventAction\\(|claimLocalEvent\\(|getLocalEventCards\\(|localEventProgress" apps/web/src/game apps/web/src/lib -g '*.ts'`: exit 0.
- Scoped strict no-any/no-ignore/non-null scan: exit 1/no matches.
- Exact guardrail grep for dates/network/payment/season/random/gacha terms in scoped Todo 9 files: exit 0 only for negative test text.
- Scoped pure LOC scan: exit 0; counts listed in Must-Check Results.
- Broader touched TypeScript pure LOC scan: exit 0; no touched non-data/catalog file was over 250 pure LOC.
   - Current strict escape scan for `apps/web/src/game/systems/ExpeditionSystem.test.ts`: exit 1/no matches for `\bas\b|: any|@ts-ignore|@ts-expect-error`.
   - Current assertion scan for `apps/web/src/game/systems/ExpeditionSystem.test.ts`: exit 1/no matches for `as PersistedGameState["localEventProgress"]` or `PersistedGameState["localEventProgress"]`.
   - Current pure LOC scan for `apps/web/src/game/systems/ExpeditionSystem.test.ts`: exit 0; 234 pure LOC.
- Broader touched TypeScript no-any/no-ignore/non-null scan: exit 1/no matches.
- `npm run test -- --run src/game/systems/LocalEventSystem.test.ts --reporter=verbose` from `apps/web`: exit 0, 1 file / 6 tests passed.
- `npm run test -- --run src/game/systems/LocalEventSystem.test.ts src/game/ui/AquariumPanel.test.ts --reporter=verbose` from `apps/web`: exit 0, 2 files / 9 tests passed.
- `npm run test -- --run src/game/systems/LocalEventSystem.test.ts src/game/ui/ExpeditionPanel.test.ts src/game/ui/AquariumPanel.test.ts --reporter=verbose` from `apps/web`: exit 0, 3 files / 10 tests passed.
- `npm run test -- --run --reporter=verbose` from `apps/web`: exit 0, 18 files / 86 tests passed.
- `npm run typecheck` from `apps/web`: exit 0.

## Adversarial Checks

- stale_state: PASS with note. Todo 9 remains unchecked in the plan at line 151, but the task explicitly said not to fail solely for that under start-work. Source/evidence state is current enough to verify the remediation directly.
- dirty_worktree: WATCH. The worktree is broadly dirty and contains many untracked source/evidence files. Relevant files were inspected directly rather than relying on tracked diff output.
- flaky_tests: PASS. Focused, paired, bundled, full Vitest, and typecheck commands all exited 0 on first run without retries.
- misleading_success_output: PASS. Current strict escape and assertion scans have no matches in `ExpeditionSystem.test.ts`.
- malformed_input: PASS. Local-event malformed save input is clamped/normalized at `localSave.ts:237-275` and covered by `localSave.test.ts:247-279`; merge clamps and ORs claimed state at `saveMerge.ts:184-227` and is covered by `saveMerge.test.ts:10-99`.

## Blockers

- None.
