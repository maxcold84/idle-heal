# Todo 4 Gate Review: Catsnsoup Inspired Progression

recommendation: APPROVE
adversarialVerify: confirmed

## Blockers

None.

## OriginalIntent

Todo 4 asked for local cat growth and affection systems: training existing cats with research points, level and affection caps, computed bonus changes, save/load persistence, UI training controls, and expedition completion affection rewards.

## DesiredOutcome

- Training spends the exact research cost from `progressionEconomy`, increases level by 1, grants 5 affection, and mutates the selected cat exactly once.
- Training refuses insufficient research and level 10 without currency or progress mutation.
- Effective cat bonus is base bonus plus `(level - 1) + Math.floor(affection / 20)` for the cat's specialty.
- Trained progress survives the persisted-save parse boundary.
- `ExpeditionSystem.completeExpedition()` grants 3 affection to the participating cat through the real completion path and caps affection at 100.
- Todo 4 code has one source of truth for training formulas, no stale duplicate formulas, no slop/overfit blockers, and `ExpeditionSystem.ts` remains under 250 pure LOC after refactor.

## UserOutcomeReview

Confirmed. Current source and tests satisfy the Todo 4 behavior the user would expect. The last code-review blocker was remediated by extracting expedition helper responsibilities, and direct verification shows `ExpeditionSystem.ts` is now 208 pure LOC. The plan checkbox at `.omo/plans/catsnsoup-inspired-progression.md:111` still reads `[ ]`; I did not change it because this gate review is read-only except for this report artifact. That is a stale-state/watch item, not a behavioral blocker.

## Checked Artifact Paths

- `.omo/plans/catsnsoup-inspired-progression.md`
- `.omo/evidence/task-4-catsnsoup-inspired-progression.txt`
- `.omo/evidence/todo-4-code-review-catsnsoup-inspired-progression.md`
- `.omo/evidence/task-4-remediation-catsnsoup-inspired-progression.txt`
- `.omo/evidence/todo-4-code-review-after-remediation-catsnsoup-inspired-progression.md`
- `.omo/evidence/task-4-expedition-system-refactor-catsnsoup-inspired-progression.txt`
- `.omo/evidence/todo-4-code-review-after-refactor-catsnsoup-inspired-progression.md`
- `apps/web/src/game/systems/CatProgressSystem.ts`
- `apps/web/src/game/systems/CatProgressSystem.test.ts`
- `apps/web/src/game/systems/ExpeditionSystem.ts`
- `apps/web/src/game/systems/ExpeditionSystem.test.ts`
- `apps/web/src/game/systems/ExpeditionCompletionRewards.ts`
- `apps/web/src/game/systems/ExpeditionPlanning.ts`
- `apps/web/src/game/systems/ExpeditionLocalEvents.ts`
- `apps/web/src/game/systems/CollectionMilestoneSystem.ts`
- `apps/web/src/game/data/progressionEconomy.ts`
- `apps/web/src/game/ui/CatCollectionPanel.ts`
- `apps/web/src/game/ui/CatCollectionPanel.test.ts`
- `apps/web/src/game/stores/gameStore.ts`
- `apps/web/src/lib/localSave.ts`
- `apps/web/src/game/systems/EconomySystem.ts`
- `apps/web/src/game/systems/DiscoverySystem.ts`

## Direct Evidence

- Training behavior: `CatProgressSystem.ts:55-84` spends research and writes only `[catKey]`; `CatProgressSystem.test.ts:8-33` verifies research spend, level 2, affection 5, and bonus change.
- Insufficient research: `CatProgressSystem.ts:65-67`; `CatProgressSystem.test.ts:35-59`.
- Level cap refusal: `CatProgressSystem.ts:42-47` and `62-64`; `CatProgressSystem.test.ts:61-84`.
- Source of truth: `CatProgressSystem.ts:7-8`, `47`, and `69` delegate training cost/result to `progressionEconomy`; formulas live at `progressionEconomy.ts:18-20`, `127-138`.
- Effective bonuses: `CatProgressSystem.ts:88-132` delegates specialty totals to `progressionEconomy.ts:90-125`; tested at `CatProgressSystem.test.ts:112-132`.
- Persistence parse: `gameStore.ts:133-153` includes `catProgress` in persisted state; `localSave.ts:108-114`, `200-219` parse/clamp it; tested at `CatProgressSystem.test.ts:135-152`.
- Expedition affection real path: `ExpeditionSystem.ts:99-140` is the public completion path; line `117` applies `getExpeditionAffectionReward(cat, getExpeditionAffectionGain())`, and lines `123-126` write back only the participating cat. The gain is `3` at `progressionEconomy.ts:21`, `141-142`; the cap is in `ExpeditionCompletionRewards.ts:15-25`. Tests cover default gain and cap at `ExpeditionSystem.test.ts:22-61` and `63-102`.
- Refactor/public API: `ExpeditionSystem.ts:209-223` preserves event/milestone wrapper methods; typecheck and tests passed after extraction to `ExpeditionCompletionRewards.ts`, `ExpeditionPlanning.ts`, `ExpeditionLocalEvents.ts`, and `CollectionMilestoneSystem.ts`.

## Commands Run

- `sed -n '1,240p' .../skills/programming/SKILL.md` - PASS, exit 0.
- `sed -n '1,260p' .../skills/remove-ai-slops/SKILL.md` - PASS, exit 0.
- `sed -n '1,260p' .../skills/programming/references/typescript/README.md` - PASS, exit 0.
- `sed -n '1,260p' .../skills/programming/references/code-smells.md` - PASS, exit 0.
- `git status --short` and `git status --short --untracked-files=all` - PASS, exit 0; broad dirty worktree observed.
- `git diff --stat` and scoped `git diff`/`git diff --name-status` - PASS, exit 0; tracked diff inspected, while new Todo 4 files are untracked and were read directly.
- `sed`/`nl -ba` reads over all checked evidence/source/test paths above - PASS, exit 0.
- `npm run test -- --run src/game/systems/ExpeditionSystem.test.ts src/game/systems/CatProgressSystem.test.ts src/game/ui/CatCollectionPanel.test.ts --reporter=verbose` from `apps/web` - PASS, exit 0; 3 files, 14 tests.
- `npm run test -- --run --reporter=verbose` from `apps/web` - PASS, exit 0; 14 files, 66 tests.
- `npm run typecheck` from `apps/web` - PASS, exit 0; `tsc --noEmit`.
- Pure LOC scan over reviewed system/UI/data files - PASS:
  - `CatProgressSystem.ts`: 119
  - `CatProgressSystem.test.ts`: 118
  - `ExpeditionSystem.ts`: 208
  - `ExpeditionSystem.test.ts`: 148
  - `ExpeditionCompletionRewards.ts`: 24
  - `ExpeditionPlanning.ts`: 63
  - `ExpeditionLocalEvents.ts`: 81
  - `CollectionMilestoneSystem.ts`: 55
  - `progressionEconomy.ts`: 220
  - `CatCollectionPanel.ts`: 76
  - `CatCollectionPanel.test.ts`: 67
- Strict escape scan `rg -n "\b(as any|: any|@ts-ignore|@ts-expect-error)\b" ...` - PASS as no-match, exit 1.
- Bundled TypeScript no-excuse audit over 11 reviewed files - PASS, exit 0; `No violations in 11 file(s).`
- `git diff --check` - PASS, exit 0.
- Search for separate manual QA matrix/notepad artifacts in scoped evidence and `.omo` - no such artifact found.

## Adversarial Probes

- stale_state: PASS with watch note. The Todo 4 plan checkbox is still `[ ]`, but current source/tests/evidence were inspected directly after the latest refactor evidence, then focused tests, full tests, typecheck, LOC, escape-hatch scan, and no-excuse audit were rerun.
- dirty_worktree: WATCH. The worktree is broadly dirty and many Todo 4 files are untracked. This is an attribution risk, but not a completion blocker for this gate because the exact current files were read directly and all relevant commands passed.
- flaky_tests: PASS. Focused tests passed once in this review; full suite passed once. Critical expedition tests use deterministic `DiscoverySystem` random sources (`() => 1` and `() => 0`) rather than timing or randomness.
- misleading_success_output: PASS. I did not trust executor prose. I inspected the initial FAIL report, remediation report, final PASS report, current source/tests, and reran the required commands independently.
- command_only_false_positive: PASS. Approval is based on direct source/test inspection plus commands, not on command counts alone.

## RemoveAiSlops And Programming Pass

Direct slop/overfit review found no unresolved blocker:
- No deletion-only, tautological, or removal-only tests in the Todo 4 acceptance path.
- The source-of-truth test intentionally checks delegation to `progressionEconomy`; it is tied to a gate criterion and is paired with value-level behavior tests, so it is not false confidence by itself.
- The ExpeditionSystem extraction is justified by the prior 356 pure-LOC blocker and now splits by named responsibilities rather than arbitrary files.
- No stale duplicate training formula remains outside `progressionEconomy`.
- No TypeScript escape hatches were found in reviewed files.

## Evidence Gaps

- The plan checkbox remains unchecked at `.omo/plans/catsnsoup-inspired-progression.md:111`; read-only gate review did not modify it.
- No standalone manual QA matrix or notepad path was provided or found. The user-specified Todo 4 QA scope is automated unit/UI tests, and those pass; full final browser/manual QA appears to belong to later plan Todo 12/F3, not this Todo 4 gate.

