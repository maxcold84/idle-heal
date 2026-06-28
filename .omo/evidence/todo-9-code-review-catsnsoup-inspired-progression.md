# Todo 9 Code Review: Local Cozy Event Cards

Verdict: FAIL
codeQualityStatus: BLOCK
recommendation: REQUEST_CHANGES
reportPath: .omo/evidence/todo-9-code-review-catsnsoup-inspired-progression.md

## Skill Perspective Check

- Loaded `omo:remove-ai-slops` from `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/remove-ai-slops/SKILL.md`.
- Loaded `omo:programming` from `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/SKILL.md`.
- Loaded TypeScript programming reference from `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/references/typescript/README.md`.
- Result: the diff violates both perspectives. `remove-ai-slops` flags the unused duplicate local-event implementation as dead production code and the UI reward check as false confidence from incomplete tests. `programming` flags the same duplicate as needless/incorrect production surface and the missing behavior assertion as a test-quality gap. No TS escape hatch or >250 pure LOC violation was found in the scanned Todo 9 files.

## Findings By Severity

### CRITICAL

- None.

### HIGH

1. `apps/web/src/game/systems/ExpeditionLocalEvents.ts:23` introduces an unused duplicate local-event implementation with contradictory behavior.
   - The file is untracked but sits under `apps/web/src`, so it is part of the source tree and typecheck surface.
   - `ExpeditionLocalEvents.ts:23-27` records a `trainCat` event from an expedition-start helper, which contradicts the accepted behavior that starting an expedition is a no-op for local events.
   - `ExpeditionLocalEvents.ts:29-43` records coral completion for every expedition completion, records it a second time on discovery, and records `trainCat` on completion. That violates action-kind isolation.
   - Production imports `apps/web/src/game/systems/LocalEventSystem.ts` from `apps/web/src/game/systems/ExpeditionSystem.ts:16`; `rg` found no imports of `ExpeditionLocalEvents.ts`.
   - Blocker: delete this stale duplicate or replace it with the canonical implementation, then rerun tests/typecheck. Passing tests do not excuse dead contradictory production code.

2. Event cards do not display rewards for incomplete or already-claimed events.
   - `apps/web/src/game/ui/AquariumPanel.ts:207-215` computes `rewardText`, but only includes it in the button label when `event.canClaim` is true. Incomplete cards render only `Locked`; claimed cards render only `Claimed`.
   - Todo 9 acceptance says each event goal displays progress and reward. The current UI only displays the reward for ready-to-claim cards.
   - `apps/web/src/game/ui/AquariumPanel.test.ts:60-93` asserts the ready event reward button, but does not assert reward visibility for the incomplete `First Coral Patrol` or claimed `Cozy Tank Corner` cards.
   - Blocker: show reward information independent of claim state and add assertions for incomplete, claimable, and claimed event cards.

### MEDIUM

1. The plan state is stale.
   - `.omo/plans/catsnsoup-inspired-progression.md:151` still has `- [ ] 9. Add local cozy event cards`, while `.omo/evidence/task-9-catsnsoup-inspired-progression.txt:944-947` claims green/final cleanup status.
   - This is not a runtime bug, but it is a stale_state/misleading-progress risk for downstream reviewers.

2. Placement-event integration lacks a direct regression test.
   - Production records placement event progress through `apps/web/src/game/systems/AquariumSystem.ts:61-71`.
   - Existing tests cover `recordLocalEventAction(..., "placeDecoration")` only indirectly in `apps/web/src/game/systems/LocalEventSystem.test.ts:22-40`, and `DecorationSystem.test.ts` exercises placement without local-event assertions.
   - Source inspection shows the production UI path uses `AquariumSystem.placeDecoration`, but a focused test should lock `cozy-tank-corner` progress and unrelated-event no-ops for successful/failed placements.

### LOW

1. Executor evidence overstated cleanup coverage.
   - `.omo/evidence/task-9-catsnsoup-inspired-progression.txt:929-947` reports cleanup scans passing, but the listed scan omitted `apps/web/src/game/systems/ExpeditionLocalEvents.ts`, which is the stale duplicate local-event source.
   - Treat the evidence file as incomplete, not authoritative.

## Files And Lines Inspected

- `.omo/plans/catsnsoup-inspired-progression.md:151-156`
- `.omo/evidence/task-9-catsnsoup-inspired-progression.txt:88`, `:133`, `:784`, `:886`, `:894`, `:939`, `:944-947`
- `apps/web/src/game/data/localEvents.ts:3-60`
- `apps/web/src/game/data/progressionEconomy.ts:203-248`
- `apps/web/src/game/stores/gameStore.ts:40-84`, `:103-154`
- `apps/web/src/game/systems/LocalEventSystem.ts:18-65`
- `apps/web/src/game/systems/ExpeditionLocalEvents.ts:23-87`
- `apps/web/src/game/systems/CatProgressSystem.ts:56-79`
- `apps/web/src/game/systems/ExpeditionSystem.ts:92-120`, `:202-216`
- `apps/web/src/game/systems/CollectionMilestoneSystem.ts:38-55`
- `apps/web/src/game/systems/AquariumSystem.ts:61-71`
- `apps/web/src/game/ui/AquariumPanel.ts:141-225`
- `apps/web/src/game/ui/AquariumPanel.test.ts:60-93`
- `apps/web/src/game/i18n.ts:131-133`
- `apps/web/src/game/i18nCatalog.ts:77`, `:147`
- `apps/web/src/lib/localSave.ts:237-275`
- `apps/web/src/lib/saveMerge.ts:184-227`
- Relevant tests in `LocalEventSystem.test.ts`, `CatProgressSystem.test.ts`, `ExpeditionSystem.test.ts`, `CollectionMilestoneSystem.test.ts`, `DecorationSystem.test.ts`, `AquariumPanel.test.ts`, `ExpeditionPanel.test.ts`, `localSave.test.ts`, `saveMerge.test.ts`.

## Commands Run

- `git status --short` from repo root: exit 0. Dirty worktree with many earlier todo changes and untracked Todo 9 files.
- `git diff --stat` from repo root: exit 0. Tracked diff showed 32 files, 1874 insertions, 163 deletions; untracked source files were not represented in this stat.
- `git diff --name-only` from repo root: exit 0. Confirmed tracked files only; untracked Todo 9 files required direct inspection.
- `cat .omo/evidence/task-9-catsnsoup-inspired-progression.txt`: exit 0. Evidence claims final green, but was treated as untrusted.
- `cat .omo/plans/catsnsoup-inspired-progression.md`: exit 0. Todo 9 checkbox remains unchecked.
- `npm run test -- --run src/game/systems/LocalEventSystem.test.ts src/game/ui/ExpeditionPanel.test.ts src/game/ui/AquariumPanel.test.ts --reporter=verbose` from `apps/web`: exit 0, 3 files / 9 tests passed.
- `npm run test -- --run src/game/systems/CatProgressSystem.test.ts src/game/systems/ExpeditionSystem.test.ts src/game/systems/CollectionMilestoneSystem.test.ts src/game/systems/DecorationSystem.test.ts --reporter=verbose` from `apps/web`: exit 0, 4 files / 26 tests passed.
- `npm run test -- --run src/lib/localSave.test.ts src/lib/saveMerge.test.ts --reporter=verbose` from `apps/web`: exit 0, 2 files / 12 tests passed.
- `npm run test -- --run --reporter=verbose` from `apps/web`: exit 0, 18 files / 85 tests passed.
- `npm run typecheck` from `apps/web`: exit 0.
- Pure LOC scan over Todo 9 relevant files: exit 0. Highest non-data/catalog counts: `localSave.test.ts` 250, `localSave.ts` 249, `AquariumPanel.ts` 245, `ExpeditionSystem.test.ts` 234, `saveMerge.ts` 230. Extra stale `ExpeditionLocalEvents.ts` is 81.
- Strict TS escape scan over Todo 9 files: exit 1/no matches for `as any`, `as unknown`, `: any`, `@ts-ignore`, `@ts-expect-error`, and common non-null assertion forms.
- Guardrail grep with word boundaries: exit 0 with benign hits only for existing `Date.now` timestamps/tests, remote save-merge/sync naming, and negative guardrail test text. No local event definitions with dates, server/network dependency, ads, payment, daily/season cycles, repeatable rewards, random rewards, gacha, or paid refresh mechanics were found.
- `rg -n "first-coral-patrol|curious-diver-training|cozy-tank-corner|first-milestone-claim" apps/web/src/game/ui apps/web/src/game/i18n.ts apps/web/src/game/i18nCatalog.ts`: exit 0. UI source uses translated event names; raw event keys appear only in catalog/tests.
- `rg -n "GAME_MENU_KEYS|BottomMenu|menuShort|selectedMenu" apps/web/src/game`: exit 0. `GAME_MENU_KEYS` remains `["expedition", "cats", "equipment", "aquarium", "dex"]`; no new bottom tab.
- `rg -n "ExpeditionLocalEvents|LocalEventCards|claimLocalEvent" apps/web/src/game/systems apps/web/src/game/ui`: exit 0. No production import of `ExpeditionLocalEvents.ts` found.

## Adversarial Checks

- stale_state: FAIL. Todo 9 remains unchecked in the plan while the evidence claims final green status; additionally, stale duplicate `ExpeditionLocalEvents.ts` remains in source.
- dirty_worktree: WATCH. The worktree is heavily dirty across earlier todos and docs. I did not treat unrelated dirty files as Todo 9 blockers, but untracked local-event files were inspected because they are in scope.
- flaky_tests: PASS. Required targeted tests, full Vitest suite, and typecheck passed on rerun. No retry was needed.
- misleading_success_output: FAIL. Executor cleanup evidence omitted the stale duplicate `ExpeditionLocalEvents.ts`, so the reported cleanup pass is incomplete.
- malformed_input: WATCH. Save/load and merge clamp event progress, drop unknown event keys by fixed-key normalization, and merge claimed state with OR. Negative progress with `claimed: true` is preserved as `{ progress: 0, claimed: true }`; that does not create duplicate payout risk, but it can preserve an inconsistent malformed save state.

## Requirement Check Summary

1. Matching action kinds: implemented in the canonical path, but blocked by stale contradictory duplicate source.
2. Monotonic/clamped/idempotent progress: canonical path passes source review and tests.
3. Incomplete/duplicate claims: canonical path passes source review and tests.
4. Save/load/merge: passes source review and tests for local event progress.
5. UI event cards: FAIL. Rewards are not visible for incomplete or claimed cards.
6. No dates/server/network/ads/payment/daily/repeatable/random: pass for event definitions/canonical implementation.
7. Quality blockers: FAIL. Dead duplicate production source remains.
8. Todo 4/6/8 behavior: required regression suites passed.

## Blockers

- Remove or reconcile `apps/web/src/game/systems/ExpeditionLocalEvents.ts`; it is dead, untracked, and behaviorally wrong.
- Show reward information on every local event card state and add tests covering incomplete, claimable, and claimed event rewards.
- Update the stale Todo 9 plan checkbox/evidence state after code fixes so downstream review is not misled.
