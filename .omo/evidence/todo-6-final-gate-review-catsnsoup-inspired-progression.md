# Todo 6 Final Gate Review - Catsnsoup Inspired Progression

recommendation: APPROVE
AdversarialVerify: confirmed

## originalIntent

Todo 6 asks to integrate cat and equipment progression into the expedition economy. The expected user-visible outcome is that trained cats and upgraded equipment affect expedition eligibility, duration, discovery chance, shell rewards, research rewards, and the Expedition panel preview for the selected loadout.

## desiredOutcome

- Effective cat/equipment levels alter requirement checks, duration, discovery chance, shell reward, and research reward.
- Expedition UI preview values match the system calculation for at least two loadouts.
- Only one active expedition can exist at a time.
- Todo 4 affection-cap behavior remains intact.
- Todo 5 matching-stat equipment scaling remains intact.
- Style remediation is complete: no Todo 6 diff remains in `apps/web/src/styles.css`; scoped CSS is under 250 pure LOC; selectors match rendered UI.
- Dead-code remediation is complete for the prior `EconomySystem.ts` unused `getCat` import/assignment.

## userOutcomeReview

Confirmed. The implementation now satisfies the Todo 6 user outcome from current source, tests, and evidence. The plan checkbox remains `- [ ]` at `.omo/plans/catsnsoup-inspired-progression.md:127`, but the review request explicitly says the orchestrator flips it only after this gate returns confirmed, so that stale_state is recorded as expected process state and not treated as a blocker.

## blockers

None.

## checkedArtifactPaths

- `.omo/plans/catsnsoup-inspired-progression.md`
- `.omo/evidence/task-6-catsnsoup-inspired-progression.txt`
- `.omo/evidence/todo-6-code-review-catsnsoup-inspired-progression.md`
- `.omo/evidence/task-6-style-loc-remediation-catsnsoup-inspired-progression.txt`
- `.omo/evidence/todo-6-code-review-after-style-remediation-catsnsoup-inspired-progression.md`
- `.omo/evidence/todo-6-gate-review-catsnsoup-inspired-progression.md`
- `.omo/evidence/task-6-dead-code-remediation-catsnsoup-inspired-progression.txt`
- `.omo/evidence/todo-6-code-review-after-dead-code-remediation-catsnsoup-inspired-progression.md`
- `apps/web/src/game/systems/ExpeditionPlanning.ts`
- `apps/web/src/game/systems/DiscoverySystem.ts`
- `apps/web/src/game/systems/ExpeditionSystem.ts`
- `apps/web/src/game/systems/ExpeditionSystem.test.ts`
- `apps/web/src/game/systems/EconomySystem.ts`
- `apps/web/src/game/systems/EconomySystem.test.ts`
- `apps/web/src/game/systems/CatProgressSystem.ts`
- `apps/web/src/game/systems/EquipmentUpgradeSystem.ts`
- `apps/web/src/game/ui/ExpeditionPanel.ts`
- `apps/web/src/game/ui/ExpeditionPanel.test.ts`
- `apps/web/src/game/ui/expedition-preview.css`
- `apps/web/src/main.ts`
- `apps/web/src/styles.css`
- Additional residual-risk context only: `apps/web/src/game/data/progressionEconomy.ts`, `apps/web/src/game/ui/AquariumPanel.ts`

## acceptanceCriteriaReview

- Effective levels alter requirement checks: PASS. `checkExpeditionRequirements` calls `calculateEffectiveExpeditionStats`; that helper uses `state.catProgress`, cat progress helpers, `state.equipmentLevels`, and effective equipment depth/oxygen helpers in `ExpeditionPlanning.ts:34-70`.
- Effective levels alter duration: PASS. `calculateExpeditionDurationSeconds` uses effective equipment duration bonuses in `ExpeditionPlanning.ts:73-85`, and `ExpeditionSystem.ts:82-92` stores that duration when starting an expedition.
- Effective levels alter discovery chance: PASS. `DiscoverySystem.ts:41-42` delegates to `calculateExpeditionDiscoveryChance`, which applies cat progress and equipment discovery bonuses in `ExpeditionPlanning.ts:87-105`.
- Effective levels alter shell and research rewards: PASS. `EconomySystem.ts:34-65` uses cat reward/research progress helpers and effective equipment reward/research helpers.
- UI preview matches system calculations for at least two loadouts: PASS. `ExpeditionPanel.ts:173-215` renders values from `calculateExpeditionPreview`; `ExpeditionPanel.test.ts:18-83` checks default and progressed loadouts against that system calculation.
- One active expedition remains enforced: PASS. `ExpeditionSystem.ts:60-63` blocks when `activeExpedition !== null`; `ExpeditionSystem.test.ts:220-245` verifies the guard after a progression-unlocked route.
- Todo 4 affection cap remains intact: PASS. `ExpeditionSystem.test.ts:69-108` verifies production completion caps affection at 100.
- Todo 5 matching-stat equipment scaling remains intact: PASS. `EquipmentUpgradeSystem.test.ts:99-131` verifies upgraded camera does not grant depth/oxygen, oxygen tank does not grant depth, and suit preserves base oxygen without level scaling.
- Style remediation: PASS. `git diff --exit-code -- apps/web/src/styles.css` returned status 0 with no output; `.expedition-preview*` selectors are in `apps/web/src/game/ui/expedition-preview.css:1-36` and match `ExpeditionPanel.ts:183-214`; scoped CSS is 30 pure LOC.
- Dead-code remediation: PASS. `rg -n "getCat\\(|const cat = getCat|import \\{ getCat" apps/web/src/game/systems/EconomySystem.ts` returned status 1 with no matches; `npx tsc --noEmit --noUnusedLocals --pretty false` no longer reports `EconomySystem.ts`.

## skillPerspectiveAndSlopReview

Consulted `omo:programming` and `omo:remove-ai-slops` directly before approval. Direct slop pass over Todo 6 source/tests found no deletion-only tests, tautological removal tests, implementation-only deletion assertions, prompt-style brittle tests, new `any`/`@ts-ignore`/non-null escape hatches, needless production parsing/normalization, or Todo 6 touched-file LOC breach.

The code-review report coverage exists in `.omo/evidence/todo-6-code-review-after-dead-code-remediation-catsnsoup-inspired-progression.md:35-44` and explicitly checks the same skill perspective. Its only blocker was the plan checkbox; that blocker is superseded by this final gate request's process rule.

Residual no-unused findings remain outside the Todo 6 owned remediation scope:
- `src/game/data/progressionEconomy.ts(4,55): 'LocalEventDefinition' is declared but its value is never read.`
- `src/game/ui/AquariumPanel.ts(20,54): 'MilestoneCard' is declared but its value is never read.`

Per the gate instructions, these are residual risk, not Todo 6 blockers, because `EconomySystem.ts` is clean and the residual files are outside the Todo 6 dead-code target.

## commandsRun

From repo root unless noted:

- `cat /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/SKILL.md` - status 0.
- `cat /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/remove-ai-slops/SKILL.md` - status 0.
- `cat /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/references/typescript/README.md` - status 0.
- `git status --short` - status 0; dirty worktree found.
- `rg -n "Integrate cat and equipment progression|Todo 6|6\\." .omo/plans/catsnsoup-inspired-progression.md .omo/evidence -g '*.md' -g '*.txt'` - status 0.
- `wc -l` over the seven requested Todo 6 evidence artifacts - status 0.
- `git diff --name-only` - status 0.
- `git diff -- apps/web/src/styles.css` - status 0 with no output.
- `nl -ba` reads of all requested Todo 6 evidence/code-review artifacts - status 0.
- `nl -ba .omo/plans/catsnsoup-inspired-progression.md | sed -n '120,132p'` - status 0; Todo 6 remains unchecked as expected by the process rule.
- `npm run test -- --run src/game/systems/ExpeditionSystem.test.ts src/game/systems/EconomySystem.test.ts src/game/ui/ExpeditionPanel.test.ts --reporter=verbose` from `apps/web` - status 0; 3 files, 12 tests passed.
- `npm run test -- --run src/game/systems/CatProgressSystem.test.ts src/game/systems/EquipmentUpgradeSystem.test.ts --reporter=verbose` from `apps/web` - status 0; 2 files, 14 tests passed.
- `npm run test -- --run --reporter=verbose` from `apps/web` - status 0; 15 files, 70 tests passed.
- `npm run typecheck` from `apps/web` - status 0.
- `npx tsc --noEmit --noUnusedLocals --pretty false` from `apps/web` - status 2; reports only `progressionEconomy.ts:4` and `AquariumPanel.ts:20`, not `EconomySystem.ts`.
- Pure LOC scan including `.ts`, `.tsx`, and `.css` over requested files - status 0. Results: `ExpeditionPlanning.ts:135`, `DiscoverySystem.ts:52`, `ExpeditionSystem.ts:208`, `ExpeditionSystem.test.ts:240`, `EconomySystem.ts:82`, `EconomySystem.test.ts:70`, `CatProgressSystem.ts:119`, `EquipmentUpgradeSystem.ts:33`, `ExpeditionPanel.ts:241`, `ExpeditionPanel.test.ts:78`, `expedition-preview.css:30`, `main.ts:27`, `styles.css:606`.
- `git diff --exit-code -- apps/web/src/styles.css` - status 0.
- `rg -n "getCat\\(|const cat = getCat|import \\{ getCat" apps/web/src/game/systems/EconomySystem.ts` - status 1; no matches.
- Strict TS escape scan over touched TS files with `rg -n "\\bas any\\b|:\\s*any\\b|@ts-ignore|@ts-expect-error|!\\.|\\w!\\b" ...` - status 1; no matches.
- `rg -n "expedition-preview|expeditionPreview|expedition preview|expedition-preview" apps/web/src/game/ui/expedition-preview.css apps/web/src/game/ui/ExpeditionPanel.ts apps/web/src/main.ts apps/web/src/styles.css` - status 0; selectors matched CSS/import/UI and did not appear in `styles.css`.
- `nl -ba` source/test inspections for all checked source files listed above - status 0.
- `git diff --stat -- apps/web/src/game/systems/ExpeditionPlanning.ts apps/web/src/game/systems/DiscoverySystem.ts apps/web/src/game/systems/ExpeditionSystem.ts apps/web/src/game/systems/EconomySystem.ts apps/web/src/game/systems/EconomySystem.test.ts apps/web/src/game/ui/ExpeditionPanel.ts apps/web/src/main.ts apps/web/src/styles.css` - status 0.

## adversarialProbes

- stale_state: FOUND but expected and non-blocking. `.omo/plans/catsnsoup-inspired-progression.md:127` remains `- [ ] 6. Integrate cat and equipment progression into expedition economy`; the review request says this checkbox must remain unchecked until after this confirmed gate.
- dirty_worktree: FOUND. `git status --short` shows broad modified/untracked files across `.omo`, docs, and `apps/web`. Review was scoped to requested Todo 6 artifacts/files plus explicit residual no-unused files; no source files were edited by this gate.
- flaky_tests: NOT OBSERVED. Focused Todo 6 tests, Todo 4/5 regression tests, full Vitest suite, and project typecheck all passed in this run.
- misleading_success_output: MITIGATED. Earlier evidence omitted CSS and later approved while noting dead code; current source/evidence/test inspection confirms style remediation and `EconomySystem.ts` dead-code remediation are now complete.
- malformed_input: NOT DIRECTLY APPLICABLE to Todo 6 production changes. The full suite includes corrupt JSON, schema-invalid save, clamp, dedupe, and invalid placement parse tests, and it passed.
- command_only_false_positive: NOT FOUND. Approval is based on direct source inspection, direct test inspection, current command output, CSS selector/LOC scans, and evidence artifact review.

## exactEvidenceGaps

- Notepad path was not provided in the request, so no notepad artifact was checked.
- Browser visual QA was not rerun for the CSS relocation. This is not a blocker for Todo 6 because the CSS rules were inspected directly, selectors match current UI class names, `ExpeditionPanel.test.ts` renders the panel under happy-dom, and the requested verify commands did not include browser visual QA.
- Broader no-unused findings in `progressionEconomy.ts` and `AquariumPanel.ts` remain residual risk outside Todo 6 ownership.

## finalVerdict

AdversarialVerify: confirmed.
