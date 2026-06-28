# Todo 9 Gate Review: Local Cozy Event Cards

recommendation: APPROVE
adversarialVerifyVerdict: confirmed
blockers: []

## originalIntent

Plan item `.omo/plans/catsnsoup-inspired-progression.md:151-156` asks for static, non-expiring, one-shot local cozy event cards. Each event needs a stable key, target count, action kind, reward, progress, and claimed flag. Progress must come only from the intended local action, clamp to the target, never reset, and stop after claim. Event cards must live inside an existing panel, preferably Expedition or Aquarium, and must persist through save/load without real dates, server time, ads, paid refreshes, daily pressure, repeatable cycles, or remote content.

The plan checkbox is still `- [ ]` at line 151. Per the prompt, I did not treat that unchecked state as a blocker.

## desiredOutcome

User-visible outcome: the existing Aquarium panel includes compact Local Events cards showing event name, progress, reward, and claim state. Completing coral expeditions, training cats, placing decorations, and claiming milestones each advance only the matching local event. Ready events pay shell/research rewards once. Progress and claimed state survive local save parsing and save merge. No new bottom tab is added.

## checkedArtifactPaths

- `.omo/evidence/task-9-catsnsoup-inspired-progression.txt`
- `.omo/evidence/todo-9-code-review-catsnsoup-inspired-progression.md`
- `.omo/evidence/task-9-remediation-catsnsoup-inspired-progression.txt`
- `.omo/evidence/todo-9-code-review-after-remediation-catsnsoup-inspired-progression.md`
- `.omo/evidence/task-9-test-quality-remediation-catsnsoup-inspired-progression.txt`
- `.omo/evidence/todo-9-code-review-after-test-quality-remediation-catsnsoup-inspired-progression.md`
- `.omo/evidence/task-9-ts-assertion-remediation-catsnsoup-inspired-progression.txt`
- `.omo/evidence/todo-9-code-review-after-ts-assertion-remediation-catsnsoup-inspired-progression.md`

I treated `.omo/evidence/todo-9-code-review-after-test-quality-remediation-catsnsoup-inspired-progression.md` as contaminated because a worker later edited it to PASS/APPROVE. I relied on current source, rerun commands, and the later review artifact’s acknowledgement of that process issue.

## checkedSourcePaths

- `.omo/plans/catsnsoup-inspired-progression.md:151-156`
- `apps/web/src/game/data/localEvents.ts:21-46`
- `apps/web/src/game/data/progressionEconomy.ts:203-248`
- `apps/web/src/game/stores/gameStore.ts:11`, `:103-108`, `:134-167`
- `apps/web/src/game/systems/LocalEventSystem.ts:18-65`
- `apps/web/src/game/systems/LocalEventSystem.test.ts:8-121`
- `apps/web/src/game/systems/CatProgressSystem.ts:56-79`
- `apps/web/src/game/systems/CatProgressSystem.test.ts:8-37`
- `apps/web/src/game/systems/CollectionMilestoneSystem.ts:38-57`
- `apps/web/src/game/systems/CollectionMilestoneSystem.test.ts:48-73`
- `apps/web/src/game/systems/ExpeditionSystem.ts:50-120`, `:202-216`
- `apps/web/src/game/systems/ExpeditionSystem.test.ts:15-77`, `:107-155`
- `apps/web/src/game/systems/AquariumSystem.ts:61-71`
- `apps/web/src/game/ui/AquariumPanel.ts:141-227`, `:247-255`
- `apps/web/src/game/ui/AquariumPanel.test.ts:60-96`
- `apps/web/src/game/ui/ExpeditionPanel.ts:51-257`
- `apps/web/src/game/ui/ExpeditionPanel.test.ts:17-92`
- `apps/web/src/lib/localSave.ts:237-275`
- `apps/web/src/lib/localSave.test.ts:191-279`
- `apps/web/src/lib/saveMerge.ts:184-227`
- `apps/web/src/lib/saveMerge.test.ts:10-99`
- `apps/web/src/game/GameApp.ts:86-98`, `:214-235`

## skillPerspectiveReview

Loaded and applied:

- `omo:remove-ai-slops` from `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/remove-ai-slops/SKILL.md`
- `omo:programming` from `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/SKILL.md`
- TypeScript reference from `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/references/typescript/README.md`
- Code-smells reference from `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/references/code-smells.md`

Direct remove-ai-slops pass: no deletion-only filesystem test remains; the stale `ExpeditionLocalEvents.ts` duplicate is absent; the replacement LocalEventSystem test is observable action-kind behavior; UI tests assert user-visible event card states; no tautological removal-only test or implementation-path assertion remains.

Direct programming pass: no forbidden TypeScript escape remains in scoped Todo 9 files. `rg` found only allowed `as const` uses in `localEvents.ts:46` and `CatProgressSystem.test.ts:93`; a stricter non-const assertion scan returned no matches. No scoped non-data/catalog file exceeds 250 pure LOC.

The latest review artifact `.omo/evidence/todo-9-code-review-after-ts-assertion-remediation-catsnsoup-inspired-progression.md` explicitly includes the same skill-perspective check and covers the prior overfit deletion-only test. I verified those claims directly.

## userOutcomeReview

PASS. Current source satisfies the user-visible Todo 9 outcome:

- Static event definitions exist for `first-coral-patrol`, `curious-diver-training`, `cozy-tank-corner`, and `first-milestone-claim` with local action kinds and shell/research rewards.
- `recordLocalEventAction` delegates to `applyLocalEventProgress`, which only updates matching action kinds, clamps progress to target, ignores negative deltas, and freezes claimed events.
- Production integration paths are scoped:
  - `ExpeditionSystem.completeExpedition` records `completeCoralExpedition` only for `shallow-coral-reef`.
  - `CatProgressSystem.trainCat` records `trainCat` only after successful training.
  - `AquariumSystem.placeDecoration` records `placeDecoration` only after successful placement.
  - `CollectionMilestoneSystem.claim` records `claimMilestone` only after a valid first claim.
- `LocalEventSystem.claim` blocks incomplete claims and duplicate claims, and pays rewards once.
- `AquariumPanel` renders Local Events inside the existing Aquarium panel, including progress, reward text, locked/claim/claimed state, and claim action.
- `GAME_MENU_KEYS` remains `["expedition", "cats", "equipment", "aquarium", "dex"]`; no new tab was added.

## commandsRun

- `rg -n "Add local cozy event cards|Todo 9|local cozy" .omo/plans/catsnsoup-inspired-progression.md`: exit 0; Todo 9 is present and unchecked at line 151.
- `git status --short --untracked-files=all`: exit 0; worktree is heavily dirty with many tracked and untracked files.
- `npm run test -- --run src/game/systems/LocalEventSystem.test.ts src/game/ui/ExpeditionPanel.test.ts src/game/ui/AquariumPanel.test.ts --reporter=verbose` from `apps/web`: exit 0; 3 files / 10 tests passed.
- `npm run test -- --run src/game/systems/CatProgressSystem.test.ts src/game/systems/ExpeditionSystem.test.ts src/game/systems/CollectionMilestoneSystem.test.ts src/game/systems/DecorationSystem.test.ts --reporter=verbose` from `apps/web`: exit 0; 4 files / 26 tests passed.
- `npm run test -- --run src/lib/localSave.test.ts src/lib/saveMerge.test.ts --reporter=verbose` from `apps/web`: exit 0; 2 files / 12 tests passed.
- `npm run test -- --run --reporter=verbose` from `apps/web`: exit 0; 18 files / 86 tests passed.
- `npm run typecheck` from `apps/web`: exit 0; `tsc --noEmit` completed.
- `rg -n "ExpeditionLocalEvents|existsSync|node:fs|import\\.meta\\.url|new URL|fs\\.exists|statSync|accessSync" apps/web/src/game apps/web/src/lib -g '*.ts'`: exit 1; no stale duplicate reference or filesystem/path-existence test remains.
- `test ! -e apps/web/src/game/systems/ExpeditionLocalEvents.ts`: exit 0.
- `find apps/web/src/game/systems -maxdepth 1 -name '*LocalEvent*' -print`: exit 0; only `LocalEventSystem.ts` and `LocalEventSystem.test.ts`.
- `rg -n "\\bas\\b|: any|@ts-ignore|@ts-expect-error|as any|as unknown" <scoped Todo 9 files>`: exit 0 only for allowed `as const` at `localEvents.ts:46` and `CatProgressSystem.test.ts:93`.
- `rg -n -P "\\bas\\b(?!\\s+const)|: any|@ts-ignore|@ts-expect-error|as any|as unknown" <scoped Todo 9 files>`: exit 1; no forbidden non-const type assertion or `any`/ignore escape.
- `rg -n "[A-Za-z0-9_\\]\\)]!\\.|!\\[" <scoped Todo 9 files>`: exit 1; no common non-null assertion pattern.
- Pure LOC scan over scoped non-data/catalog files: exit 0; max counts were `localSave.test.ts` 250, `localSave.ts` 249, `GameApp.ts` 248, `AquariumPanel.ts` 246, `ExpeditionPanel.ts` 241, `ExpeditionSystem.test.ts` 234.
- Guardrail grep for date/server/network/ad/payment/paid/daily/season/seasonal/repeatable/random/gacha/startsAt/endsAt/expiresAt/url/endpoint in scoped Todo 9 files: exit 0 only for benign `Date.now()` in an expedition test helper and negative guardrail text in `LocalEventSystem.test.ts`.
- `git status --short --untracked-files=all apps/web/node_modules`: exit 0; no output.

## adversarialProbes

- stale_state: PASS with note. Todo 9 is still unchecked, but the prompt explicitly says not to fail on that. Current source/tests/evidence support completion. A prior worker-modified review artifact was not trusted.
- dirty_worktree: WATCH. The worktree is broadly dirty and several Todo 9 files are untracked, so tracked diff output alone is insufficient. I inspected relevant untracked files directly and reran commands against the current workspace.
- flaky_tests: PASS. All requested targeted tests, full Vitest, and typecheck passed on first rerun with no retries.
- misleading_success_output: PASS. Early evidence had real failures and a later review artifact was modified by a worker. Final verdict is based on direct source inspection, no-match scans, and rerun command output, not success prose alone.
- malformed_input: PASS. Save parsing and merge normalize known local-event keys, drop unknown event keys by fixed-key normalization, clamp out-of-range progress to `[0, target]`, and preserve/OR claimed state. Covered by `localSave.test.ts:191-279` and `saveMerge.test.ts:10-99`. Structurally schema-invalid whole saves are rejected by existing parser behavior.

## evidenceGaps

No blocking evidence gaps found. Browser screenshot visual QA was not run; the requested verification path was source inspection plus Vitest/happy-dom UI tests, and those passed.

## finalVerdict

confirmed
