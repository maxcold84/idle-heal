# Todo 5 Code Review: Equipment Upgrade Levels and Costs

Verdict: FAIL
codeQualityStatus: BLOCK
recommendation: REQUEST_CHANGES

Scope reviewed:
- `apps/web/src/game/systems/EquipmentUpgradeSystem.ts`
- `apps/web/src/game/systems/EquipmentUpgradeSystem.test.ts`
- `apps/web/src/game/ui/EquipmentPanel.ts`
- `apps/web/src/game/ui/EquipmentPanel.test.ts`
- Equipment-related additions in `apps/web/src/game/data/progressionEconomy.ts`, `apps/web/src/game/i18nTypes.ts`, `apps/web/src/game/i18nCatalog.ts`
- `.omo/evidence/task-5-catsnsoup-inspired-progression.txt`

Skill-perspective check:
- `programming` skill loaded, including TypeScript reference. Result: strict TypeScript scan found no `any`, `as any`, `as unknown`, `@ts-ignore`, `@ts-expect-error`, enum, default export, catch swallowing, or non-null assertion in the scoped Todo 5 files. Scoped pure LOC counts are under the 250-line defect threshold.
- `remove-ai-slops` skill loaded. Result: no deletion-only tests, dead helpers, or major speculative abstractions found in the scoped implementation. However, the formula tests miss a negative invariant and allow a production over-scaling bug through.

## CRITICAL

None.

## HIGH

1. Non-matching equipment receives depth and oxygen level scaling.

   `apps/web/src/game/data/progressionEconomy.ts:153` and `apps/web/src/game/data/progressionEconomy.ts:158` add `(level - 1) * 2` unconditionally for every `EquipmentKey`. `apps/web/src/game/systems/ExpeditionSystem.ts:305` and `apps/web/src/game/systems/ExpeditionSystem.ts:309` consume those helpers for expedition requirements, so an upgraded underwater camera grants depth and oxygen even though Todo 5 says camera upgrades add discovery chance, and depth/oxygen scaling applies to the matching stat. The panel also uses the same helpers at `apps/web/src/game/ui/EquipmentPanel.ts:146`, so the small oxygen tank can display a depth upgrade it should not have.

   This violates the Todo 5 plan at `.omo/plans/catsnsoup-inspired-progression.md:120` and the economy documentation at `docs/ECONOMY.md:115`. Example impact: `"underwater-camera"` level 5 currently contributes `+8` depth and `+8` oxygen in addition to discovery, letting camera upgrades satisfy biome requirements that should be driven by depth/oxygen equipment.

   Required fix: constrain depth scaling to equipment with a depth stat, oxygen scaling to equipment with an oxygen stat, and camera scaling to discovery only, then add regression tests for negative cases such as camera depth/oxygen remaining zero and oxygen tank depth remaining zero after upgrades.

2. Focused formula coverage is incomplete and gives false confidence for the stat-scaling contract.

   `apps/web/src/game/systems/EquipmentUpgradeSystem.test.ts:82` only checks a positive suit cost, an oxygen bonus, and a camera discovery bonus. It does not assert that non-matching stats remain unchanged, which is exactly where the production bug above lives. This is not a blanket rejection of the tests: the no-op and DOM tests are behavior-oriented. The gap is specific to the stat formula contract and must be covered before approval.

## MEDIUM

1. RED evidence is summarized rather than preserved as raw command output.

   `.omo/evidence/task-5-catsnsoup-inspired-progression.txt:47` records a RED run and expected failure reason, but the artifact is a hand-written summary, not the raw failing Vitest output requested by the task plan. I cannot independently verify the red state without reverting implementation. Current green verification is strong, but the evidence quality does not fully prove TDD sequence.

## LOW

1. `EquipmentUpgradeSystem` contains a redundant finite-cost guard.

   `apps/web/src/game/systems/EquipmentUpgradeSystem.ts:24` checks `Number.isFinite(cost)` after `canUpgradeEquipment(currentLevel)` has already excluded the only current infinite-cost path. This is low-risk defensive duplication, not a blocker.

2. `progressionEconomy.ts` is in the warning band at 214 pure LOC.

   This is below the 250 pure-LOC defect threshold and much of the file is shared by other todos, so it is not a Todo 5 blocker. Future progression additions should avoid continuing to grow this module without a split.

## Acceptance Criteria

- Level cap: PASS. `canUpgradeEquipment` and `getEquipmentUpgradeCost` cap behavior is covered by focused tests.
- Shell costs: PASS. The three deterministic costs are present in `progressionEconomy.ts`.
- Stat bonuses: FAIL. Camera and non-matching equipment get depth/oxygen scaling.
- Panel current/next/cost/action: PARTIAL. The panel renders the required controls, but next-bonus text can reflect the same incorrect non-matching stat scaling.
- Non-owned, insufficient-shell, and cap no-op behavior: PASS in focused tests.

## Evidence Inspected

- Read Todo 5 plan lines `.omo/plans/catsnsoup-inspired-progression.md:119-124`.
- Read economy documentation lines `docs/ECONOMY.md:109-115`.
- Read scoped source and test files with line numbers.
- Read `.omo/evidence/task-5-catsnsoup-inspired-progression.txt`.
- Ran focused tests:
  `cd apps/web && npm run test -- --run src/game/systems/EquipmentUpgradeSystem.test.ts src/game/ui/EquipmentPanel.test.ts --reporter=verbose`
  Result: PASS, 2 files and 10 tests.
- Ran typecheck:
  `cd apps/web && npm run typecheck`
  Result: PASS.
- Ran full suite:
  `cd apps/web && npm run test -- --run --reporter=verbose`
  Result: PASS, 14 files and 55 tests.
- Ran strict TS escape-hatch scan across scoped files.
  Result: no matches.
- Verified pure LOC counts:
  `EquipmentUpgradeSystem.ts` 33, `EquipmentUpgradeSystem.test.ts` 68, `EquipmentPanel.ts` 161, `EquipmentPanel.test.ts` 91, `progressionEconomy.ts` 214, `i18nTypes.ts` 194, `i18nCatalog.ts` 144.

## Residual Risks

- The worktree is dirty with many concurrent todo changes; this review intentionally judged only Todo 5 equipment upgrade behavior.
- `progressionEconomy.ts` was already untracked according to the executor evidence, so ownership of shared progression helpers remains mixed across todos.
- Raw RED proof is not preserved, only summarized.

## Blockers

- Fix non-matching equipment stat scaling in `progressionEconomy.ts` and all consumers/UI output that depends on it.
- Add focused regression tests proving camera upgrades do not increase depth/oxygen and oxygen-tank upgrades do not increase depth.
