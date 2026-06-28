# Todo 6 Gate Review - Catsnsoup Inspired Progression

recommendation: REJECT
AdversarialVerify: needs-fix

## originalIntent

Todo 6 was intended to integrate cat and equipment progression into the expedition economy. The user-visible outcome should be that effective cat/equipment levels alter expedition requirement checks, duration, discovery chance, shell rewards, and research rewards, while the Expedition panel previews those exact values for the selected loadout.

## desiredOutcome

- Effective cat/equipment progression is used by requirements, duration, discovery chance, shell reward, and research reward calculations.
- Expedition UI preview displays effective depth, oxygen, discovery chance, duration, shell reward, and research reward, matching system calculations for at least two loadouts.
- One active expedition remains enforced.
- Todo 4 regression remains intact: expedition completion affection gain is capped at 100.
- Todo 5 regression remains intact: equipment level scaling applies only to the matching stat.
- Style remediation is complete: no Todo 6 diff remains in `apps/web/src/styles.css`, scoped CSS is under 250 pure LOC, and selectors match rendered UI classes.
- No command-only false positive: current source, tests, evidence, LOC, and TS escape scans support the claim.

## userOutcomeReview

The functional Todo 6 behavior is mostly present and independently verified by current tests and source inspection. However, Todo 6 cannot be confirmed because the current Todo 6 production scope still contains unresolved dead-code slop in `apps/web/src/game/systems/EconomySystem.ts`, and the plan checkbox remains stale (`- [ ]`). The post-remediation code review report explicitly notes the dead code but still recommends approval; under the required `remove-ai-slops` / `programming` gate criteria, unresolved production dead code is a blocker, not an approvable low issue.

## blockers

1. `apps/web/src/game/systems/EconomySystem.ts:4` and `apps/web/src/game/systems/EconomySystem.ts:36` contain unresolved dead code:
   - `import { getCat } from "../data/cats"`
   - `const cat = getCat(input.catKey)`
   - The `cat` value is never used after reward logic was moved to progression helpers.
   - Direct evidence: `rg -n "getCat\\(|const cat = getCat|import \\{ getCat" ...` found the unused import/assignment, and `./node_modules/.bin/tsc --noEmit --noUnusedLocals true --noUnusedParameters true` exited 2 with `src/game/systems/EconomySystem.ts(36,11): error TS6133: 'cat' is declared but its value is never read.`

2. `.omo/plans/catsnsoup-inspired-progression.md:127` still has `- [ ] 6. Integrate cat and equipment progression into expedition economy`, so the plan state is stale relative to the claimed completion.

3. The approval evidence is not fully reliable: `.omo/evidence/todo-6-code-review-after-style-remediation-catsnsoup-inspired-progression.md` has a Skill-Perspective Check and identifies the `EconomySystem.ts` dead code, but it still recommends `APPROVE`. That does not satisfy the required overfit/slop gate because unresolved dead code remains in production.

## checkedArtifactPaths

- `.omo/plans/catsnsoup-inspired-progression.md`
- `.omo/evidence/task-6-catsnsoup-inspired-progression.txt`
- `.omo/evidence/todo-6-code-review-catsnsoup-inspired-progression.md`
- `.omo/evidence/task-6-style-loc-remediation-catsnsoup-inspired-progression.txt`
- `.omo/evidence/todo-6-code-review-after-style-remediation-catsnsoup-inspired-progression.md`
- `apps/web/src/game/systems/ExpeditionPlanning.ts`
- `apps/web/src/game/systems/DiscoverySystem.ts`
- `apps/web/src/game/systems/ExpeditionSystem.ts`
- `apps/web/src/game/systems/ExpeditionSystem.test.ts`
- `apps/web/src/game/systems/EconomySystem.ts`
- `apps/web/src/game/systems/EconomySystem.test.ts`
- `apps/web/src/game/systems/CatProgressSystem.ts`
- `apps/web/src/game/systems/CatProgressSystem.test.ts`
- `apps/web/src/game/systems/EquipmentUpgradeSystem.ts`
- `apps/web/src/game/systems/EquipmentUpgradeSystem.test.ts`
- `apps/web/src/game/ui/ExpeditionPanel.ts`
- `apps/web/src/game/ui/ExpeditionPanel.test.ts`
- `apps/web/src/game/ui/expedition-preview.css`
- `apps/web/src/main.ts`
- `apps/web/src/styles.css`
- `apps/web/src/game/data/progressionEconomy.ts`

## acceptanceCriteriaReview

- Effective levels alter requirement checks: PASS. `checkExpeditionRequirements` delegates to `calculateEffectiveExpeditionStats`, which uses `catProgress` and effective equipment depth/oxygen helpers.
- Effective levels alter duration: PASS. `startExpedition` uses `calculateExpeditionDurationSeconds` with `state.equipmentLevels`; the exact-number preview test asserts `durationSeconds: 9` for a progressed loadout.
- Effective levels alter discovery chance: PASS. `DiscoverySystem.calculateDiscoveryChance` delegates to `calculateExpeditionDiscoveryChance`; the exact-number preview test asserts `discoveryChance: 0.95`.
- Effective levels alter shell and research rewards: PASS. `EconomySystem.calculateExpeditionReward` uses progression helpers for cat reward/research and equipment reward/research bonuses; current tests assert baseline and progressed rewards.
- UI preview matches system calculations for at least two loadouts: PASS. `ExpeditionPanel.test.ts` clicks a second loadout and asserts rendered depth/oxygen, discovery, duration, shell, and research text against `calculateExpeditionPreview`.
- One active expedition enforced: PASS. `ExpeditionSystem.ts:60-63` checks `activeExpedition !== null`, and `ExpeditionSystem.test.ts` covers the guard after a progression-unlocked route.
- Todo 4 affection cap regression: PASS. `ExpeditionSystem.test.ts` covers completion with affection 99 becoming 100, and the focused Todo 4/5 command passed.
- Todo 5 matching-stat equipment scaling: PASS. `EquipmentUpgradeSystem.test.ts` covers camera no depth/oxygen scaling, oxygen tank no depth scaling, and suit no oxygen scaling.
- Style remediation: PASS. `git diff --quiet -- apps/web/src/styles.css` reported clean, `.expedition-preview*` selectors exist only in `expedition-preview.css` and `ExpeditionPanel.ts`, and the scoped CSS is 30 pure LOC.
- Slop/maintainability gate: FAIL. Current production code contains unused `getCat` dead code in `EconomySystem.ts`.

## adversarialProbes

- stale_state: FOUND. Todo 6 remains unchecked at `.omo/plans/catsnsoup-inspired-progression.md:127`.
- dirty_worktree: FOUND. `git status --short` showed broad modified/untracked state across `.omo`, docs, and `apps/web`. Review was scoped to requested Todo 6 files and current artifacts; no source files were edited by this gate review.
- flaky_tests: NOT OBSERVED. Focused Todo 6 tests, Todo 4/5 regression tests, full Vitest suite, and typecheck all passed on first gate-review run.
- misleading_success_output: FOUND. The original task evidence had a misleading CSS LOC pass before remediation. The post-remediation report fixed the CSS issue but still recommended approval while listing unresolved dead code; that approval is unsupported by the required slop criteria.
- malformed_input: NOT DIRECTLY APPLICABLE to Todo 6 production changes; save parsing/normalization was not changed by Todo 6. The full suite includes malformed/corrupt/schema-invalid local save tests and they passed.

## commandsRun

- `sed -n '1,240p' .../programming/SKILL.md` - status 0.
- `sed -n '241,520p' .../programming/SKILL.md` - status 0.
- `sed -n '1,260p' .../programming/references/typescript/README.md` - status 0.
- `sed -n '1,260p' .../remove-ai-slops/SKILL.md` - status 0.
- `sed -n '261,520p' .../remove-ai-slops/SKILL.md` - status 0.
- `sed -n '1,260p' .../frontend/SKILL.md` - status 0.
- `sed -n '1,260p' .omo/plans/catsnsoup-inspired-progression.md` - status 0.
- `ls -la .omo/evidence` - status 0.
- `git status --short` - status 0; dirty worktree found.
- `git diff --stat` - status 0.
- `sed`/`tail` reads of the four requested Todo 6 evidence/review artifacts - status 0.
- `nl -ba` source/test inspections for the requested Todo 6 files - status 0.
- `npm run test -- --run src/game/systems/ExpeditionSystem.test.ts src/game/systems/EconomySystem.test.ts src/game/ui/ExpeditionPanel.test.ts --reporter=verbose` from `apps/web` - status 0; 3 files, 12 tests passed.
- `npm run test -- --run src/game/systems/CatProgressSystem.test.ts src/game/systems/EquipmentUpgradeSystem.test.ts --reporter=verbose` from `apps/web` - status 0; 2 files, 14 tests passed.
- `npm run test -- --run --reporter=verbose` from `apps/web` - status 0; 15 files, 70 tests passed.
- `npm run typecheck` from `apps/web` - status 0.
- LOC scan over requested `.ts`, `.tsx`, and `.css` files - status 0. Results included `ExpeditionPanel.ts: 241`, `ExpeditionSystem.test.ts: 240`, `expedition-preview.css: 30`, and `styles.css: 634`.
- `git diff --quiet -- apps/web/src/styles.css` inside the LOC scan - status 0; `STYLES_CSS_DIFF_STATUS: CLEAN`.
- strict TS escape scan with `rg -n "\\bas any\\b|:\\s*any\\b|@ts-ignore|@ts-expect-error|!\\.|\\w!\\b" ...` - status 1 because no matches were found.
- `rg -n "getCat\\(|const cat = getCat|import \\{ getCat" ...` - status 0; found the unused `EconomySystem.ts` import and variable.
- `./node_modules/.bin/tsc --noEmit --noUnusedLocals true --noUnusedParameters true` from `apps/web` - status 2; found `EconomySystem.ts(36,11)` unused `cat` plus unrelated unused declarations in the broader dirty worktree.
- `rg -n "expedition-preview" apps/web/src` - status 0; selectors matched CSS and `ExpeditionPanel.ts` usage.
- `rg -n "^- \\[[ x]\\] 6\\. Integrate" .omo/plans/catsnsoup-inspired-progression.md` - status 0; line 127 remains unchecked.

## exactEvidenceGaps

- The current code review report coverage is present but unsupported: it includes a `Skill-Perspective Check`, names `remove-ai-slops` and `programming`, and identifies dead code, but does not enforce the required rejection condition for unresolved production slop.
- No artifact shows the dead-code cleanup applied after `.omo/evidence/todo-6-code-review-after-style-remediation-catsnsoup-inspired-progression.md`.
- The plan checkbox has not been reconciled, leaving stale state in the authoritative work plan.

## finalVerdict

Todo 6 is functionally close but not fully done. Fix the unused `getCat` import/assignment in `EconomySystem.ts`, rerun the focused/full verification, and reconcile the Todo 6 plan checkbox before this can be confirmed.
