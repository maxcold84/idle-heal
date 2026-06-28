# Todo 6 Code Review After Dead-Code Remediation - Catsnsoup Inspired Progression

Final verdict: FAIL
codeQualityStatus: BLOCK
recommendation: REQUEST_CHANGES
reportPath: `.omo/evidence/todo-6-code-review-after-dead-code-remediation-catsnsoup-inspired-progression.md`
blockers:
- `.omo/plans/catsnsoup-inspired-progression.md:127` still has `- [ ] 6. Integrate cat and equipment progression into expedition economy`. The dead-code blocker is fixed and Todo 6 behavior is passing, but the authoritative plan state is still stale; under this review request's PASS condition that Todo 6 remains complete, this must be reconciled before approval.

## Scope

Goal reviewed: Todo 6 after dead-code remediation for `.omo/plans/catsnsoup-inspired-progression.md`.

Evidence inspected:
- `.omo/evidence/todo-6-gate-review-catsnsoup-inspired-progression.md:20-34`, `:60-79`
- `.omo/evidence/task-6-dead-code-remediation-catsnsoup-inspired-progression.txt:1-12`, `:45-72`, `:80-84`
- `.omo/evidence/task-6-catsnsoup-inspired-progression.txt`
- `.omo/evidence/todo-6-code-review-after-style-remediation-catsnsoup-inspired-progression.md:34-64`, `:74-88`
- `.omo/plans/catsnsoup-inspired-progression.md:127-132`

Files and lines inspected:
- `apps/web/src/game/systems/EconomySystem.ts:1-89`
- `apps/web/src/game/systems/EconomySystem.test.ts:1-84`
- `apps/web/src/game/systems/ExpeditionSystem.test.ts:1-281`
- `apps/web/src/game/ui/ExpeditionPanel.test.ts:1-92`
- `apps/web/src/game/systems/ExpeditionPlanning.ts:34-145`
- `apps/web/src/game/systems/DiscoverySystem.ts:41-42`
- `apps/web/src/game/systems/ExpeditionSystem.ts:55-96`, `:143-167`
- `apps/web/src/game/ui/ExpeditionPanel.ts:173-215`, `:224-255`
- `apps/web/src/game/data/progressionEconomy.ts:1-10`, `:90-179`, `:210-230`
- `apps/web/src/game/ui/AquariumPanel.ts:1-21`, `:151-170`

Notepad path: not provided.

## Skill-Perspective Check

Ran/consulted:
- `omo:remove-ai-slops`: loaded `SKILL.md` completely and applied the dead-code, useless-test, and slop review pass to production code and tests.
- `omo:programming`: loaded `SKILL.md` completely and loaded `references/typescript/README.md` before judging TypeScript maintainability and test relevance.

Skill perspective result:
- `EconomySystem.ts` no longer violates the dead-code finding from the prior gate review.
- No deletion-only tests, tautological tests that merely verify a removal, prompt-style brittle tests, new `any`/`@ts-ignore`/non-null escape hatches, needless production parsing, or touched Todo 6 LOC breach found.
- Residual no-unused findings in `progressionEconomy.ts` and `AquariumPanel.ts` are real dead-code cleanup items, but they are outside the Todo 6 dead-code remediation ownership and were already present in the remediation artifact's pre/post no-unused output.

## Findings By Severity

### CRITICAL

None.

### HIGH

1. `.omo/plans/catsnsoup-inspired-progression.md:127` - Todo 6 remains unchecked (`- [ ]`) even after dead-code remediation and passing Todo 6 verification. The prior gate review already flagged this stale state at `.omo/evidence/todo-6-gate-review-catsnsoup-inspired-progression.md:32` and `:75`. Because the review request only allows PASS when Todo 6 remains complete, the plan state must be reconciled before approval.

### MEDIUM

None.

### LOW

1. `apps/web/src/game/data/progressionEconomy.ts:4` - `LocalEventDefinition` is imported but unused. `npx tsc --noEmit --noUnusedLocals --pretty false` reports this, but the finding is not a Todo 6 dead-code-remediation blocker: it is outside `EconomySystem.ts`, was already present in the remediation evidence before and after the edit, and appears tied to broader local-event/progression work.

2. `apps/web/src/game/ui/AquariumPanel.ts:20` - `MilestoneCard` is imported but unused. This is real dead code and should be cleaned up by the owner of the aquarium/milestone UI work, but it is not a Todo 6 blocker for this remediation because it is outside the Todo 6 economy/expedition path and was already reported as residual risk in the remediation evidence.

3. `apps/web/src/game/ui/ExpeditionPanel.ts` and `apps/web/src/game/systems/ExpeditionSystem.test.ts` remain in the LOC warning band at 241 and 240 pure LOC respectively. They are under the 250-line ceiling, so this is not a breach, but further additions should split responsibilities first.

## Requirement Checks

1. Prior dead-code blocker: PASS.
- `apps/web/src/game/systems/EconomySystem.ts:1-13` imports only type `CatKey` from cats; `import { getCat } from "../data/cats"` is gone.
- `apps/web/src/game/systems/EconomySystem.ts:34-65` no longer assigns `const cat = getCat(input.catKey)`.
- `rg -n "getCat\\(|const cat = getCat|import \\{ getCat" apps/web/src/game/systems/EconomySystem.ts` exited 1 with no matches.
- `npx tsc --noEmit --noUnusedLocals --pretty false` no longer reports `EconomySystem.ts`.

2. Todo 6 functionality: PASS.
- Effective requirements use `calculateEffectiveExpeditionStats` in `ExpeditionPlanning.ts:34-70`.
- Duration uses equipment levels in `ExpeditionPlanning.ts:73-85` and `ExpeditionSystem.ts:82-92`.
- Discovery chance delegates through `DiscoverySystem.ts:41-42` into `ExpeditionPlanning.ts:87-105`.
- Shell/research rewards use progression helpers in `EconomySystem.ts:34-65`.
- Preview values are computed in `ExpeditionPlanning.ts:108-136` and rendered in `ExpeditionPanel.ts:173-209`.
- One active expedition remains enforced at `ExpeditionSystem.ts:60-63`.

3. Tests and regression relevance: PASS.
- `EconomySystem.test.ts:25-63` asserts baseline vs progressed cat/equipment rewards with exact values and monotonic improvement.
- `ExpeditionSystem.test.ts:174-218` proves a low-depth loadout stays blocked until the tested progression path is applied.
- `ExpeditionSystem.test.ts:220-245` covers the one-active-expedition guard.
- `ExpeditionSystem.test.ts:248-279` asserts progression-aware preview duration, discovery, and rewards.
- `ExpeditionPanel.test.ts:18-83` renders two loadouts and compares UI text to `calculateExpeditionPreview`.
- Todo 4 affection cap regression is covered at `ExpeditionSystem.test.ts:69-108`.
- Todo 5 matching-stat equipment scaling passed via the focused `EquipmentUpgradeSystem.test.ts` run.

4. No new TS escape or LOC breach in touched Todo 6 files: PASS.
- Strict TS escape scan over Todo 6 source/test files exited 1 with no matches.
- Pure LOC: `EconomySystem.ts` 82, `EconomySystem.test.ts` 70, `ExpeditionSystem.test.ts` 240, `ExpeditionPanel.test.ts` 78, `ExpeditionPlanning.ts` 135, `DiscoverySystem.ts` 52, `ExpeditionSystem.ts` 208, `ExpeditionPanel.ts` 241.

## Commands Run

- `sed -n '1,220p' .../remove-ai-slops/SKILL.md` - status 0.
- `sed -n '221,520p' .../remove-ai-slops/SKILL.md` - status 0.
- `sed -n '1,260p' .../programming/SKILL.md` - status 0.
- `sed -n '261,520p' .../programming/SKILL.md` - status 0.
- `sed -n '1,260p' .../programming/references/typescript/README.md` - status 0.
- `git status --short` - status 0; broad dirty worktree observed.
- `git diff --stat` - status 0.
- `sed -n '1,260p' .omo/evidence/todo-6-gate-review-catsnsoup-inspired-progression.md` - status 0.
- `sed -n '1,260p' .omo/evidence/task-6-dead-code-remediation-catsnsoup-inspired-progression.txt` - status 0.
- `sed -n '1,260p' .omo/evidence/task-6-catsnsoup-inspired-progression.txt` - status 0.
- `sed -n '1,320p' .omo/evidence/todo-6-code-review-after-style-remediation-catsnsoup-inspired-progression.md` - status 0.
- `nl -ba .omo/plans/catsnsoup-inspired-progression.md | sed -n '110,140p'` - status 0.
- `nl -ba` source/test inspections for the files listed above - status 0.
- `git diff -- apps/web/src/game/systems/EconomySystem.ts ...` - status 0.
- `git status --short -- .omo/plans/catsnsoup-inspired-progression.md apps/web/src/game/systems/EconomySystem.ts apps/web/src/game/systems/EconomySystem.test.ts apps/web/src/game/systems/ExpeditionSystem.test.ts apps/web/src/game/ui/ExpeditionPanel.test.ts apps/web/src/game/data/progressionEconomy.ts apps/web/src/game/ui/AquariumPanel.ts .omo/evidence/task-6-dead-code-remediation-catsnsoup-inspired-progression.txt` - status 0.
- `rg -n "getCat\\(|const cat = getCat|import \\{ getCat" apps/web/src/game/systems/EconomySystem.ts` - status 1; no matches.
- `rg -n "\\bas any\\b|:\\s*any\\b|@ts-ignore|@ts-expect-error|!\\.|\\w!\\b" apps/web/src/game/systems/EconomySystem.ts` - status 1; no matches.
- `rg -n "\\bas any\\b|:\\s*any\\b|@ts-ignore|@ts-expect-error|!\\.|\\w!\\b" <Todo 6 source/test files>` - status 1; no matches.
- Pure LOC scan over Todo 6 source/test files - status 0; values listed above.
- `npm run test -- --run src/game/systems/EconomySystem.test.ts src/game/systems/ExpeditionSystem.test.ts src/game/ui/ExpeditionPanel.test.ts --reporter=verbose` from `apps/web` - status 0; 3 files, 12 tests passed.
- `npm run test -- --run src/game/systems/CatProgressSystem.test.ts src/game/systems/EquipmentUpgradeSystem.test.ts --reporter=verbose` from `apps/web` - status 0; 2 files, 14 tests passed.
- `npm run test -- --run --reporter=verbose` from `apps/web` - status 0; 15 files, 70 tests passed.
- `npm run typecheck` from `apps/web` - status 0.
- `npx tsc --noEmit --noUnusedLocals --pretty false` from `apps/web` - status 2; reports only `progressionEconomy.ts:4` and `AquariumPanel.ts:20`, not `EconomySystem.ts`.

## Adversarial Checks

- stale_state: FOUND and blocking. `.omo/plans/catsnsoup-inspired-progression.md:127` still marks Todo 6 as unchecked.
- dirty_worktree: FOUND. `git status --short` shows broad modified/untracked files across `.omo`, docs, and `apps/web`; review was scoped to the requested Todo 6 files and explicitly inspected the no-unused residual files.
- flaky_tests: NOT OBSERVED. Focused Todo 6 tests, Todo 4/5 regressions, full Vitest suite, and typecheck all passed in this run.
- misleading_success_output: PARTIALLY MITIGATED. The dead-code remediation artifact includes command invocations, outputs, and residual-risk lines, and my independent commands agree that `EconomySystem.ts` is fixed. The older style-remediation review remains misleading because it approved while naming dead code, but that specific dead code is now gone.
- malformed_input: NOT DIRECTLY APPLICABLE to Todo 6 dead-code remediation. The full suite includes corrupt/schema-invalid/normalization save tests and passed.

## Final Assessment

The `EconomySystem.ts` dead-code blocker is fixed, Todo 6 behavior still passes, and `noUnusedLocals` no longer reports `EconomySystem.ts`. The remaining no-unused failures are real cleanup debt but not Todo 6 blockers for this remediation.

Final verdict remains FAIL because the authoritative plan still records Todo 6 as incomplete at `.omo/plans/catsnsoup-inspired-progression.md:127`, and the request requires PASS only if Todo 6 remains complete.
