# Todo 4 Code Review After ExpeditionSystem Refactor

Final verdict: PASS

codeQualityStatus: WATCH
recommendation: APPROVE
reportPath: `.omo/evidence/todo-4-code-review-after-refactor-catsnsoup-inspired-progression.md`
blockers: None

## Skill-Perspective Check

- `omo:remove-ai-slops`: Ran by reading the skill file and applying its criteria for oversized modules, dead helpers, duplicate formulas, implementation-mirroring tests, needless abstraction, and false-confidence coverage. Result: no blocking slop remains in the Todo 4 review surface.
- `omo:programming`: Ran by reading the skill file and `references/typescript/README.md`, then applying TypeScript strictness, no escape hatches, test-shape, and 250 pure-LOC criteria. Result: no blocking violation remains; all inspected production/helper files are below 250 pure LOC and the no-excuse audit passes.

## CRITICAL

None.

## HIGH

None.

## MEDIUM

None.

## LOW

1. The worktree is materially dirty and many Todo 4 files are untracked.
   - Evidence: `git status --short --untracked-files=all` reports broad modified/untracked files across multiple todos, including `apps/web/src/game/systems/CatProgressSystem.ts`, `apps/web/src/game/systems/CatProgressSystem.test.ts`, `apps/web/src/game/systems/ExpeditionSystem.test.ts`, `apps/web/src/game/systems/ExpeditionLocalEvents.ts`, `apps/web/src/game/systems/CollectionMilestoneSystem.ts`, `apps/web/src/game/systems/ExpeditionPlanning.ts`, `apps/web/src/game/systems/ExpeditionCompletionRewards.ts`, and `apps/web/src/game/data/progressionEconomy.ts`.
   - Impact: not a Todo 4 approval blocker because source and tests were inspected live and verification was rerun, but attribution remains noisy until the work is committed or isolated.

2. `getExpeditionAffectionReward` uses a literal `100` for the final cap.
   - File: `apps/web/src/game/systems/ExpeditionCompletionRewards.ts:24`
   - Impact: non-blocking because the acceptance cap is explicitly `100`, `clampAffection` is already sourced from `progressionEconomy`, and the production completion cap is covered. For future maintainability, importing `MAX_AFFECTION` would remove the remaining magic cap literal.

## Prior Blocker Verification

1. Production `ExpeditionSystem.completeExpedition` grants expedition affection to the participating cat and caps at 100.
   - Source inspected:
     - `apps/web/src/game/systems/ExpeditionSystem.ts:99` enters the public completion API.
     - `apps/web/src/game/systems/ExpeditionSystem.ts:111` mutates real game state on completion.
     - `apps/web/src/game/systems/ExpeditionSystem.ts:112` reads the participating cat progress via `expedition.catKey`.
     - `apps/web/src/game/systems/ExpeditionSystem.ts:117` applies `getExpeditionAffectionReward(cat, getExpeditionAffectionGain())`.
     - `apps/web/src/game/systems/ExpeditionSystem.ts:123` writes back only `[expedition.catKey]`.
     - `apps/web/src/game/data/progressionEconomy.ts:21` defines expedition affection gain as `3`.
     - `apps/web/src/game/data/progressionEconomy.ts:141` exposes `getExpeditionAffectionGain`.
     - `apps/web/src/game/systems/ExpeditionCompletionRewards.ts:15` defines the reward helper; line 24 caps the resulting affection at `100`.
   - Regression inspected:
     - `apps/web/src/game/systems/ExpeditionSystem.test.ts:63` covers the production `completeExpedition` cap path.
     - `apps/web/src/game/systems/ExpeditionSystem.test.ts:97` calls `system.completeExpedition()`.
     - `apps/web/src/game/systems/ExpeditionSystem.test.ts:101` asserts `{ level: 4, affection: 100 }`.
   - Result: fixed.

2. Cat training formulas use `progressionEconomy` as source of truth.
   - Source inspected:
     - `apps/web/src/game/systems/CatProgressSystem.ts:2` imports economy helpers.
     - `apps/web/src/game/systems/CatProgressSystem.ts:42` exposes `getTrainingCost`.
     - `apps/web/src/game/systems/CatProgressSystem.ts:47` delegates cost to `getCatTrainingCost`.
     - `apps/web/src/game/systems/CatProgressSystem.ts:69` delegates state transition to `getCatTrainingResult`.
     - `apps/web/src/game/data/progressionEconomy.ts:18` defines `CAT_TRAINING_BASE_COST`.
     - `apps/web/src/game/data/progressionEconomy.ts:19` defines `CAT_TRAINING_COST_PER_LEVEL`.
     - `apps/web/src/game/data/progressionEconomy.ts:20` defines `CAT_TRAINING_AFFECTION_GAIN`.
     - `apps/web/src/game/data/progressionEconomy.ts:127` defines `getCatTrainingCost`.
     - `apps/web/src/game/data/progressionEconomy.ts:131` defines `getCatTrainingResult`.
   - Regression inspected:
     - `apps/web/src/game/systems/CatProgressSystem.test.ts:87` covers shared-source training behavior.
     - `apps/web/src/game/systems/CatProgressSystem.test.ts:90` uses `getCatTrainingCost` for expected cost.
     - `apps/web/src/game/systems/CatProgressSystem.test.ts:91` uses `getCatTrainingResult` for expected progress.
     - `apps/web/src/game/systems/CatProgressSystem.test.ts:103` calls the system cost.
     - `apps/web/src/game/systems/CatProgressSystem.test.ts:104` calls `trainCat`.
     - `apps/web/src/game/systems/CatProgressSystem.test.ts:109` asserts store progress equals the shared helper result.
   - Absence check: `rg -n "grantExpeditionAffection|addAffection|getCatTrainingCostForLevel|CAT_TRAINING_BASE_COST|CAT_TRAINING_COST_PER_LEVEL|CAT_TRAINING_AFFECTION_GAIN" ...` returned no matches in the scoped system/test files.
   - Result: fixed.

3. `ExpeditionSystem.ts` size and responsibility blocker is fixed.
   - Source inspected:
     - `apps/web/src/game/systems/ExpeditionSystem.ts:11` delegates milestone card/claim behavior to `CollectionMilestoneSystem`.
     - `apps/web/src/game/systems/ExpeditionSystem.ts:15` delegates completion reward helpers to `ExpeditionCompletionRewards`.
     - `apps/web/src/game/systems/ExpeditionSystem.ts:16` delegates local event behavior to `ExpeditionLocalEvents`.
     - `apps/web/src/game/systems/ExpeditionSystem.ts:22` delegates requirement/duration calculation to `ExpeditionPlanning`.
     - `apps/web/src/game/systems/ExpeditionSystem.ts:209` through `apps/web/src/game/systems/ExpeditionSystem.ts:222` preserve the public event/milestone wrapper APIs used by UI callers.
   - Pure LOC scan:
     - `ExpeditionSystem.ts`: 208
     - `ExpeditionLocalEvents.ts`: 81
     - `CollectionMilestoneSystem.ts`: 55
     - `ExpeditionPlanning.ts`: 63
     - `ExpeditionCompletionRewards.ts`: 24
   - Result: fixed.

## Todo 4 Acceptance Review

- Training spends research, increases level, grants affection, and changes computed bonuses:
  - Source: `apps/web/src/game/systems/CatProgressSystem.ts:55`, `apps/web/src/game/systems/CatProgressSystem.ts:69`, `apps/web/src/game/systems/CatProgressSystem.ts:72`, `apps/web/src/game/systems/CatProgressSystem.ts:75`, `apps/web/src/game/systems/CatProgressSystem.ts:83`.
  - Test: `apps/web/src/game/systems/CatProgressSystem.test.ts:8`, `apps/web/src/game/systems/CatProgressSystem.test.ts:24`, `apps/web/src/game/systems/CatProgressSystem.test.ts:25`, `apps/web/src/game/systems/CatProgressSystem.test.ts:26`, `apps/web/src/game/systems/CatProgressSystem.test.ts:27`.
- Insufficient research is refused without mutation:
  - Source: `apps/web/src/game/systems/CatProgressSystem.ts:65`.
  - Test: `apps/web/src/game/systems/CatProgressSystem.test.ts:35`, `apps/web/src/game/systems/CatProgressSystem.test.ts:51`, `apps/web/src/game/systems/CatProgressSystem.test.ts:57`, `apps/web/src/game/systems/CatProgressSystem.test.ts:58`.
- Level 10 training is refused without spending currency:
  - Source: `apps/web/src/game/systems/CatProgressSystem.ts:44`, `apps/web/src/game/systems/CatProgressSystem.ts:62`.
  - Test: `apps/web/src/game/systems/CatProgressSystem.test.ts:61`, `apps/web/src/game/systems/CatProgressSystem.test.ts:77`, `apps/web/src/game/systems/CatProgressSystem.test.ts:83`, `apps/web/src/game/systems/CatProgressSystem.test.ts:84`.
- Computed bonuses include base plus level/affection growth for the specialty:
  - Source: `apps/web/src/game/systems/CatProgressSystem.ts:88`, `apps/web/src/game/systems/CatProgressSystem.ts:103`, `apps/web/src/game/systems/CatProgressSystem.ts:117`, `apps/web/src/game/data/progressionEconomy.ts:90`, `apps/web/src/game/data/progressionEconomy.ts:100`, `apps/web/src/game/data/progressionEconomy.ts:109`, `apps/web/src/game/data/progressionEconomy.ts:118`.
  - Test: `apps/web/src/game/systems/CatProgressSystem.test.ts:112`, `apps/web/src/game/systems/CatProgressSystem.test.ts:127`.
- Persistence through parse preserves trained cat progress:
  - Test: `apps/web/src/game/systems/CatProgressSystem.test.ts:135`, `apps/web/src/game/systems/CatProgressSystem.test.ts:146`, `apps/web/src/game/systems/CatProgressSystem.test.ts:152`.

## Public API / Behavior Preservation

- Existing `ExpeditionSystem` callers still resolve against the same public methods:
  - `apps/web/src/game/GameApp.ts:51` constructs `ExpeditionSystem`.
  - `apps/web/src/game/scenes/OceanScene.ts:127` calls `getActiveExpeditionProgress`.
  - `apps/web/src/game/GameApp.ts:162` calls `updateExpeditionCompletion`.
  - `apps/web/src/game/ui/ExpeditionPanel.ts:192` calls `startExpedition`.
  - `apps/web/src/game/ui/ExpeditionPanel.ts:205` calls `completeExpedition`.
  - `apps/web/src/game/ui/AquariumPanel.ts:148` and `apps/web/src/game/ui/AquariumPanel.ts:161` call event/milestone card APIs.
  - `apps/web/src/game/ui/AquariumPanel.ts:247` and `apps/web/src/game/ui/AquariumPanel.ts:253` call event/milestone claim APIs.
- The refactor preserves type exports for UI imports:
  - `apps/web/src/game/systems/ExpeditionSystem.ts:24`
  - `apps/web/src/game/systems/ExpeditionSystem.ts:25`

## Commands Run

- `sed -n '1,220p' /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/remove-ai-slops/SKILL.md`
  - Status: PASS, exit 0.
- `sed -n '221,520p' /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/remove-ai-slops/SKILL.md`
  - Status: PASS, exit 0.
- `sed -n '1,260p' /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/SKILL.md`
  - Status: PASS, exit 0.
- `sed -n '261,620p' /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/SKILL.md`
  - Status: PASS, exit 0.
- `sed -n '1,260p' /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/references/typescript/README.md`
  - Status: PASS, exit 0.
- `cat AGENTS.md`
  - Status: PASS, exit 0; file is empty.
- `git status --short`
  - Status: PASS, exit 0; broad dirty worktree.
- `git status --short --untracked-files=all`
  - Status: PASS, exit 0; broad dirty worktree with many untracked evidence/source/test files.
- `git diff --stat`
  - Status: PASS, exit 0; tracked diff present across 27 files before this artifact was written.
- `git diff --name-status`
  - Status: PASS, exit 0; tracked modified/deleted files listed.
- `git diff -- apps/web/src/game/systems/ExpeditionSystem.ts apps/web/src/game/systems/CatProgressSystem.ts apps/web/src/game/systems/CatProgressSystem.test.ts apps/web/src/game/systems/ExpeditionSystem.test.ts apps/web/src/game/data/progressionEconomy.ts`
  - Status: PASS, exit 0; tracked diff inspected. Most new Todo 4 files are untracked, so source was inspected directly with `nl -ba`.
- `sed -n '1,260p' .omo/evidence/todo-4-code-review-catsnsoup-inspired-progression.md`
  - Status: PASS, exit 0.
- `sed -n '1,260p' .omo/evidence/task-4-remediation-catsnsoup-inspired-progression.txt`
  - Status: PASS, exit 0.
- `sed -n '1,260p' .omo/evidence/todo-4-code-review-after-remediation-catsnsoup-inspired-progression.md`
  - Status: PASS, exit 0.
- `sed -n '1,260p' .omo/evidence/task-4-expedition-system-refactor-catsnsoup-inspired-progression.txt`
  - Status: PASS, exit 0.
- `sed -n '1,260p' .omo/plans/catsnsoup-inspired-progression.md`
  - Status: PASS, exit 0.
- `nl -ba apps/web/src/game/systems/CatProgressSystem.ts`
  - Status: PASS, exit 0; inspected lines 1-132.
- `nl -ba apps/web/src/game/systems/CatProgressSystem.test.ts`
  - Status: PASS, exit 0; inspected lines 1-154.
- `nl -ba apps/web/src/game/systems/ExpeditionSystem.ts`
  - Status: PASS, exit 0; inspected lines 1-230.
- `nl -ba apps/web/src/game/systems/ExpeditionSystem.test.ts`
  - Status: PASS, exit 0; inspected lines 1-167.
- `nl -ba apps/web/src/game/systems/ExpeditionLocalEvents.ts`
  - Status: PASS, exit 0; inspected lines 1-87.
- `nl -ba apps/web/src/game/systems/CollectionMilestoneSystem.ts`
  - Status: PASS, exit 0; inspected lines 1-61.
- `nl -ba apps/web/src/game/systems/ExpeditionPlanning.ts`
  - Status: PASS, exit 0; inspected lines 1-68.
- `nl -ba apps/web/src/game/systems/ExpeditionCompletionRewards.ts`
  - Status: PASS, exit 0; inspected lines 1-26.
- `nl -ba apps/web/src/game/data/progressionEconomy.ts`
  - Status: PASS, exit 0; inspected lines 1-255.
- `cat apps/web/package.json`
  - Status: PASS, exit 0.
- `rg -n "getLocalEventCards|claimLocalEvent|getMilestoneCards|claimMilestone|startExpedition|completeExpedition|calculateExpeditionReward|rollCreatureDiscovery|updateExpeditionCompletion|getActiveExpeditionProgress" apps/web/src`
  - Status: PASS, exit 0; public call sites inspected.
- `rg -n "grantExpeditionAffection|addAffection|getCatTrainingCostForLevel|CAT_TRAINING_BASE_COST|CAT_TRAINING_COST_PER_LEVEL|CAT_TRAINING_AFFECTION_GAIN" apps/web/src/game/systems/CatProgressSystem.ts apps/web/src/game/systems/CatProgressSystem.test.ts apps/web/src/game/systems/ExpeditionSystem.test.ts apps/web/src/game/systems/ExpeditionSystem.ts`
  - Status: PASS as absence check, exit 1; no stale removed helper/API names found.
- `rg -n "getCatTrainingCost|getCatTrainingResult|getExpeditionAffectionGain|getExpeditionAffectionReward" apps/web/src`
  - Status: PASS, exit 0; confirmed live source/test call sites.
- `npm run test -- --run src/game/systems/ExpeditionSystem.test.ts src/game/systems/CatProgressSystem.test.ts --reporter=verbose`
  - Status: PASS, exit 0; 2 test files and 11 tests passed.
- `npm run test -- --run --reporter=verbose`
  - Status: PASS, exit 0; 14 test files and 66 tests passed.
- `npm run typecheck`
  - Status: PASS, exit 0; `tsc --noEmit` completed without diagnostics.
- `awk ... apps/web/src/game/systems/CatProgressSystem.ts apps/web/src/game/systems/CatProgressSystem.test.ts apps/web/src/game/systems/ExpeditionSystem.ts apps/web/src/game/systems/ExpeditionSystem.test.ts apps/web/src/game/systems/ExpeditionLocalEvents.ts apps/web/src/game/systems/CollectionMilestoneSystem.ts apps/web/src/game/systems/ExpeditionPlanning.ts apps/web/src/game/systems/ExpeditionCompletionRewards.ts apps/web/src/game/data/progressionEconomy.ts`
  - Status: PASS, exit 0.
  - Pure LOC: CatProgressSystem 119, CatProgressSystem.test 118, ExpeditionSystem 208, ExpeditionSystem.test 148, ExpeditionLocalEvents 81, CollectionMilestoneSystem 55, ExpeditionPlanning 63, ExpeditionCompletionRewards 24, progressionEconomy 220.
- `rg -n "as any|: any|@ts-ignore|@ts-expect-error" apps/web/src/game/systems/CatProgressSystem.ts apps/web/src/game/systems/CatProgressSystem.test.ts apps/web/src/game/systems/ExpeditionSystem.ts apps/web/src/game/systems/ExpeditionSystem.test.ts apps/web/src/game/systems/ExpeditionLocalEvents.ts apps/web/src/game/systems/CollectionMilestoneSystem.ts apps/web/src/game/systems/ExpeditionPlanning.ts apps/web/src/game/systems/ExpeditionCompletionRewards.ts apps/web/src/game/data/progressionEconomy.ts`
  - Status: PASS as absence check, exit 1; no matches.
- `env NODE_PATH=/Users/hanseunghun/cod25new/01.\ idle-heal/apps/web/node_modules bun run /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/scripts/typescript/check-no-excuse-rules.ts src/game/systems/ExpeditionSystem.ts src/game/systems/ExpeditionLocalEvents.ts src/game/systems/CollectionMilestoneSystem.ts src/game/systems/ExpeditionPlanning.ts src/game/systems/ExpeditionCompletionRewards.ts src/game/systems/CatProgressSystem.ts src/game/systems/CatProgressSystem.test.ts src/game/systems/ExpeditionSystem.test.ts src/game/data/progressionEconomy.ts`
  - Status: PASS, exit 0; `No violations in 9 file(s).`
- `git diff --check`
  - Status: PASS, exit 0.

## Adversarial Checks

- stale_state: PASS. I inspected current source/tests with line numbers after reading the prior evidence, then reran focused tests, full tests, typecheck, LOC, escape-hatch scan, and no-excuse audit.
- dirty_worktree: WATCH. The worktree is broadly dirty with many untracked files. This is an attribution risk, not a current Todo 4 blocker, because the reviewed files were read directly and verification was rerun.
- flaky_tests: PASS. Focused Todo 4 tests passed in this review, full Vitest passed in this review, and the critical expedition affection tests use deterministic discovery rollers (`() => 1` for no discovery, `() => 0` for discovery).
- misleading_success_output: PASS. I did not rely on remediation output alone. The remediation artifact named concrete artifact paths, and I independently verified the prior blockers, current source, tests, typecheck, LOC, and no-excuse audit.

## Summary

The prior Todo 4 functionality blockers are fixed. Training behavior, persistence, insufficient-research refusal, level-cap refusal, computed bonuses, and the real production expedition affection cap are covered by current source and regression tests.

The ExpeditionSystem refactor remediation also fixes the prior code-quality blocker. `ExpeditionSystem.ts` is now 208 pure LOC, extracted helper modules are below 250 pure LOC, no scoped file contains `as any`, `: any`, `@ts-ignore`, or `@ts-expect-error`, and the public methods used by existing callers remain available.
