# Todo 9 Remediation Re-review: Local Cozy Event Cards

Final verdict: FAIL
codeQualityStatus: BLOCK
recommendation: REQUEST_CHANGES
reportPath: .omo/evidence/todo-9-code-review-after-remediation-catsnsoup-inspired-progression.md
notepadPath: not provided in request

## Goal And Success Criteria

- Goal: re-review Todo 9 after remediation for `.omo/plans/catsnsoup-inspired-progression.md`.
- Success criteria: previous Todo 9 blockers are fixed, no new blockers remain, no production `ExpeditionLocalEvents.ts` path remains, one authoritative event progress path records only matching local actions, Aquarium event cards show reward text for incomplete/claimable/claimed states, Todo 9 acceptance still holds, and quality guardrails are clean.

## Skill Perspective Check

- Ran the required skill-perspective check by loading:
  - `omo:remove-ai-slops`: `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/remove-ai-slops/SKILL.md`
  - `omo:programming`: `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/SKILL.md`
  - TypeScript reference: `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/references/typescript/README.md`
  - Code-smells reference: `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/references/code-smells.md`
- Result: production code passes the specific remediation blockers, but the diff violates both perspectives in test quality. `remove-ai-slops` explicitly flags deletion-only tests and tests that merely verify a requested removal. `programming` rejects implementation-mirroring tests that do not pin observable behavior.

## Findings By Severity

### CRITICAL

- None.

### HIGH

1. `apps/web/src/game/systems/LocalEventSystem.test.ts:110-118` adds a deletion-only filesystem test for the removed duplicate source file.
   - The test asserts `existsSync(new URL("./ExpeditionLocalEvents.ts", import.meta.url))` is false.
   - This is not behavior coverage for local-event progress. It only verifies that one old filename is absent, while a duplicate under another filename or another wrong production call path would still pass.
   - The test name says `keeps LocalEventSystem as the only local-event system source`, but the assertion does not prove that broader invariant.
   - This is exactly the kind of deletion-only / requested-removal test that the required `remove-ai-slops` review pass says to flag, and it creates false confidence in the regression suite.
   - Blocker: remove this filesystem absence test or replace it with observable behavior coverage through public systems. The current suite already covers start expedition no-op, non-coral no-op, action-kind isolation, claim once, save/load, and UI reward states; if more coverage is desired, add a behavior test for `AquariumSystem.placeDecoration` success/failure updating only `cozy-tank-corner`.

### MEDIUM

- None.

### LOW

1. Several touched/relevant non-data files are in the LOC warning band but not over the hard ceiling.
   - `apps/web/src/game/ui/AquariumPanel.ts`: 246 pure LOC.
   - `apps/web/src/lib/localSave.ts`: 249 pure LOC.
   - `apps/web/src/lib/localSave.test.ts`: 250 pure LOC.
   - These are not Todo 9 remediation blockers, but further feature growth should split by responsibility before adding more logic.

## Remediation Blocker Status

- Previous HIGH blocker 1 fixed: `apps/web/src/game/systems/ExpeditionLocalEvents.ts` is absent; `test ! -e ...` exited 0, and production `rg -n "ExpeditionLocalEvents" apps/web/src/game -g '!**/*.test.ts'` exited 1/no matches.
- Previous HIGH blocker 2 fixed in production: `apps/web/src/game/ui/AquariumPanel.ts:207-216` now renders `Reward: shells N / research N` separately from the claim button, so incomplete and claimed cards also expose reward text.
- Previous HIGH blocker 2 fixed in UI assertions: `apps/web/src/game/ui/AquariumPanel.test.ts:84-95` asserts incomplete, claimable, and claimed event reward/state text.
- New blocker remains: `apps/web/src/game/systems/LocalEventSystem.test.ts:110-118` is overfit deletion-only test coverage.

## Files And Lines Inspected

- `.omo/evidence/todo-9-code-review-catsnsoup-inspired-progression.md:21-34`, `:93-116`
- `.omo/evidence/task-9-remediation-catsnsoup-inspired-progression.txt:1-89`
- `.omo/plans/catsnsoup-inspired-progression.md:151-156`
- `apps/web/src/game/data/localEvents.ts:3-60`
- `apps/web/src/game/data/progressionEconomy.ts:203-248`
- `apps/web/src/game/stores/gameStore.ts:40-84`, `:89-155`
- `apps/web/src/game/systems/LocalEventSystem.ts:18-65`
- `apps/web/src/game/systems/LocalEventSystem.test.ts:1-119`
- `apps/web/src/game/systems/ExpeditionSystem.ts:50-120`, `:202-216`
- `apps/web/src/game/systems/ExpeditionSystem.test.ts:15-156`
- `apps/web/src/game/systems/AquariumSystem.ts:61-71`
- `apps/web/src/game/systems/CatProgressSystem.ts:56-79`
- `apps/web/src/game/systems/CollectionMilestoneSystem.ts:38-57`
- `apps/web/src/game/systems/DecorationSystem.test.ts:23-122`
- `apps/web/src/game/ui/AquariumPanel.ts:141-227`, `:247-255`
- `apps/web/src/game/ui/AquariumPanel.test.ts:60-96`
- `apps/web/src/game/ui/ExpeditionPanel.ts:51-257`
- `apps/web/src/game/ui/ExpeditionPanel.test.ts:17-92`
- `apps/web/src/game/i18n.ts:131-133`
- `apps/web/src/game/i18nCatalog.ts:31-54`, `:102-125`, `:149`
- `apps/web/src/game/i18nTypes.ts:121-144`, `:213`
- `apps/web/src/lib/localSave.ts:237-275`
- `apps/web/src/lib/localSave.test.ts:135-188`, `:247-279`
- `apps/web/src/lib/saveMerge.ts:184-227`
- `apps/web/src/lib/saveMerge.test.ts:10-99`

## Commands Run

- `sed -n ... remove-ai-slops/SKILL.md`: exit 0.
- `sed -n ... programming/SKILL.md`: exit 0.
- `sed -n ... programming/references/typescript/README.md`: exit 0.
- `sed -n ... programming/references/code-smells.md`: exit 0.
- `git status --short --untracked-files=all`: exit 0. Worktree is heavily dirty with many tracked and untracked changes.
- `git diff --stat`: exit 0. Tracked diff summary: 32 files changed, 1882 insertions, 163 deletions.
- `git diff --name-only`: exit 0. Confirmed tracked changed files; Todo 9 source files such as `LocalEventSystem.ts` and `AquariumPanel.test.ts` are untracked and required direct inspection.
- `git ls-files --others --exclude-standard ...`: exit 0. Confirmed untracked Todo 9 files include `.omo/evidence/task-9-remediation-catsnsoup-inspired-progression.txt`, `apps/web/src/game/data/localEvents.ts`, `apps/web/src/game/systems/LocalEventSystem.ts`, `apps/web/src/game/systems/LocalEventSystem.test.ts`, and `apps/web/src/game/ui/AquariumPanel.test.ts`.
- `test ! -e apps/web/src/game/systems/ExpeditionLocalEvents.ts`: exit 0.
- `rg -n "ExpeditionLocalEvents" apps/web/src/game -g '!**/*.test.ts'`: exit 1/no matches.
- `find apps/web/src/game/systems -maxdepth 1 -name '*LocalEvent*' -print`: exit 0; only `LocalEventSystem.ts` and `LocalEventSystem.test.ts`.
- `rg -n "recordLocalEventAction\\(|claimLocalEvent\\(|getLocalEventCards\\(|localEventProgress" apps/web/src/game apps/web/src/lib -g '*.ts'`: exit 0. Confirmed expected call sites only.
- `npm run test -- --run src/game/systems/LocalEventSystem.test.ts src/game/ui/AquariumPanel.test.ts --reporter=verbose`: exit 0, 2 files / 9 tests passed.
- `npm run test -- --run src/game/systems/LocalEventSystem.test.ts src/game/ui/ExpeditionPanel.test.ts src/game/ui/AquariumPanel.test.ts --reporter=verbose`: exit 0, 3 files / 10 tests passed.
- `npm run test -- --run src/game/systems/CatProgressSystem.test.ts src/game/systems/ExpeditionSystem.test.ts src/game/systems/CollectionMilestoneSystem.test.ts src/game/systems/DecorationSystem.test.ts --reporter=verbose`: exit 0, 4 files / 26 tests passed.
- `npm run test -- --run src/lib/localSave.test.ts src/lib/saveMerge.test.ts --reporter=verbose`: exit 0, 2 files / 12 tests passed.
- `npm run test -- --run --reporter=verbose`: exit 0, 18 files / 86 tests passed.
- `npm run typecheck`: exit 0.
- Pure LOC scan over relevant non-data/catalog files: exit 0. Counts: `LocalEventSystem.ts` 60, `LocalEventSystem.test.ts` 84, `AquariumPanel.ts` 246, `AquariumPanel.test.ts` 80, `ExpeditionPanel.ts` 241, `ExpeditionPanel.test.ts` 78, `i18nTypes.ts` 205, `localSave.ts` 249, `localSave.test.ts` 250, `saveMerge.ts` 230, `saveMerge.test.ts` 151.
- Strict TS escape scan over remediation/relevant files for `as any`, `as unknown`, `: any`, `@ts-ignore`, `@ts-expect-error`, and common non-null assertion forms: exit 1/no matches.
- Wider strict escape grep over `apps/web/src/game` and `apps/web/src/lib`: exit 0 only because of the English word `any` in `DecorationSystem.test.ts:24`; no TS escape pattern found.
- Guardrail grep for `date/server/network/ad/payment/daily/season/repeatable/random/gacha`: exit 0 only for the intentional negative guardrail test text at `LocalEventSystem.test.ts:92` and `:94`.
- Guardrail grep for `startsAt/endsAt/expiresAt/date/server/network/ad/payment/daily/season/repeatable/random/gacha/url/endpoint` in local-event production/data/UI files: exit 1/no matches.

## Adversarial Checks

- stale_state: WATCH. `.omo/plans/catsnsoup-inspired-progression.md:151` still has Todo 9 unchecked, but the process note says not to fail solely for that under start-work. The remediation evidence is present and source state matches its two production claims.
- dirty_worktree: WATCH. The worktree is broadly dirty across previous todos, docs, and untracked source/evidence files. This does not hide the current Todo 9 checks because relevant untracked files were inspected directly.
- flaky_tests: PASS. All requested targeted suites, full Vitest suite, and typecheck passed on first rerun with no retries.
- misleading_success_output: WATCH. Command output and evidence paths are real, but the green test set includes the overfit deletion-only filesystem test, so test success alone is not adequate evidence.
- malformed_input: PASS with note. Save parse/merge clamps local-event progress, drops unknown event keys by fixed-key normalization, and ORs claimed state. A malformed `{ progress: -4, claimed: true }` parses as `{ progress: 0, claimed: true }`, which is conservative against duplicate payout and covered by `localSave.test.ts:247-279`.

## Requirement Check Summary

1. `ExpeditionLocalEvents.ts` duplicate/wrong implementation removed: PASS in source, but remediation added an overfit deletion-only test that must be removed/replaced.
2. One authoritative local-event progress path: PASS. `LocalEventSystem.ts:18-23` delegates to `applyLocalEventProgress`; production callers are `ExpeditionSystem.ts:106-120`, `CatProgressSystem.ts:70-79`, `AquariumSystem.ts:61-71`, and `CollectionMilestoneSystem.ts:48-55`.
3. Progress not recorded from unrelated actions: PASS by source and tests. Start expedition no-op and non-coral completion no-op are covered in `ExpeditionSystem.test.ts:15-77`; action-kind isolation is covered in `LocalEventSystem.test.ts:9-21`.
4. Aquarium event reward text for incomplete/claimable/claimed states: PASS by `AquariumPanel.ts:207-216` and `AquariumPanel.test.ts:84-95`.
5. Monotonic/clamped/idempotent, incomplete cannot claim, claimed pays once: PASS by `progressionEconomy.ts:224-248` and `LocalEventSystem.test.ts:23-68`.
6. Persisted save/load/merge: PASS by `LocalEventSystem.test.ts:70-89`, `localSave.test.ts:135-188`, `localSave.test.ts:247-279`, and `saveMerge.test.ts:10-99`.
7. No date/network/paid/seasonal/repeatable/random event mechanics: PASS by source grep and static data review.
8. Quality blockers: FAIL due `LocalEventSystem.test.ts:110-118` deletion-only filesystem test.

## Blockers

- Replace or remove `apps/web/src/game/systems/LocalEventSystem.test.ts:110-118`. It is a deletion-only, implementation-path test that merely verifies requested removal of `ExpeditionLocalEvents.ts`; it should not remain as unit test coverage.
