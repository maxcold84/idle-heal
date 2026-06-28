# Todo 8 Code Review: catsnsoup-inspired-progression

Final verdict: PASS

codeQualityStatus: WATCH
recommendation: APPROVE
reportPath: .omo/evidence/todo-8-code-review-catsnsoup-inspired-progression.md
blockers: none

## Scope

Goal reviewed: Todo 8, "Add collection milestones and decoration unlocks" from `.omo/plans/catsnsoup-inspired-progression.md`.

Success criteria checked:
- Milestones unlock from unique discovered creature counts 3, 6, 9, and 12.
- Duplicate discoveries do not count toward milestone readiness.
- Claiming shells, research, and decoration unlocks is one-shot.
- Claimed state persists through `claimedMilestoneKeys`; unknown and duplicate persisted keys are safe.
- Decoration unlocks integrate with owned decorations without invalid placement or duplicate ownership.
- `CreatureDexPanel` and `CreatureDiscoveryModal` surface progress, claim, and claimed states.
- No random, probability-table, seasonal, or paid mechanics introduced in Todo 8 scope.
- No TS escape hatches or >250 pure LOC non-data/catalog Todo 8 file.

Input note: no notepad path was provided. The diff was not supplied as an input artifact, so I inspected the current worktree via `git status`, `git diff`, and full file reads. Untracked new files were reviewed by reading their contents directly.

## Skill-Perspective Check

Ran required perspective check:
- Loaded `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/remove-ai-slops/SKILL.md`.
- Loaded `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/SKILL.md`.
- Loaded the TypeScript reference at `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/references/typescript/README.md`.

remove-ai-slops perspective: no blocking slop found in Todo 8 production code or tests. The tests are not deletion-only or tautological removal tests; they assert observable state, DOM text, disabled state, exact currency/research deltas, decoration ownership, save parsing, and duplicate-claim behavior. The static milestone table test mirrors business constants from the plan, but it is one contract test among behavior tests and is acceptable.

programming perspective: no `any`, `as any`, `as unknown`, non-null assertions, `@ts-ignore`, `@ts-expect-error`, empty catch blocks, or enums found in the Todo 8 inspected TS files. All inspected non-data/catalog Todo 8 source files are below the 250 pure LOC hard limit. `apps/web/src/lib/localSave.ts` is at 240 pure LOC, which is below the defect threshold but in the warning band for future edits.

## Findings

### CRITICAL

None.

### HIGH

None.

### MEDIUM

None.

### LOW

- `apps/web/src/lib/localSave.ts` is 240 pure LOC in the current worktree. This is below the >250 blocker threshold and not a Todo 8 defect, but future save-boundary changes should split it before adding much more logic.
- `apps/web/src/game/data/progressionEconomy.ts:249` has an exported `getMilestoneReward` helper that is unused in current product code. I treated this as residual watch-only because the file is an earlier untracked progression data file, not in the Todo 8 executor evidence touch set, and Todo 8 behavior is implemented through `CollectionMilestoneSystem`.

## Files And Lines Inspected

- `.omo/plans/catsnsoup-inspired-progression.md:143` confirms Todo 8 is currently unchecked, as expected before independent gate completion.
- `.omo/start-work/ledger.jsonl:73-76` records Todo 8 dispatch, doneclaim, premature checkbox reset, and code-review dispatch.
- `.omo/evidence/task-8-catsnsoup-inspired-progression.txt:192-210` shows the focused milestone/UI green run after earlier RED evidence.
- `.omo/evidence/task-8-catsnsoup-inspired-progression.txt:213-232` shows the DiscoverySystem/AquariumSystem regression run.
- `.omo/evidence/task-8-catsnsoup-inspired-progression.txt:235-323` shows full Vitest suite success.
- `.omo/evidence/task-8-catsnsoup-inspired-progression.txt:326-338` shows executor typecheck, LOC, TS escape, and node_modules claims.
- `apps/web/src/game/data/collectionMilestones.ts:16-37` defines milestones at 3, 6, 9, 12 with shells, research, and decoration unlock rewards.
- `apps/web/src/game/data/collectionMilestones.ts:41-50` provides typed lookup and key guard.
- `apps/web/src/game/systems/CollectionMilestoneSystem.ts:23-35` derives cards from unique discovery count and claimed state.
- `apps/web/src/game/systems/CollectionMilestoneSystem.ts:37-55` blocks duplicate and premature claims, then grants currency and owned decoration once.
- `apps/web/src/game/systems/CollectionMilestoneSystem.ts:58-70` uses `Set` for unique discoveries and dedupes decoration ownership.
- `apps/web/src/game/systems/CollectionMilestoneSystem.test.ts:29-46` verifies duplicate discoveries do not count.
- `apps/web/src/game/systems/CollectionMilestoneSystem.test.ts:48-69` verifies duplicate claim changes neither currency nor ownership after the first claim.
- `apps/web/src/game/systems/CollectionMilestoneSystem.test.ts:71-86` verifies existing decoration ownership is not duplicated.
- `apps/web/src/game/systems/CollectionMilestoneSystem.test.ts:88-110` verifies duplicate and unknown persisted milestone keys normalize safely.
- `apps/web/src/lib/localSave.ts:57-76` includes `claimedMilestoneKeys` in the Zod save schema.
- `apps/web/src/lib/localSave.ts:142-166` normalizes persisted state including milestones and decorations.
- `apps/web/src/lib/localSave.ts:195-198` filters and dedupes milestone keys.
- `apps/web/src/lib/saveMerge.ts:66-70` merges milestone claims by filtered set union.
- `apps/web/src/game/data/decorations.ts:36-85` defines the decoration keys unlocked by milestones.
- `apps/web/src/game/data/decorations.ts:134-144` drops unowned placement records at the boundary.
- `apps/web/src/game/systems/AquariumSystem.ts:19-29` calculates passive income only from placed decorations.
- `apps/web/src/game/systems/AquariumSystem.test.ts:83-129` verifies invalid persisted placements do not affect income.
- `apps/web/src/game/systems/DiscoverySystem.ts:22-39` rolls only undiscovered creatures.
- `apps/web/src/game/systems/DiscoverySystem.test.ts:29-52` verifies no duplicate creature is returned when a biome is complete.
- `apps/web/src/game/ui/CollectionMilestoneSection.ts:7-19` renders milestone section.
- `apps/web/src/game/ui/CollectionMilestoneSection.ts:21-55` renders progress, status, reward detail, and claim/claimed/locked button state.
- `apps/web/src/game/ui/CollectionMilestoneSection.ts:58-73` claims through the milestone system and formats real reward text.
- `apps/web/src/game/ui/CreatureDexPanel.ts:19-47` renders the dex and appends milestones.
- `apps/web/src/game/ui/CreatureDiscoveryModal.ts:15-55` renders discovery modal and appends milestones before actions.
- `apps/web/src/game/ui/CreatureDexPanel.test.ts:12-39` verifies dex milestone text, claim state, and duplicate-click no-op.
- `apps/web/src/game/ui/CreatureDexPanel.test.ts:41-57` verifies duplicate discoveries render locked progress.
- `apps/web/src/game/ui/CreatureDexPanel.test.ts:65-88` verifies discovery modal milestone claim behavior.
- `apps/web/src/game/i18nCatalog.ts:40-51` and `apps/web/src/game/i18nCatalog.ts:109-120` provide real Korean/English milestone UI text.
- `apps/web/src/game/i18nTypes.ts:129-140` types those translation keys.

## Commands Run

- `git status --short`: exit 0. Worktree is broadly dirty from prior todos; not a Todo 8 blocker by itself.
- `git diff --name-status`: exit 0. Used to inspect modified tracked files; untracked files were read directly.
- `git diff --cached --name-status`: exit 0, no staged changes.
- `sed -n '1,220p' .omo/evidence/task-8-catsnsoup-inspired-progression.txt`: exit 0.
- `nl -ba .omo/plans/catsnsoup-inspired-progression.md | sed -n '1,180p'`: exit 0.
- `npm run test -- --run src/game/systems/CollectionMilestoneSystem.test.ts src/game/ui/CreatureDexPanel.test.ts --reporter=verbose`: exit 0, 8 tests passed.
- `npm run test -- --run src/game/systems/DiscoverySystem.test.ts src/game/systems/AquariumSystem.test.ts --reporter=verbose`: exit 0, 9 tests passed.
- `npm run test -- --run --reporter=verbose`: exit 0, 78 tests passed.
- `npm run typecheck`: exit 0.
- Todo 8 pure LOC scan: exit 0. Results included `CollectionMilestoneSystem.ts 63`, `CollectionMilestoneSection.ts 66`, `CreatureDexPanel.ts 44`, `CreatureDiscoveryModal.ts 60`, `localSave.ts 240`; no inspected non-data/catalog file exceeded 250 pure LOC.
- Strict TS escape scan over Todo 8 TS files: exit 1 from `rg`, meaning no matches for `any`, `as any`, `as unknown`, `@ts-ignore`, `@ts-expect-error`, enum, or empty catch patterns.
- Additional `as` scan: exit 0 with only acceptable `as const` / `satisfies` data definitions and one natural-language test title match.
- Non-null assertion scan: exit 1 from `rg`, meaning no matches.
- Guardrail grep for copied Cats & Soup concepts, paid mechanics, gacha, probability tables, seasonal/limited items: exit 1 from `rg`, meaning no matches in Todo 8 scope.
- `git status --short --untracked-files=all apps/web/node_modules apps/web/.vite-cache apps/web/.vitest-cache`: exit 0 with no output, so verification did not dirty those paths.

## Adversarial Checks

- stale_state: PASS. Todo 8 remains unchecked in the plan at line 143, which matches the process context. Ledger line 75 confirms the premature checkbox was reset before this review. I found no product code dependency on the plan/evidence state.
- dirty_worktree: WATCH. The repository is broadly dirty from previous todos, but Todo 8 source/test scope was inspected without reverting unrelated work. Node/Vite/Vitest cache paths stayed clean after my verification commands.
- flaky_tests: PASS. Focused milestone/UI tests, discovery/aquarium regressions, full Vitest suite, and typecheck all passed in the current worktree.
- misleading_success_output: PASS. I did not rely on executor success output alone; source, tests, evidence, plan, ledger, and current command results were inspected.
- malformed_input: PASS. Save parsing filters and dedupes unknown/duplicate `claimedMilestoneKeys`, and save merge also uses filtered unique union.

## Verdict Rationale

Todo 8 is correctly implemented. The milestone table matches the requested 3/6/9/12 thresholds, the runtime system gates on unique discoveries, rewards are applied exactly once, decoration unlocks add ownership without placement side effects, persisted claimed state is normalized safely, and both dex and discovery modal UI expose real progress/claim/claimed states. No blockers remain.
