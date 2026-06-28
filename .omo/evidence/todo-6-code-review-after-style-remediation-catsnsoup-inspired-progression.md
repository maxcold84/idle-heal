# Todo 6 Code Review After Style Remediation - Catsnsoup Inspired Progression

Final verdict: PASS
codeQualityStatus: WATCH
recommendation: APPROVE
reportPath: `.omo/evidence/todo-6-code-review-after-style-remediation-catsnsoup-inspired-progression.md`
blockers: None

## Scope

Goal reviewed: Todo 6, "Integrate cat and equipment progression into expedition economy", after style LOC remediation for `.omo/plans/catsnsoup-inspired-progression.md`.

Evidence inspected:
- `.omo/evidence/task-6-catsnsoup-inspired-progression.txt:325-339`, `:501`
- `.omo/evidence/todo-6-code-review-catsnsoup-inspired-progression.md:52-58`, `:130-133`
- `.omo/evidence/task-6-style-loc-remediation-catsnsoup-inspired-progression.txt:5-13`, `:44-67`, `:79-87`
- `.omo/plans/catsnsoup-inspired-progression.md:127-132`

Files and lines inspected:
- `apps/web/src/main.ts:1-3`
- `apps/web/src/game/ui/expedition-preview.css:1-36`
- `apps/web/src/styles.css` via `git diff --exit-code` and `rg`; no `.expedition-preview*` rules remain in this file.
- `apps/web/src/game/systems/ExpeditionPlanning.ts:34-41`, `:58-69`, `:73-84`, `:87-105`, `:108-136`
- `apps/web/src/game/systems/DiscoverySystem.ts:41-42`
- `apps/web/src/game/systems/EconomySystem.ts:35-65`, `:70-89`
- `apps/web/src/game/systems/ExpeditionSystem.ts:55-96`, `:143-167`
- `apps/web/src/game/ui/ExpeditionPanel.ts:173-215`, `:224-255`
- `apps/web/src/game/ui/ExpeditionPanel.test.ts:18-63`, `:66-82`
- `apps/web/src/game/systems/ExpeditionSystem.test.ts:174-279`
- `apps/web/src/game/systems/EconomySystem.test.ts:25-63`

Notepad path: not provided in the review request.

## Skill-Perspective Check

Ran/consulted:
- `omo:remove-ai-slops`: loaded `SKILL.md` completely and applied the slop review pass to production code and tests.
- `omo:programming`: loaded `SKILL.md` completely and loaded `references/typescript/README.md` before judging TypeScript tests and maintainability.

Skill perspective result:
- No deletion-only tests, tautological removal tests, prompt-style brittle tests, new TS escape hatches, needless production parsing, or new touched-file LOC breach found.
- One low-severity dead-code issue remains: `apps/web/src/game/systems/EconomySystem.ts:36` assigns `const cat = getCat(input.catKey)` but the value is no longer used.

## Findings By Severity

### CRITICAL

None.

### HIGH

None.

### MEDIUM

None.

### LOW

1. `apps/web/src/game/systems/EconomySystem.ts:4`, `:36` - `getCat` / `const cat` is now dead code after progression helpers replaced static cat fields. This is not a functional blocker, but it is remove-ai-slops cleanup debt.

2. `.omo/plans/catsnsoup-inspired-progression.md:127` - Todo 6 remains unchecked in the plan despite implementation and remediation evidence. This is stale plan state, not a code blocker.

3. `apps/web/src/game/ui/ExpeditionPanel.ts` - Current pure LOC is 241, under the 250 ceiling but in the warning band. Avoid further additions without splitting UI responsibilities.

## Requirement Checks

1. Prior style LOC blocker is fixed.
- `apps/web/src/styles.css` has no current diff: `git diff --exit-code -- apps/web/src/styles.css` exited 0.
- `rg` found `.expedition-preview*` selectors only in `apps/web/src/game/ui/expedition-preview.css` and matching class usage in `ExpeditionPanel.ts`.
- New scoped CSS is 30 pure LOC.
- The LOC/evidence scan now includes CSS and explicitly accounts for `styles.css` in `.omo/evidence/task-6-style-loc-remediation-catsnsoup-inspired-progression.txt:44-58`.

2. Todo 6 functional behavior remains correct.
- Requirement checks use effective cat/equipment stats through `checkExpeditionRequirements` and `calculateEffectiveExpeditionStats`.
- Duration, discovery chance, shell rewards, and research rewards delegate to progression-aware helpers.
- The UI rendered preview uses `calculateExpeditionPreview` and the test asserts two loadouts against the same calculation path.
- One active expedition guard remains covered by `ExpeditionSystem.test.ts:220-245`.

3. CSS import/path and selector match are correct.
- `main.ts:1-3` imports `./game/ui/expedition-preview.css` after the global stylesheet.
- CSS selectors in `expedition-preview.css:1-36` match `ExpeditionPanel.ts:183-214`.
- No conflicting `.expedition-preview*` selectors were found in `styles.css` or `sync-debug.css`.

4. No new TS escape or LOC breach found.
- Strict TS escape scan over touched TypeScript files returned `TS_ESCAPE_SCAN_STATUS=PASS_NO_MATCHES`.
- Pure LOC scan results: `main.ts` 27, `expedition-preview.css` 30, `ExpeditionPlanning.ts` 135, `DiscoverySystem.ts` 52, `ExpeditionSystem.ts` 208, `EconomySystem.ts` 84, `ExpeditionPanel.ts` 241, `ExpeditionPanel.test.ts` 78, `ExpeditionSystem.test.ts` 240, `EconomySystem.test.ts` 70.
- `styles.css` is 634 pure LOC but clean and no longer part of the Todo 6/remediation diff.

## Commands Run

From repo root unless noted:
- `sed -n '1,240p' .../remove-ai-slops/SKILL.md` - status 0
- `sed -n '241,520p' .../remove-ai-slops/SKILL.md` - status 0
- `sed -n '1,260p' .../programming/SKILL.md` - status 0
- `sed -n '261,520p' .../programming/SKILL.md` - status 0
- `sed -n '1,260p' .../programming/references/typescript/README.md` - status 0
- `git status --short` - status 0; broad dirty worktree observed.
- `git diff --stat` - status 0
- `git diff --name-only` - status 0
- `git diff -- apps/web/src/styles.css` - status 0 with no output.
- `sed -n '1,260p' .omo/evidence/task-6-catsnsoup-inspired-progression.txt` - status 0
- `sed -n '261,560p' .omo/evidence/task-6-catsnsoup-inspired-progression.txt` - status 0
- `sed -n '1,260p' .omo/evidence/todo-6-code-review-catsnsoup-inspired-progression.md` - status 0
- `nl -ba .omo/evidence/task-6-style-loc-remediation-catsnsoup-inspired-progression.txt` - status 0
- `nl -ba` over scoped source/test files listed above - status 0
- `git diff -- apps/web/src/main.ts ... apps/web/src/game/systems/EconomySystem.test.ts` - status 0
- `rg -n "expedition-preview|expeditionPreview|ExpeditionPreview" ...` - status 0
- `git status --short -- apps/web/src/styles.css apps/web/src/main.ts apps/web/src/game/ui/expedition-preview.css` - status 0
- `git diff --quiet -- apps/web/src/styles.css` - status 0
- `npm run test -- --run src/game/ui/ExpeditionPanel.test.ts --reporter=verbose` from `apps/web` - status 0, 1 file/1 test passed
- `npm run test -- --run src/game/systems/ExpeditionSystem.test.ts src/game/systems/EconomySystem.test.ts src/game/ui/ExpeditionPanel.test.ts --reporter=verbose` from `apps/web` - status 0, 3 files/12 tests passed
- `npm run test -- --run --reporter=verbose` from `apps/web` - status 0, 15 files/70 tests passed
- `npm run typecheck` from `apps/web` - status 0
- Initial LOC/status scan using zsh variable `status` - status 1 before scan due readonly variable name; corrected and rerun.
- LOC scan including `.ts`, `.tsx`, and `.css`, with explicit `styles.css` diff status - status 0
- Strict TS escape scan over touched TS files - status 0, no matches
- `rg -n "getCat\\(|getEquipment\\(|calculateDurationSeconds|checkRequirements|sumEquipment|..." ...` - status 0
- `rg -n "noUnusedLocals|strict|exactOptionalPropertyTypes|noUncheckedIndexedAccess" apps/web/tsconfig.json` - status 0

## Adversarial Checks

- stale_state: Low issue found. Todo 6 remains unchecked at `.omo/plans/catsnsoup-inspired-progression.md:127`, but code/evidence/tests support the reviewed behavior.
- dirty_worktree: Present. `git status --short` shows broad unrelated modified/untracked files. Review was scoped to requested files and current worktree. `styles.css` is clean.
- flaky_tests: Not observed. Focused UI, focused system/UI, full suite, and typecheck all passed in this review run.
- misleading_success_output: Prior Todo 6 evidence was misleading because it omitted CSS; remediation evidence now explicitly includes CSS and `styles.css`, and my independent scan confirms it.
- malformed_input: Not applicable to Todo 6 style remediation. Full suite includes local save corrupt/schema-invalid/clamp/dedupe tests and passed.

## Blockers

None.
