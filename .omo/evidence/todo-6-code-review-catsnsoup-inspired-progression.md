# Todo 6 Code Review - Catsnsoup Inspired Progression

Final verdict: FAIL
codeQualityStatus: BLOCK
recommendation: REQUEST_CHANGES
reportPath: `.omo/evidence/todo-6-code-review-catsnsoup-inspired-progression.md`

## Scope

Goal reviewed: Todo 6, "Integrate cat and equipment progression into expedition economy", from `.omo/plans/catsnsoup-inspired-progression.md`.

Primary evidence inspected:
- `.omo/evidence/task-6-catsnsoup-inspired-progression.txt`
- `.omo/plans/catsnsoup-inspired-progression.md:127`

Files and lines inspected:
- `apps/web/src/game/systems/ExpeditionPlanning.ts:34`, `:58`, `:73`, `:87`, `:108`
- `apps/web/src/game/systems/DiscoverySystem.ts:22`, `:41`
- `apps/web/src/game/systems/ExpeditionSystem.ts:55`, `:71`, `:88`, `:99`, `:143`, `:160`
- `apps/web/src/game/systems/ExpeditionSystem.test.ts:174`, `:220`, `:248`
- `apps/web/src/game/systems/EconomySystem.ts:35`, `:70`, `:81`
- `apps/web/src/game/systems/EconomySystem.test.ts:25`
- `apps/web/src/game/systems/CatProgressSystem.ts:42`, `:55`, `:88`
- `apps/web/src/game/systems/CatProgressSystem.test.ts:87`, `:112`
- `apps/web/src/game/systems/EquipmentUpgradeSystem.ts:12`
- `apps/web/src/game/systems/EquipmentUpgradeSystem.test.ts:82`, `:99`, `:112`, `:123`
- `apps/web/src/game/ui/ExpeditionPanel.ts:173`, `:224`, `:253`
- `apps/web/src/game/ui/ExpeditionPanel.test.ts:18`, `:66`
- `apps/web/src/game/i18nTypes.ts:95`
- `apps/web/src/game/i18nCatalog.ts:20`, `:89`
- `apps/web/src/styles.css:338`
- `apps/web/src/game/data/progressionEconomy.ts:90`, `:96`, `:100`, `:109`, `:118`, `:145`, `:153`, `:161`, `:169`, `:173`

Notepad path: not provided in the review request.

## Skill-Perspective Check

Ran/consulted:
- `omo:remove-ai-slops`: loaded `SKILL.md` and applied its slop categories to production code and tests.
- `omo:programming`: loaded `SKILL.md`, TypeScript reference, and code-smells reference.

Skill perspective result:
- Production/test logic does not show deletion-only tests, tautological removal tests, prompt brittleness, TS escape hatches, or needless production parsing/normalization for Todo 6.
- The diff violates the programming/remove-ai-slops file-size perspective and the user's explicit quality gate because a touched non-data/catalog file, `apps/web/src/styles.css`, is 636 pure LOC.

## Findings By Severity

### CRITICAL

None.

### HIGH

1. `apps/web/src/styles.css:338` - Todo 6 adds the expedition preview CSS to a touched non-data/catalog file that is 636 pure LOC. The review request explicitly requires "no touched non-data/catalog file >250 pure LOC"; the root LOC scan over the requested files returned `apps/web/src/styles.css:636`. This remains a blocker even though the added preview hunk itself is small. Split the stylesheet by responsibility or move the new preview styling into a scoped smaller file, then rerun the LOC scan.

### MEDIUM

1. `.omo/evidence/task-6-catsnsoup-inspired-progression.txt` - The executor's final `LOC_ESCAPE_SCAN` claims the touched-file scan passed and cites `ExpeditionPanel.ts` at 241 pure LOC, but it omits the requested touched stylesheet. Current reviewer scan finds `apps/web/src/styles.css:636`, so the success summary is incomplete for the requested gate. The artifact path is present, so this is not the "missing artifact path" blocker, but the evidence should be corrected before approval.

### LOW

1. `.omo/plans/catsnsoup-inspired-progression.md:127` - Todo 6 remains unchecked (`- [ ]`) while Todo 7 is checked. The code appears implemented, but the plan state is stale and should be reconciled after remediation.

2. `apps/web/src/game/ui/ExpeditionPanel.ts` - Pure LOC is 241, which is under the hard 250 limit but in the warning band. Any further additions should split UI responsibilities first.

## Requirement Checks

1. Effective cat/equipment levels alter requirement checks, duration, discovery chance, shell reward, and research reward through derived helpers:
   - Requirement checks: `checkExpeditionRequirements` calls `calculateEffectiveExpeditionStats` in `ExpeditionPlanning.ts:34-42`.
   - Duration: `calculateExpeditionDurationSeconds` derives duration from effective equipment duration helpers in `ExpeditionPlanning.ts:73-84`.
   - Discovery chance: `DiscoverySystem.calculateDiscoveryChance` delegates to `calculateExpeditionDiscoveryChance` in `DiscoverySystem.ts:41-42`.
   - Rewards: `EconomySystem.calculateExpeditionReward` uses progression helpers for cat and equipment reward/research bonuses in `EconomySystem.ts:35-64`.
   - No stale duplicated expedition formulas were found in `ExpeditionSystem.ts`; start/reward/discovery paths delegate to planning/economy helpers.

2. UI preview values match system calculations for at least two loadouts:
   - `ExpeditionPanel.test.ts:18-63` exercises default and progressed loadouts.
   - `ExpeditionPanel.test.ts:66-82` computes exact values through `calculateExpeditionPreview` and asserts rendered depth, oxygen, discovery, duration, shell, and research text.

3. One active expedition guard remains enforced:
   - Guard in `ExpeditionSystem.ts:60-63`.
   - Regression in `ExpeditionSystem.test.ts:220-245`.

4. Todo 4 behavior remains intact:
   - Expedition completion grants/caps affection via `ExpeditionSystem.ts:111-127` and `ExpeditionCompletionRewards`.
   - Cat training uses `progressionEconomy` helpers in `CatProgressSystem.ts:42-83`.
   - Focused regression tests passed.

5. Todo 5 behavior remains intact:
   - Matching-stat scaling remains suit-only/tank-only/camera-only in `progressionEconomy.ts:153-178`.
   - Regression tests cover camera no depth/oxygen scaling, tank no depth scaling, and suit no oxygen scaling in `EquipmentUpgradeSystem.test.ts:99-131`.

6. No new quality issues:
   - TS escape scan found no matches.
   - Functional tests/typecheck passed.
   - Blocked by `apps/web/src/styles.css` being a touched non-data/catalog file over 250 pure LOC.

## Commands Run

From repo root unless noted:
- `sed -n '1,260p' /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/remove-ai-slops/SKILL.md` - status 0
- `sed -n '261,520p' /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/remove-ai-slops/SKILL.md` - status 0
- `sed -n '1,260p' /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/SKILL.md` - status 0
- `sed -n '1,260p' /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/references/typescript/README.md` - status 0
- `sed -n '1,260p' /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/references/code-smells.md` - status 0
- `sed -n '261,520p' /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/references/code-smells.md` - status 0
- `git status --short` - status 0
- `git rev-parse --show-toplevel` - status 0
- `sed -n '1,220p' .omo/evidence/task-6-catsnsoup-inspired-progression.txt` - status 0
- `sed -n '221,520p' .omo/evidence/task-6-catsnsoup-inspired-progression.txt` - status 0
- `git diff -- ...requested files...` - status 0, output truncated by tool, followed by direct file inspection
- `nl -ba ...requested source/test files...` - status 0
- `rg -n "cat\\.level|depthBonus|oxygenBonus|durationBonus|discoveryBonus|researchBonus|rewardBonus|calculateDiscoveryChance|calculateExpeditionReward|calculateExpeditionDurationSeconds|checkExpeditionRequirements|calculateEffectiveExpeditionStats|calculateExpeditionPreview" apps/web/src/game/systems apps/web/src/game/ui apps/web/src/game/data/progressionEconomy.ts` - status 0
- `npm run test -- --run src/game/systems/ExpeditionSystem.test.ts src/game/systems/EconomySystem.test.ts src/game/ui/ExpeditionPanel.test.ts --reporter=verbose` from `apps/web` - status 0, 3 files/12 tests passed
- `npm run test -- --run src/game/systems/CatProgressSystem.test.ts src/game/systems/EquipmentUpgradeSystem.test.ts --reporter=verbose` from `apps/web` - status 0, 2 files/14 tests passed
- `npm run test -- --run --reporter=verbose` from `apps/web` - status 0, 15 files/70 tests passed
- `npm run typecheck` from `apps/web` - status 0
- Pure LOC scan over requested files - status 0; `apps/web/src/styles.css:636`, all requested TS/TSX files <= 250 pure LOC
- Strict TS escape scan with `rg` over requested files - status 1 because no matches were found
- `git diff --stat -- ...requested files...` - status 0
- `tail -n 25 .omo/evidence/task-6-catsnsoup-inspired-progression.txt` - status 0

## Adversarial Checks

- stale_state: Found. Plan checkbox for Todo 6 remains unchecked at `.omo/plans/catsnsoup-inspired-progression.md:127` despite implementation/evidence claiming completion.
- dirty_worktree: Found. `git status --short` shows broad modified/untracked state across `.omo`, docs, and `apps/web`. Review was scoped to requested files and current working tree.
- flaky_tests: Not observed. Focused tests, Todo 4/5 regressions, full suite, and typecheck passed on this review run.
- misleading_success_output: Found. Task 6 evidence claims LOC/escape scan passed but does not account for the touched `styles.css` file over 250 pure LOC.
- malformed_input: Not directly applicable to Todo 6 production changes; save parsing/normalization was not part of this todo. Full suite includes localSave malformed/corrupt/schema-invalid tests and they passed.

## Blockers

1. Resolve the touched-file size violation for `apps/web/src/styles.css` (636 pure LOC) or otherwise change the explicit quality gate. As written, Todo 6 cannot pass the "no touched non-data/catalog file >250 pure LOC" requirement.
2. Rerun the root pure LOC scan over all requested touched files and update the task evidence so it does not claim a passing LOC gate while omitting `styles.css`.

