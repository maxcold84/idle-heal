AdversarialVerify: Todo 2 Catsnsoup Inspired Progression

recommendation: REJECT
verdict: needs-fix
confidence: high

originalIntent:
- Verify only Todo 2 from `.omo/plans/catsnsoup-inspired-progression.md`: extend persisted state with safe migration defaults for cat progress, equipment levels, decorations, collection milestones, and local event progress without changing the localStorage key or requiring login.

desiredOutcome:
- Static typed key/data owners exist.
- `GameState` and `PersistedGameState` include the new fields with deterministic defaults.
- Legacy saves missing new fields parse safely.
- Unknown keys are filtered at the save boundary.
- Out-of-range values and duplicates are clamped/deduped.
- save merge uses max/clamp/union/claimed-OR/newer-placement behavior.
- Evidence proves RED then GREEN, focused localSave/saveMerge tests, full Vitest, typecheck, clean node_modules status, and required review coverage.

userOutcomeReview:
- Production code mostly satisfies the intended save-schema behavior. The parser makes the new fields optional and normalizes them through defaults; the store has the new persisted fields and defaults; merge code implements max/clamp/union/claimed-OR and newer-save-first placement resolution.
- I cannot confirm completion for the user because the evidence package lacks a Todo 2 code-review report with explicit `programming` and `remove-ai-slops` overfit/slop coverage, and my direct slop pass found an acceptance-critical test that is overfit: the "legacy save" test builds its fixture through the current `persistedFromState(defaultGameState)`, so after the implementation it no longer proves that a save missing the new fields parses.

blockers:
- Missing required Todo 2 code-review report artifact. `find .omo/evidence -maxdepth 1 -type f` shows Todo 2 executor/verification evidence files, but no `todo-2-code-review...` artifact. `rg -n "task-2|todo-2|code review|remove-ai-slops|programming|slop" .omo/evidence .omo ...` found only Todo 2 executor/ledger claims and prior Todo 1 review artifacts, not a Todo 2 code review with the required skill-perspective coverage.
- Test slop / false confidence in `apps/web/src/lib/localSave.test.ts:135-163`: the test named "migrates a legacy save to progression defaults" uses `const legacySave = persistedFromState(defaultGameState)`. Current `persistedFromState` in `apps/web/src/game/stores/gameStore.ts:133-153` now includes `catProgress`, `equipmentLevels`, `ownedDecorationKeys`, `placedDecorations`, `claimedMilestoneKeys`, and `localEventProgress`, so the fixture is not a legacy save missing new fields. The old persisted shape shown by `git show HEAD:apps/web/src/game/stores/gameStore.ts` lines 83-97 did not include those fields. This test should use a literal old-shape payload or explicitly omit the new fields.

evidence:
- Todo 2 plan requirement inspected: `.omo/plans/catsnsoup-inspired-progression.md:95-100`.
- Static files exist:
  - `apps/web/src/game/data/decorations.ts:3-90` defines `DECORATION_SLOT_KEYS`, `DecorationSlotKey`, `DecorationKey`, definitions, and placement normalization.
  - `apps/web/src/game/data/collectionMilestones.ts:16-50` defines milestone definitions and `MilestoneKey`.
  - `apps/web/src/game/data/localEvents.ts:17-50` defines event definitions and `EventKey`.
  - `apps/web/src/game/data/progressionEconomy.ts:1-55` defines `ProgressionLevel` and clamp helpers.
- Store/persisted fields:
  - `apps/web/src/game/stores/gameStore.ts:40-52` adds the requested fields to `GameState`.
  - `apps/web/src/game/stores/gameStore.ts:64-84` adds them to `PersistedGameState`.
  - `apps/web/src/game/stores/gameStore.ts:91-121` defines safe defaults and uses them in `defaultGameState`.
  - `apps/web/src/game/stores/gameStore.ts:133-153` persists the new fields.
- Save parser boundary:
  - `apps/web/src/lib/localSave.ts:57-76` makes new fields optional with defaults.
  - `apps/web/src/lib/localSave.ts:142-162` normalizes parsed saves.
  - `apps/web/src/lib/localSave.ts:181-194` filters creature, decoration, and milestone lists.
  - `apps/web/src/lib/localSave.ts:196-230` defaults and clamps cat/equipment state.
  - `apps/web/src/lib/localSave.ts:233-262` defaults and clamps local event state.
- Merge behavior:
  - `apps/web/src/lib/saveMerge.ts:43-74` wires new fields into merged saves.
  - `apps/web/src/lib/saveMerge.ts:124-176` max/clamps cat progress and equipment levels.
  - `apps/web/src/lib/saveMerge.ts:178-209` maxes local event progress and ORs claimed state.
  - `apps/web/src/lib/saveMerge.ts:211-216` resolves placements by normalizing newer-save entries before older-save fallback.
- Tests/evidence:
  - `.omo/evidence/task-2-catsnsoup-inspired-progression.txt:27-58` preserves a failing-first run.
  - `.omo/evidence/task-2-catsnsoup-inspired-progression-stop-hook-verification-3.txt:10-35` records focused localSave/saveMerge GREEN.
  - `.omo/evidence/task-2-catsnsoup-inspired-progression-stop-hook-verification-3.txt:37-80` records full Vitest and typecheck GREEN.
  - `.omo/evidence/task-2-catsnsoup-inspired-progression-stop-hook-verification-3.txt:82-85` records clean node_modules status.
  - I independently reran `npm run test -- --run src/lib/localSave.test.ts src/lib/saveMerge.test.ts --reporter=verbose`: 2 files, 10 tests passed.
  - I independently reran `npm run test -- --run --reporter=verbose`: 6 files, 20 tests passed.
  - I independently reran `npm run typecheck`: exit 0.
  - I independently ran `git status --short --untracked-files=all apps/web/node_modules node_modules`: no output.

remove-ai-slops / programming pass:
- Loaded `omo:programming`, the TypeScript reference, and `omo:remove-ai-slops`.
- Direct scan found no `any`, `as any`, `as unknown`, `@ts-ignore`, `@ts-expect-error`, `.only`, `.skip`, snapshots, console logging, empty catch, or TODO/FIXME in the Todo 2 source/test scope.
- Pure LOC counts are under 250 for every inspected Todo 2 file: `localSave.ts` 236, `localSave.test.ts` 222, `saveMerge.ts` 211, `gameStore.ts` 177, `saveMerge.test.ts` 94, and new data files 43-77.
- Direct slop finding: `localSave.test.ts:135-163` is overfit to the current implementation helper and does not prove a missing-new-fields legacy payload. This is unresolved.
- Report coverage finding: no separate Todo 2 code review report explicitly showing `programming` and `remove-ai-slops` criteria coverage. This is unresolved.

adversarialClasses:
- malformed_input: partial pass. Corrupt JSON, schema-invalid saves, unknown keys, clamps, and duplicates are covered and passing, but true legacy missing-new-fields proof is weak.
- stale_state: needs-fix. The "legacy save" test fixture became stale after `persistedFromState` was extended, masking the old-shape migration case.
- dirty_worktree: pass for scoped verification. Worktree has unrelated Todo 1/Todo 3/docs/evidence changes, but scoped Todo 2 files and clean `node_modules` status were identified. I did not block on unrelated concurrent docs/Todo 3 or `.omo` evidence changes.
- flaky_tests: pass. Focused and full Vitest were green in evidence and in independent reruns.
- misleading_success_output: needs-fix. Evidence says "migrates a legacy save", but the current green test does not omit new fields; required Todo 2 review artifact is also absent.

repro:
- Inspect `apps/web/src/lib/localSave.test.ts:135-140`: the legacy fixture is created with `persistedFromState(defaultGameState)`.
- Inspect `apps/web/src/game/stores/gameStore.ts:133-153`: current `persistedFromState` writes all new Todo 2 fields.
- Compare with `git show HEAD:apps/web/src/game/stores/gameStore.ts` old persisted fields at lines 83-97: those fields were absent before Todo 2.
- Therefore the current test does not exercise a save object that is missing `catProgress`, `equipmentLevels`, `ownedDecorationKeys`, `placedDecorations`, `claimedMilestoneKeys`, and `localEventProgress`. Replace the fixture with a literal old-shape payload or explicitly destructure out the new fields, then rerun `cd apps/web && npm run test -- --run src/lib/localSave.test.ts src/lib/saveMerge.test.ts --reporter=verbose`.

checkedArtifactPaths:
- `.omo/plans/catsnsoup-inspired-progression.md`
- `.omo/evidence/task-2-catsnsoup-inspired-progression.txt`
- `.omo/evidence/task-2-catsnsoup-inspired-progression-stop-hook-verification-3.txt`
- `.omo/evidence/task-2-catsnsoup-inspired-progression-red.txt`
- `apps/web/src/game/data/decorations.ts`
- `apps/web/src/game/data/collectionMilestones.ts`
- `apps/web/src/game/data/localEvents.ts`
- `apps/web/src/game/data/progressionEconomy.ts`
- `apps/web/src/game/stores/gameStore.ts`
- `apps/web/src/game/systems/SaveSystem.ts`
- `apps/web/src/lib/localSave.ts`
- `apps/web/src/lib/saveMerge.ts`
- `apps/web/src/lib/localSave.test.ts`
- `apps/web/src/lib/saveMerge.test.ts`
- `.omo/start-work/ledger.jsonl`
- `.omo/evidence/` top-level file list

exactEvidenceGaps:
- No Todo 2 code-review report artifact with explicit `programming` and `remove-ai-slops` overfit/slop coverage.
- No current green test that constructs a true legacy save object missing all Todo 2 fields.
- No supplied manual QA matrix or notepad path in the final-gate input package; for this non-UI Todo 2, command QA exists, but the gate package is still missing required review artifacts.

finalStatus:
- needs-fix before confirmation.
