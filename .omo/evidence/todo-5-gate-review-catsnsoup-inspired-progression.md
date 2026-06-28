# Todo 5 Gate Review: Equipment Upgrade Levels and Costs

recommendation: APPROVE
AdversarialVerify verdict: confirmed
blockers: none

## originalIntent

Todo 5 in `.omo/plans/catsnsoup-inspired-progression.md` asks for deterministic equipment upgrades:
- Owned equipment can be upgraded with shell coins.
- Upgrade level is persisted in `equipmentLevels`, capped at level 10.
- Costs live in `progressionEconomy.ts`:
  - beginner diving suit: `30 + 18 * (currentLevel - 1)`
  - small oxygen tank: `28 + 16 * (currentLevel - 1)`
  - underwater camera: `24 + 14 * (currentLevel - 1)`
- Matching stat scaling:
  - depth gear adds `2 * (level - 1)` to depth
  - oxygen gear adds `2 * (level - 1)` to oxygen
  - camera adds `0.015 * (level - 1)` discovery before the cap
- `EquipmentPanel` shows level, next bonus, cost, and an upgrade action.
- Upgrades must not be randomized, add shop/chest mechanics, or spend research points.

## desiredOutcome

From the player perspective, pressing an enabled equipment upgrade button spends shells, raises the saved equipment level, updates the derived expedition/discovery/reward calculations, and disables/no-ops correctly for non-owned equipment, insufficient shells, or level cap. Matching-stat remediation must remain fixed: camera does not increase depth/oxygen, oxygen tank does not increase depth, suit does not level-scale oxygen, and discovery scaling is camera-only.

## userOutcomeReview

Confirmed. Current source and tests support Todo 5 behavior:
- `EquipmentUpgradeSystem.upgradeEquipment` checks ownership, cap, shell cost, mutates `equipmentLevels`, and subtracts shells in `apps/web/src/game/systems/EquipmentUpgradeSystem.ts:12-37`.
- Persisted state includes `equipmentLevels` in `PersistedGameState` and `persistedFromState` at `apps/web/src/game/stores/gameStore.ts:64-84` and `apps/web/src/game/stores/gameStore.ts:133-153`; `SaveSystem.saveGame` writes that snapshot at `apps/web/src/game/systems/SaveSystem.ts:51-65`.
- Costs and cap are implemented in `apps/web/src/game/data/progressionEconomy.ts:27-37` and `apps/web/src/game/data/progressionEconomy.ts:181-193`.
- Matching stat helpers are current and correct in `apps/web/src/game/data/progressionEconomy.ts:153-179`.
- Expedition requirements use effective depth/oxygen helpers in `apps/web/src/game/systems/ExpeditionSystem.ts:305-309`.
- Discovery uses the effective discovery helper and cap in `apps/web/src/game/systems/DiscoverySystem.ts:41-53`.
- Reward/research progression uses effective equipment level helpers in `apps/web/src/game/systems/EconomySystem.ts:35-90`.
- UI renders level/cost/next/action and calls the upgrade system in `apps/web/src/game/ui/EquipmentPanel.ts:37-92` and `apps/web/src/game/ui/EquipmentPanel.ts:146-170`.

The plan checkbox is still unchecked at `.omo/plans/catsnsoup-inspired-progression.md:119`. This is stale status metadata, not a behavior blocker for this read-only gate; I did not edit it.

## checked artifact paths

- `.omo/plans/catsnsoup-inspired-progression.md`
- `.omo/evidence/task-5-catsnsoup-inspired-progression.txt`
- `.omo/evidence/todo-5-code-review-catsnsoup-inspired-progression.md`
- `.omo/evidence/task-5-matching-stat-remediation-catsnsoup-inspired-progression.txt`
- `.omo/evidence/todo-5-code-review-after-remediation-catsnsoup-inspired-progression.md`
- `apps/web/src/game/data/equipment.ts`
- `apps/web/src/game/data/progressionEconomy.ts`
- `apps/web/src/game/systems/EquipmentUpgradeSystem.ts`
- `apps/web/src/game/systems/EquipmentUpgradeSystem.test.ts`
- `apps/web/src/game/ui/EquipmentPanel.ts`
- `apps/web/src/game/ui/EquipmentPanel.test.ts`
- `apps/web/src/game/systems/ExpeditionSystem.ts`
- `apps/web/src/game/systems/DiscoverySystem.ts`
- `apps/web/src/game/systems/EconomySystem.ts`
- `apps/web/src/game/systems/EconomySystem.test.ts`
- `apps/web/src/game/stores/gameStore.ts`
- `apps/web/src/lib/localSave.ts`
- `apps/web/src/lib/saveMerge.ts`
- `apps/web/src/game/systems/SaveSystem.ts`
- `docs/ECONOMY.md`
- `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/remove-ai-slops/SKILL.md`
- `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/SKILL.md`
- `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/references/typescript/README.md`
- `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/references/code-smells.md`

## acceptance checks

- Owned upgrade spends shells: PASS. `EquipmentUpgradeSystem.test.ts:12-30` and `EquipmentPanel.test.ts:37-51`.
- Persisted level increases: PASS. `EquipmentUpgradeSystem.test.ts:21-29` verifies `equipmentLevels`; `gameStore.ts:64-84`, `gameStore.ts:133-153`, and `SaveSystem.ts:51-65` prove that field is persisted by the existing save path.
- Matching computed effect changes: PASS. Helper tests cover suit depth, tank oxygen, and camera discovery in `EquipmentUpgradeSystem.test.ts:82-97`; production consumers use those helpers in expedition requirements, discovery chance, and rewards.
- Insufficient currency blocked: PASS. `EquipmentUpgradeSystem.test.ts:50-62`; `EquipmentPanel.test.ts:74-88`.
- Non-owned equipment blocked: PASS. `EquipmentUpgradeSystem.test.ts:32-48`; `EquipmentPanel.test.ts:53-72`.
- Level cap blocked: PASS. `EquipmentUpgradeSystem.test.ts:64-80`; `EquipmentPanel.test.ts:90-109`.
- Matching-stat remediation: PASS. `EquipmentUpgradeSystem.test.ts:99-132` covers camera no depth/oxygen, oxygen tank no depth, and suit oxygen not level-scaling. Source at `progressionEconomy.ts:173-179` makes discovery scaling camera-only.
- No random/shop/chest/research-point equipment spending: PASS. Scoped search found no random/shop/chest/loot usage in Todo 5 files; the only `researchPoints` match was unrelated local-event reward fallback in `progressionEconomy.ts:252`.

## remove-ai-slops and programming pass

Direct slop/overfit check:
- Tests are not deletion-only, tautological, or merely checking that removed behavior is gone. They exercise observable mutations, disabled UI actions, cost formulas, matching-stat negative invariants, and DOM output.
- Formula tests intentionally assert helper outputs because those helpers are the production contract consumed by expedition/discovery/economy systems.
- No implementation-mirroring-only coverage was used as the sole basis; source consumers and full test suite were inspected.
- No speculative new abstraction or scope drift was introduced in scoped Todo 5 files.
- `EquipmentUpgradeSystem.ts:24` has a redundant finite-cost guard after cap checking, but it is a low-risk defensive duplicate and not a blocker.

Programming checks:
- Strict escape-hatch scan found no `any`, `as any`, `as unknown`, `@ts-ignore`, `@ts-expect-error`, enum, non-null assertion, or catch-swallowing in scoped Todo 5 files.
- No-excuse checker passed on the five scoped files.
- Pure LOC:
  - `progressionEconomy.ts`: 220, warning band but below 250 defect threshold.
  - `EquipmentUpgradeSystem.ts`: 33.
  - `EquipmentUpgradeSystem.test.ts`: 85.
  - `EquipmentPanel.ts`: 167.
  - `EquipmentPanel.test.ts`: 103.

The code review after remediation explicitly includes the same skill-perspective coverage at `.omo/evidence/todo-5-code-review-after-remediation-catsnsoup-inspired-progression.md:29-35`, and the reported coverage is supported by direct inspection here.

## adversarial probes

stale_state:
- `stat` showed the after-remediation code review was written after the Todo 5 source remediation files.
- Current source/tests were re-read directly, then current commands were re-run; I did not trust prior success prose alone.
- The first evidence artifact contains stale full-suite/typecheck failures, while the later remediation evidence and my current runs show they now pass.
- The plan checkbox remains unchecked at `.omo/plans/catsnsoup-inspired-progression.md:119`; recorded as stale metadata.

dirty_worktree:
- `git status --short --untracked-files=all` shows a broadly dirty worktree across many todos.
- Scoped target status shows `EquipmentPanel.ts` modified and `progressionEconomy.ts`, `EquipmentUpgradeSystem.ts`, `EquipmentUpgradeSystem.test.ts`, and `EquipmentPanel.test.ts` untracked.
- Review is limited to Todo 5 behavior and does not approve the whole dirty worktree.

flaky_tests:
- Focused Todo 5 suite passed twice in this gate run: 2 files, 14 tests both times.
- Full Vitest suite passed once in this gate run: 14 files, 66 tests.
- Typecheck passed once.
- Residual flake risk is low for these synchronous unit/DOM tests; no randomized/shuffled mode was available in the requested commands.

misleading_success_output:
- I inspected code and tests, not just command output.
- I re-ran the exact requested focused suite, full suite, and typecheck.
- Prior evidence that said full suite/typecheck failed is now stale; current command output supersedes it.
- No command-only false positive found.

## commands run and status

- `sed -n '1,240p' /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/remove-ai-slops/SKILL.md` - exit 0.
- `sed -n '1,260p' /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/SKILL.md` - exit 0.
- `sed -n '1,260p' /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/references/typescript/README.md` - exit 0.
- `sed -n '1,260p' /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/references/code-smells.md` - exit 0.
- `pwd` - exit 0, confirmed workspace `/Users/hanseunghun/cod25new/01. idle-heal`.
- `git status --short` - exit 0, dirty worktree.
- `git diff --stat` - exit 0, dirty tracked changes summary.
- `rg -n "Add equipment upgrade levels and costs|Todo 5|equipment upgrade|upgrade levels" .omo/plans/catsnsoup-inspired-progression.md` - exit 0.
- `ls -l` for the four Todo 5 evidence artifacts - exit 0, all present.
- `git diff -- ...scoped paths...` - exit 0; tracked diff does not show untracked Todo 5 files.
- `sed`/`nl` reads of plan, evidence, source, tests, consumers, save path, and docs - exit 0, except `nl -ba apps/web/src/game/systems/SaveSystem.test.ts` - exit 1 because that test file does not exist.
- `npm run test -- --run src/game/systems/EquipmentUpgradeSystem.test.ts src/game/ui/EquipmentPanel.test.ts --reporter=verbose` in `apps/web` - exit 0, 2 files and 14 tests passed.
- `npm run test -- --run --reporter=verbose` in `apps/web` - exit 0, 14 files and 66 tests passed.
- `npm run typecheck` in `apps/web` - exit 0.
- `git status --short --untracked-files=all -- <scoped paths>` - exit 0, scoped dirty/untracked state recorded.
- `stat -f '%Sm %N' <evidence and source paths>` - exit 0, timestamps recorded.
- `rg -n "as any|: any|as unknown|@ts-ignore|@ts-expect-error|enum |!\\.|\\) => any|catch \\{|catch \\([^)]*\\)" <scoped files>` - exit 1, no matches.
- Pure LOC `awk` checks - exit 0 for all five scoped files.
- `NODE_PATH=/Users/hanseunghun/cod25new/01.\ idle-heal/apps/web/node_modules bun run /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/scripts/typescript/check-no-excuse-rules.ts <scoped files>` - exit 0, `No violations in 5 file(s).`
- Full `git status --short --untracked-files=all` - exit 0, broad dirty worktree recorded.
- Repeated focused Todo 5 suite - exit 0, 2 files and 14 tests passed again.
- `rg -n "random|Math\\.random|researchPoints|shop|chest|loot" <scoped files>` - exit 0 only because of unrelated `researchPoints` local-event fallback in `progressionEconomy.ts:252`; no equipment upgrade spending/randomization/shop/chest hit.

## exact evidence gaps

- The Todo 5 checkbox in the plan is still unchecked. Since this gate is read-only except for the required report artifact, I did not update it.
- There is no dedicated test asserting suit discovery remains unscaled. Source inspection proves discovery scaling is camera-only in `progressionEconomy.ts:173-179`, and the requested remediation list is otherwise directly tested.
- The worktree is broadly dirty and several Todo 5 files are untracked. This gate confirms Todo 5 behavior only, not repository readiness for commit.
