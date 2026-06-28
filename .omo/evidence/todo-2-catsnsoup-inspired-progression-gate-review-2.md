AdversarialVerify: Todo 2 Catsnsoup Inspired Progression Final Gate

recommendation: APPROVE
verdict: confirmed
confidence: high

originalIntent:
- Verify only Todo 2 from `.omo/plans/catsnsoup-inspired-progression.md`: extend persisted state with safe migration defaults for cat progress, equipment levels, owned and placed decorations, claimed milestones, and local event progress.
- Preserve existing local saves under `cat-undersea-expedition-save-v1`; missing Todo 2 fields must parse to deterministic defaults without deleting saves or requiring PocketBase login.

desiredOutcome:
- Static key/data owners exist for decorations, collection milestones, local events, and progression clamp helpers.
- `GameState` and `PersistedGameState` include the Todo 2 persisted fields.
- Defaults are deterministic: all current cats level 1 affection 0, all current equipment level 1, empty decoration and milestone arrays, and all local events progress 0 claimed false.
- `parsePersistedGameState` accepts a true pre-Todo-2 save missing every new field and normalizes missing values to defaults.
- Unknown creature, cat, equipment, decoration, milestone, and event keys are filtered at the save boundary.
- Level 0, level above 10, negative affection, affection above 100, negative event progress, duplicate owned decorations, duplicate slot placements, duplicate decoration placements, and duplicate claimed keys are clamped or deduped by tests.
- `saveMerge.ts` implements max-after-clamp level and affection merge, set union for owned decorations and claimed milestones, max progress plus claimed OR for local events, and newer-save-first decoration placements with unknown/duplicate drops.
- Focused save tests, full Vitest, typecheck, and node_modules cleanliness are evidenced and pass.
- Todo 2 code review artifact exists and explicitly covers `programming` and `remove-ai-slops`.

userOutcomeReview:
- Confirmed. The shipped Todo 2 code satisfies the user-visible outcome for legacy-save-safe persistence expansion.
- The earlier gate blocker is resolved: `apps/web/src/lib/localSave.test.ts:135-188` now uses a literal old-shape save and asserts the fixture omits all six Todo 2 fields before passing it through both `parsePersistedGameState` and `loadLocalSave`.
- The code review artifact now exists, PASSes, and explicitly documents both `programming` and `remove-ai-slops` coverage.
- I did not block on unrelated concurrent docs, Todo 3, dist, styles, or other `.omo` evidence changes.

blockers:
- None.

acceptanceCriteriaReview:
- Todo 2 plan inspected at `.omo/plans/catsnsoup-inspired-progression.md:95-100`.
- Static data files exist and define the requested key spaces:
  - `apps/web/src/game/data/decorations.ts:3-90` defines `backLeft`, `backRight`, `frontLeft`, `frontRight`, `DecorationKey`, and placement normalization enforcing one decoration per slot and one slot per decoration.
  - `apps/web/src/game/data/collectionMilestones.ts:16-50` defines milestone keys and rewards.
  - `apps/web/src/game/data/localEvents.ts:17-50` defines event keys, action kinds, target progress, and rewards.
  - `apps/web/src/game/data/progressionEconomy.ts:1-55` defines progression levels and clamp helpers.
- State shape and defaults match the plan:
  - `apps/web/src/game/stores/gameStore.ts:40-52` adds the new runtime state fields.
  - `apps/web/src/game/stores/gameStore.ts:64-84` adds them to `PersistedGameState`.
  - `apps/web/src/game/stores/gameStore.ts:91-121` defines deterministic Todo 2 defaults.
  - `apps/web/src/game/stores/gameStore.ts:133-153` persists the new fields.
- Save parsing and migration match the plan:
  - `apps/web/src/lib/localSave.ts:57-76` makes all new Todo 2 fields optional/defaulted in the Zod boundary schema.
  - `apps/web/src/lib/localSave.ts:142-162` normalizes parsed saves.
  - `apps/web/src/lib/localSave.ts:181-194` filters creature, decoration, and milestone arrays.
  - `apps/web/src/lib/localSave.ts:196-230` defaults/clamps cat progress and equipment levels.
  - `apps/web/src/lib/localSave.ts:233-263` defaults/clamps local event progress.
- Merge behavior matches the plan:
  - `apps/web/src/lib/saveMerge.ts:43-74` wires Todo 2 fields into merged saves.
  - `apps/web/src/lib/saveMerge.ts:124-176` merges cat/equipment levels and affection by max after clamping.
  - `apps/web/src/lib/saveMerge.ts:178-209` merges local event progress by max progress and claimed OR.
  - `apps/web/src/lib/saveMerge.ts:211-216` normalizes newer-save-first placements, dropping unknown and duplicate placements.

testCoverageReview:
- True legacy-save test exists and is no longer overfit:
  - `apps/web/src/lib/localSave.test.ts:135-155` builds a literal pre-Todo-2 save and verifies it contains none of `catProgress`, `equipmentLevels`, `ownedDecorationKeys`, `placedDecorations`, `claimedMilestoneKeys`, or `localEventProgress`.
  - `apps/web/src/lib/localSave.test.ts:157-187` parses/loads that object and asserts deterministic defaults.
- Unknown keys are covered:
  - Existing creature/cat/equipment filtering at `apps/web/src/lib/localSave.test.ts:55-86`.
  - Todo 2 progression key filtering at `apps/web/src/lib/localSave.test.ts:190-240`.
- Clamp and duplicate cases are covered:
  - Level 0, level above 10, affection below 0, affection above 100, and negative event progress at `apps/web/src/lib/localSave.test.ts:242-274`.
  - Duplicate owned decorations, duplicate slot placements, duplicate decoration placements, and duplicate claimed keys at `apps/web/src/lib/localSave.test.ts:276-307`.
- Merge conflicts are covered:
  - `apps/web/src/lib/saveMerge.test.ts:10-100` covers clamped max levels, affection max, owned decoration union, newer placement preference, duplicate placement dropping, claimed milestone union, local event max progress, claimed OR, and unknown progression keys in the merge inputs.

evidenceReview:
- Primary Todo 2 evidence `.omo/evidence/task-2-catsnsoup-inspired-progression.txt` records RED then GREEN, full Vitest, typecheck, and clean node_modules status. Its legacy test name predates remediation, so it is not the final legacy-save proof.
- `.omo/evidence/task-2-catsnsoup-inspired-progression-stop-hook-verification-3.txt:10-35` records focused save tests passing, `:37-80` records full Vitest and typecheck passing, and `:82-85` records clean `apps/web/node_modules` status.
- `.omo/evidence/task-2-legacy-save-remediation-stop-hook-verification-3.txt:12-35` verifies the remediation evidence file contains the true legacy-save observable.
- `.omo/evidence/task-2-legacy-save-remediation-stop-hook-verification-3.txt:37-67` records focused save tests passing with the exact true legacy-save test name.
- `.omo/evidence/task-2-legacy-save-remediation-stop-hook-verification-3.txt:69-122` records full Vitest and typecheck passing after remediation.
- `.omo/evidence/task-2-legacy-save-remediation-stop-hook-verification-3.txt:124-133` records clean `apps/web/node_modules` status after remediation.
- `.omo/evidence/todo-2-code-review-catsnsoup-inspired-progression.md:1-3` PASSes and recommends approve.
- `.omo/evidence/todo-2-code-review-catsnsoup-inspired-progression.md:32-52` explicitly covers `programming` and `remove-ai-slops`, including the prior overfit legacy fixture remediation.

freshCommandsRun:
- `npm run test -- --run src/lib/localSave.test.ts src/lib/saveMerge.test.ts --reporter=verbose` from `apps/web`: exit 0, 2 files and 10 tests passed, including `migrates a true pre-Todo-2 legacy save missing every progression field to defaults`.
- `npm run test -- --run --reporter=verbose` from `apps/web`: exit 0, 6 files and 20 tests passed, including the true legacy-save test.
- `npm run typecheck` from `apps/web`: exit 0.
- `git status --short --untracked-files=all apps/web/node_modules node_modules`: exit 0 with no output.
- `env NODE_PATH='/Users/hanseunghun/cod25new/01. idle-heal/apps/web/node_modules' bun run .../check-no-excuse-rules.ts <9 scoped files>`: exit 0, `No violations in 9 file(s).`

remove-ai-slops-programming-pass:
- Loaded and applied `omo:programming` plus the TypeScript reference and `omo:remove-ai-slops`.
- Direct forbidden-pattern scan found no explicit `any`, `as any`, `as unknown`, `@ts-ignore`, `@ts-expect-error`, focused/skipped tests, snapshots, `console.log`, TODO/FIXME, or catch blocks in the scoped Todo 2 files.
- Pure LOC counts are all under the 250-line ceiling:
  - `decorations.ts` 77
  - `collectionMilestones.ts` 45
  - `localEvents.ts` 43
  - `progressionEconomy.ts` 48
  - `gameStore.ts` 177
  - `localSave.ts` 236
  - `saveMerge.ts` 211
  - `localSave.test.ts` 246
  - `saveMerge.test.ts` 94
- No unresolved deletion-only tests, tests that only verify requested removals, implementation-mirroring blockers, unnecessary production extraction, dead code, or oversized modules were found.
- Watch only: `localSave.ts` and `localSave.test.ts` are in the 200-250 LOC warning band; future edits should split before adding substantial behavior.
- Watch only: `saveMerge.test.ts` is a broad single scenario. It is acceptable for this Todo 2 scope because it asserts observable merge output across the requested conflict classes, but future merge behavior should split independent contracts.

checkedArtifactPaths:
- `.omo/plans/catsnsoup-inspired-progression.md`
- `.omo/evidence/task-2-catsnsoup-inspired-progression.txt`
- `.omo/evidence/task-2-catsnsoup-inspired-progression-stop-hook-verification-3.txt`
- `.omo/evidence/task-2-legacy-save-remediation-stop-hook-verification-3.txt`
- `.omo/evidence/task-2-legacy-save-remediation-catsnsoup-inspired-progression.txt`
- `.omo/evidence/todo-2-code-review-catsnsoup-inspired-progression.md`
- `.omo/evidence/todo-2-catsnsoup-inspired-progression-gate-review.md`
- `apps/web/src/game/data/decorations.ts`
- `apps/web/src/game/data/collectionMilestones.ts`
- `apps/web/src/game/data/localEvents.ts`
- `apps/web/src/game/data/progressionEconomy.ts`
- `apps/web/src/game/stores/gameStore.ts`
- `apps/web/src/game/systems/SaveSystem.ts`
- `apps/web/src/lib/pocketbase.ts`
- `apps/web/src/lib/localSave.ts`
- `apps/web/src/lib/saveMerge.ts`
- `apps/web/src/lib/localSave.test.ts`
- `apps/web/src/lib/saveMerge.test.ts`

exactEvidenceGaps:
- None blocking for the scoped Todo 2 request.
- Non-blocking context note: a separate manual QA matrix and notepad path were not supplied in this Todo 2 non-UI gate packet; the user-stated scope is save-schema behavior and is covered by command evidence plus fresh reruns.

adversarialClasses:
- true_legacy_missing_fields: PASS. Literal old-shape fixture omits every new Todo 2 field and parses/loads to defaults.
- unknown_keys: PASS. Boundary tests cover unknown creature, cat, equipment, decoration, milestone, and event keys.
- clamps: PASS. Tests cover level lower/upper bounds, affection lower/upper bounds, and negative local event progress.
- duplicates: PASS. Tests cover duplicate owned decorations, duplicate slot placements, duplicate decoration placement across slots, and duplicate claimed milestones.
- merge_conflicts: PASS. Tests cover max/clamp/union/claimed-OR/newer-placement behavior.
- stale_evidence: PASS. Older primary Todo 2 evidence contains the pre-remediation test name, but remediation evidence and fresh reruns include the exact true legacy-save test.
- slop_overfit: PASS. The previous overfit legacy fixture has been replaced; remaining watch notes are not blockers.
- dirty_worktree: PASS for scope. Unrelated concurrent docs/Todo 3/evidence changes are ignored per user instruction.

finalStatus:
- confirmed
