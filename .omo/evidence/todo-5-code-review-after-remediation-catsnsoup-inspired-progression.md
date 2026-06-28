# Todo 5 Code Review After Matching-Stat Remediation

Final verdict: PASS
codeQualityStatus: WATCH
recommendation: APPROVE
reportPath: `.omo/evidence/todo-5-code-review-after-remediation-catsnsoup-inspired-progression.md`
blockers: none

## Scope

Reviewed Todo 5, "Add equipment upgrade levels and costs", from `.omo/plans/catsnsoup-inspired-progression.md:119-124`, with emphasis on the prior blocker in `.omo/evidence/todo-5-code-review-catsnsoup-inspired-progression.md:25-35`.

Files inspected:
- `.omo/evidence/todo-5-code-review-catsnsoup-inspired-progression.md:1-90`
- `.omo/evidence/task-5-catsnsoup-inspired-progression.txt:1-96`
- `.omo/evidence/task-5-matching-stat-remediation-catsnsoup-inspired-progression.txt:1-170`
- `.omo/plans/catsnsoup-inspired-progression.md:119-124`
- `docs/ECONOMY.md:109-115`
- `apps/web/src/game/data/equipment.ts:16-53`
- `apps/web/src/game/data/progressionEconomy.ts:153-179`
- `apps/web/src/game/systems/EquipmentUpgradeSystem.ts:12-37`
- `apps/web/src/game/systems/EquipmentUpgradeSystem.test.ts:12-132`
- `apps/web/src/game/ui/EquipmentPanel.ts:146-170`
- `apps/web/src/game/ui/EquipmentPanel.test.ts:8-110`
- `apps/web/src/game/systems/ExpeditionSystem.ts:296-352`
- `apps/web/src/game/systems/EconomySystem.ts:35-90`
- `apps/web/src/game/systems/DiscoverySystem.ts:41-53`

## Skill-Perspective Check

Ran the required skill-perspective check before judging test relevance and maintainability:
- `remove-ai-slops` skill was loaded from `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/remove-ai-slops/SKILL.md`.
- `programming` skill was loaded from `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/SKILL.md`, including the TypeScript reference and code-smells reference.

Result: the diff does not violate either perspective in a blocking way. Tests are behavior-oriented and not deletion-only or tautological. Production code avoids `any`, `as any`, `as unknown`, `@ts-ignore`, `@ts-expect-error`, enums, non-null assertions, and catch-swallowing in scoped Todo 5 files. `progressionEconomy.ts` is still in the 200-250 pure LOC warning band, but below the 250-line defect threshold.

## CRITICAL

None.

## HIGH

None.

## MEDIUM

None.

## LOW

1. Missing dedicated regression for diving-suit discovery non-scaling.

   `apps/web/src/game/systems/EquipmentUpgradeSystem.test.ts:123-132` proves an upgraded diving suit preserves its base oxygen bonus without level scaling, but no test explicitly asserts `getEffectiveEquipmentDiscoveryBonus("beginner-diving-suit", upgradedLevel)` stays at the base discovery value. Current production code is correct because `apps/web/src/game/data/progressionEconomy.ts:173-179` applies discovery level scaling only to `"underwater-camera"`, so this is not a blocker. It is a narrow coverage gap against the user's requested regression list.

2. Future reward/research/duration scaling remains generic.

   `apps/web/src/game/data/progressionEconomy.ts:145-150` and `apps/web/src/game/data/progressionEconomy.ts:169-170` still scale reward, research, and duration bonuses by level for any equipment key. The prior blocker was depth/oxygen/camera-discovery matching stats, and those are now explicit. For future equipment keys, TypeScript should force explicit upgrade costs through `EQUIPMENT_UPGRADE_BASE_COST` and `EQUIPMENT_UPGRADE_PER_LEVEL_COST`, but reward/research/duration auto-scaling is still a design convention to be documented if new gear is added.

## Prior Blocker Check

Prior failure: `progressionEconomy.ts` applied depth/oxygen level scaling to all equipment keys, allowing cameras and oxygen tanks to grant non-matching stats.

Current production behavior:
- `apps/web/src/game/data/progressionEconomy.ts:153-159` applies depth level scaling only when `key === "beginner-diving-suit"`; other equipment returns its base `depthBonus`.
- `apps/web/src/game/data/progressionEconomy.ts:161-167` applies oxygen level scaling only when `key === "small-oxygen-tank"`; other equipment returns its base `oxygenBonus`.
- `apps/web/src/game/data/progressionEconomy.ts:173-179` applies discovery level scaling only when `key === "underwater-camera"`; other equipment returns its base `discoveryBonus`.

Consumer check:
- `apps/web/src/game/systems/ExpeditionSystem.ts:305-309` uses the corrected effective depth/oxygen helpers for requirement checks.
- `apps/web/src/game/systems/DiscoverySystem.ts:41-53` uses the corrected effective discovery helper for discovery chance.
- `apps/web/src/game/ui/EquipmentPanel.ts:153-169` displays camera as discovery-only, oxygen tank as oxygen-only, and suit as depth plus its existing base oxygen.

Regression check:
- `apps/web/src/game/systems/EquipmentUpgradeSystem.test.ts:99-110` proves camera upgrades do not increase depth or oxygen.
- `apps/web/src/game/systems/EquipmentUpgradeSystem.test.ts:112-121` proves oxygen-tank upgrades do not increase depth.
- `apps/web/src/game/systems/EquipmentUpgradeSystem.test.ts:123-132` proves diving-suit upgrades do not increase oxygen beyond its base value.
- `apps/web/src/game/ui/EquipmentPanel.test.ts:23-35` proves the oxygen-tank UI does not advertise non-matching depth scaling.

Conclusion: the prior production blocker is fixed.

## Acceptance Criteria

- Upgrade owned equipment spends shell currency: PASS, covered at `apps/web/src/game/systems/EquipmentUpgradeSystem.test.ts:12-30`.
- Persisted level increases: PASS, covered at `apps/web/src/game/systems/EquipmentUpgradeSystem.test.ts:21-29` and UI action coverage at `apps/web/src/game/ui/EquipmentPanel.test.ts:37-51`.
- Computed stat/reward effect increases: PASS, stat helpers covered at `apps/web/src/game/systems/EquipmentUpgradeSystem.test.ts:82-97`; reward scaling covered at `apps/web/src/game/systems/EconomySystem.test.ts:25-63`.
- Blocks insufficient currency, non-owned gear, and level cap: PASS, covered at `apps/web/src/game/systems/EquipmentUpgradeSystem.test.ts:32-80` and `apps/web/src/game/ui/EquipmentPanel.test.ts:53-109`.
- UI shows current level, next bonus, cost, and upgrade action: PASS, covered at `apps/web/src/game/ui/EquipmentPanel.test.ts:8-21`.
- Matching-stat remediation: PASS, production helper and regressions verified above.

## Commands Run

- `sed -n '1,240p' /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/remove-ai-slops/SKILL.md`
  Status: 0.
- `sed -n '1,260p' /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/SKILL.md`
  Status: 0.
- `sed -n '1,260p' /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/references/typescript/README.md`
  Status: 0.
- `sed -n '1,520p' /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/references/code-smells.md`
  Status: 0.
- `git status --short`
  Status: 0. Worktree dirty with many unrelated modified/untracked files.
- `git diff --name-status`
  Status: 0. Confirmed tracked changes do not include untracked Todo 5 files.
- `npm run test -- --run src/game/systems/EquipmentUpgradeSystem.test.ts src/game/ui/EquipmentPanel.test.ts --reporter=verbose`
  Working dir: `apps/web`. Status: 0. Result: 2 files passed, 14 tests passed.
- `npm run test -- --run --reporter=verbose`
  Working dir: `apps/web`. Status: 0. Result: 14 files passed, 63 tests passed.
- `npm run typecheck`
  Working dir: `apps/web`. Status: 0.
- `rg -n "as any|: any|as unknown|@ts-ignore|@ts-expect-error|enum |!\\.|\\) => any|catch \\{|catch \\([^)]*\\)" <scoped Todo 5 files>`
  Status: 1, no matches.
- `NODE_PATH="/Users/hanseunghun/cod25new/01. idle-heal/apps/web/node_modules" bun run /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/scripts/typescript/check-no-excuse-rules.ts <scoped Todo 5 files>`
  Status: 0. Output: `No violations in 5 file(s).`
- Pure LOC `awk` checks:
  - `apps/web/src/game/data/progressionEconomy.ts`: 220
  - `apps/web/src/game/systems/EquipmentUpgradeSystem.ts`: 33
  - `apps/web/src/game/systems/EquipmentUpgradeSystem.test.ts`: 85
  - `apps/web/src/game/ui/EquipmentPanel.ts`: 167
  - `apps/web/src/game/ui/EquipmentPanel.test.ts`: 103

## Adversarial Checks

stale_state:
- Checked current source, current tests, previous review, original evidence, remediation evidence, plan lines, and economy docs before judging.
- The plan checkbox for Todo 5 remains unchecked at `.omo/plans/catsnsoup-inspired-progression.md:119`, so status metadata is stale. The source/tests themselves satisfy Todo 5.

dirty_worktree:
- `git status --short` shows many unrelated modified/untracked files across other todos.
- Scoped target status shows `EquipmentPanel.ts`, `DiscoverySystem.ts`, `EconomySystem.ts`, and `ExpeditionSystem.ts` are modified, while `progressionEconomy.ts`, `EquipmentUpgradeSystem.ts`, `EquipmentUpgradeSystem.test.ts`, and `EquipmentPanel.test.ts` are untracked.
- Review judgment is limited to Todo 5 and the matching-stat remediation; unrelated dirty files are not treated as approval for the whole plan.

flaky_tests:
- Focused Todo 5 suite passed in this review run.
- Full Vitest suite passed in this review run.
- Typecheck passed in this review run.
- I did not run repeated randomized/shuffled tests; residual flake risk is low for these synchronous unit/DOM tests.

misleading_success_output:
- I did not rely on remediation evidence alone. The current focused suite, full suite, typecheck, source inspection, strict checker, and LOC checks were re-run or inspected directly.
- Original evidence had stale failures for full test/typecheck; current commands now pass and are recorded above.

## Residual Risks

- The repository remains broadly dirty, so this is a Todo 5 approval only.
- One requested negative invariant, diving suit not gaining discovery chance, is proven by source inspection rather than a dedicated regression test.
- Future non-depth/non-oxygen/non-camera gear will not get arbitrary depth/oxygen/discovery scaling, but reward/research/duration scaling remains generic by convention.
