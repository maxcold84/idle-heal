# Todo 8 Gate Review: catsnsoup-inspired-progression

recommendation: APPROVE
AdversarialVerify verdict: confirmed
blockers: none

## originalIntent

Todo 8 asks for collection milestones at discovered creature counts 3, 6, 9, and 12 with one-time local rewards: shells, research, and decoration unlocks. The user-visible outcome is that Creature Dex and the discovery modal show milestone progress, claimable/claimed/locked state, and a player can claim each milestone exactly once. Claimed milestone keys must persist, duplicate discoveries/claims must not reopen or duplicate rewards, and the feature must not introduce copied Cats & Soup content, paid/gacha/seasonal/random mechanics, TS escape hatches, or oversized touched non-data/catalog files.

## desiredOutcome

In the running app, discovering enough unique creatures makes the next milestone claimable. Claiming updates currency/research and owned decorations once, rerenders the UI as claimed, persists through save parsing/merge, and never creates invalid decoration placement or duplicate ownership.

## userOutcomeReview

Confirmed. `collectionMilestones.ts:16-37` defines the requested 3/6/9/12 thresholds and local rewards. `CollectionMilestoneSystem.ts:23-35` derives readiness from `new Set(discoveredCreatureKeys).size`; `CollectionMilestoneSystem.ts:37-55` blocks already-claimed and premature claims before applying rewards; `CollectionMilestoneSystem.ts:62-70` dedupes decoration ownership and never writes placements. `CreatureDexPanel.ts:46` and `CreatureDiscoveryModal.ts:53` attach the shared milestone UI, and `CreatureDexPanel.test.ts:12-88` exercises real happy-dom DOM progress, claim, claimed, locked, and modal states.

## checkedArtifactPaths

- `.omo/plans/catsnsoup-inspired-progression.md`
- `.omo/start-work/ledger.jsonl`
- `.omo/evidence/task-8-catsnsoup-inspired-progression.txt`
- `.omo/evidence/todo-8-code-review-catsnsoup-inspired-progression.md`
- `apps/web/src/game/data/collectionMilestones.ts`
- `apps/web/src/game/systems/CollectionMilestoneSystem.ts`
- `apps/web/src/game/systems/CollectionMilestoneSystem.test.ts`
- `apps/web/src/game/systems/DiscoverySystem.ts`
- `apps/web/src/game/systems/DiscoverySystem.test.ts`
- `apps/web/src/game/systems/AquariumSystem.ts`
- `apps/web/src/game/systems/AquariumSystem.test.ts`
- `apps/web/src/game/ui/CollectionMilestoneSection.ts`
- `apps/web/src/game/ui/CreatureDexPanel.ts`
- `apps/web/src/game/ui/CreatureDexPanel.test.ts`
- `apps/web/src/game/ui/CreatureDiscoveryModal.ts`
- `apps/web/src/game/data/decorations.ts`
- `apps/web/src/game/stores/gameStore.ts`
- `apps/web/src/lib/localSave.ts`
- `apps/web/src/lib/localSave.test.ts`
- `apps/web/src/lib/saveMerge.ts`
- `apps/web/src/lib/saveMerge.test.ts`
- `apps/web/src/game/i18nCatalog.ts`
- `apps/web/src/game/i18nTypes.ts`

## exactEvidenceInspected

- Plan state: `.omo/plans/catsnsoup-inspired-progression.md:143-148` shows Todo 8 unchecked and acceptance criteria. Per user process rule, the unchecked box is expected pre-gate and not a blocker.
- Ledger state: `.omo/start-work/ledger.jsonl:73-78` records Todo 8 dispatch, executor doneclaim, premature checkbox reset, code-review completion, and this gate dispatch.
- Executor evidence: `.omo/evidence/task-8-catsnsoup-inspired-progression.txt:192-210` shows focused milestone/UI green after earlier RED failures; `:213-232` shows discovery/aquarium regression pass; `:235-323` shows full suite pass; `:326-338` shows typecheck, LOC, TS escape, and cleanup claims.
- Code review report: `.omo/evidence/todo-8-code-review-catsnsoup-inspired-progression.md:26-35` explicitly covers remove-ai-slops and programming perspectives, including overfit/slop and TS escape/LOC checks; `:112-118` covers stale_state, dirty_worktree, flaky_tests, misleading_success_output, and malformed_input.
- Milestones: `apps/web/src/game/data/collectionMilestones.ts:16-37` defines thresholds and rewards; `:41-50` provides typed lookup/key guard.
- Runtime system: `apps/web/src/game/systems/CollectionMilestoneSystem.ts:23-35` calculates progress/readiness/claimed/canClaim; `:37-55` applies one-shot reward; `:58-70` uses unique discovery count and decoration ownership dedupe.
- Exact duplicate reward assertions: `CollectionMilestoneSystem.test.ts:48-69` claims the same milestone twice and asserts first true, second false, shell coins 50, research 3, owned decoration `["kelp-lantern"]`, and one claimed key. `CreatureDexPanel.test.ts:23-38` clicks claim then claimed UI and asserts shell/research/owned decoration do not change.
- Persistence/malformed input: `localSave.ts:57-76` includes `claimedMilestoneKeys` in the schema; `:142-166` normalizes saves; `:195-198` filters/dedupes milestone keys. `localSave.test.ts:190-243` filters unknown milestone and invalid decorations; `:279-309` dedupes claimed keys, decoration ownership, and placements. `saveMerge.ts:66-70` merges filtered unique claimed keys; `saveMerge.test.ts:10-98` asserts merged claimed keys are deduped and invalid milestone/decorations filtered.
- Decoration integration: `decorations.ts:105-144` drops invalid slots, duplicate slots, duplicate placed decorations, and unowned placements. `AquariumSystem.test.ts:59-80` proves owned-only decoration unlocks do not affect passive income; `:83-129` proves invalid persisted placements do not affect income.
- UI surface: `CollectionMilestoneSection.ts:21-55` renders progress, status, reward text, and claim/claimed/locked button state; `:58-73` claims through the system. `CreatureDexPanel.ts:19-47` and `CreatureDiscoveryModal.ts:15-55` append the milestone section.

## commandsRun

- `pwd`: exit 0, confirmed `/Users/hanseunghun/cod25new/01. idle-heal`.
- `git status --short`: exit 0, broad dirty worktree observed from prior todos.
- `git diff --stat`: exit 0, broad dirty diff observed.
- `rg -n "8\\. Add collection milestones|Todo 8|collection milestones|decoration unlock" ...`: exit 0, located plan/evidence/report lines.
- `git diff --name-status`: exit 0, current tracked dirty files recorded.
- `git diff --cached --name-status`: exit 0, no staged changes.
- `npm run test -- --run src/game/systems/CollectionMilestoneSystem.test.ts src/game/ui/CreatureDexPanel.test.ts --reporter=verbose`: exit 0, 2 files/8 tests passed.
- `npm run test -- --run src/game/systems/DiscoverySystem.test.ts src/game/systems/AquariumSystem.test.ts --reporter=verbose`: exit 0, 2 files/9 tests passed.
- `npm run test -- --run --reporter=verbose`: exit 0, 17 files/78 tests passed.
- `npm run typecheck`: exit 0.
- Pure LOC scan over Todo 8 relevant/support TS files: exit 0. Largest non-data/catalog files were `localSave.ts 240`, `saveMerge.ts 218`, `i18nTypes.ts 202`, `gameStore.ts 177`; no touched non-data/catalog file exceeded 250 pure LOC. `localSave.ts` is in the warning band but not a blocker.
- Strict TS escape scan for `any`, `as any`, `as unknown`, `@ts-ignore`, `@ts-expect-error`, `enum`, empty catch: exit 1 from `rg`, no matches.
- Non-null assertion scan: exit 1 from `rg`, no matches.
- Broad proprietary/mechanics grep initially returned one false positive from `padStart`; tightened word-boundary grep for Cats & Soup, gacha, paid, seasonal, limited, pity, probability, loot, microtransaction, IAP, premium, ads: exit 1, no real matches.
- Milestone-scope random/probability/paid/seasonal/gacha grep: exit 1, no matches.
- `git status --short --untracked-files=all apps/web/node_modules apps/web/.vite-cache apps/web/.vitest-cache`: exit 0, no output.
- `test -e .omo/evidence/todo-8-gate-review-catsnsoup-inspired-progression.md`: exit 1 before writing this artifact, confirming no previous gate artifact was overwritten.

## adversarialProbes

- stale_state: PASS. Todo 8 remains unchecked in the plan, and ledger line 75 records the orchestrator restored the premature checkbox before this gate. Product code state is driven by `claimedMilestoneKeys`, not by plan/evidence state.
- dirty_worktree: PASS with watch. The worktree is broadly dirty across prior todos, but Todo 8 source, tests, plan, ledger, and evidence were inspected in place without reverting unrelated changes. Verification did not dirty node_modules/Vite/Vitest cache paths.
- flaky_tests: PASS. Focused milestone/UI tests, discovery/aquarium regressions, full Vitest, and typecheck passed in this gate run, matching executor/code-review evidence.
- misleading_success_output: PASS. I did not trust success prose alone; I inspected the implementation, exact duplicate reward assertions, save/merge malformed-input tests, current command output, and guardrail scans. Earlier RED failures in the executor evidence show the tests were not merely post-hoc always-green checks.
- malformed_input: PASS. Unknown/duplicate `claimedMilestoneKeys` are filtered/deduped at parse and merge boundaries; invalid/unowned/duplicate decoration placements are dropped before income/rendering consumers.

## removeAiSlopsAndProgrammingPass

Loaded and applied:
- `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/remove-ai-slops/SKILL.md`
- `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/SKILL.md`
- `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/references/typescript/README.md`

Direct slop/overfit review found no unresolved blocker. The new behavior tests are not deletion-only, tautological, or implementation-mirroring only: they assert observable state transitions, exact currency/research deltas, owned decoration arrays, real DOM text/buttons, disabled locked state, and parser/merge normalization. `CollectionMilestoneSection` is shared by two UI surfaces and `CollectionMilestoneSystem` is used by UI and ExpeditionSystem, so the extraction is not speculative single-use indirection. No broad defensive catch, debug leftovers, TS escape hatches, or oversized touched non-data/catalog modules were found. The code review report explicitly includes this same skill-perspective coverage, and my direct pass supports it.

## evidenceGaps

- No separate notepad path was supplied in the gate input.
- No separate manual QA matrix artifact was supplied. I treated the requested command matrix plus real DOM happy-dom tests as the applicable QA evidence for this Todo 8 scope.
- No standalone diff artifact was supplied. I inspected `git diff`, current source, and untracked files directly instead.

These gaps do not block this gate because the requested acceptance criteria are directly supported by source inspection and current automated verification.

## verdictRationale

Todo 8 is fully done. Unique discovered creatures make milestones claimable; duplicate discoveries do not count; claims apply shells, research, and decoration ownership exactly once; claimed state persists and malformed claimed keys are safe; decoration unlocks remain ownership-only and cannot create invalid placements or duplicate ownership; Dex and discovery modal expose progress/claim/claimed state through real DOM tests; no prohibited Cats & Soup/proprietary/paid/gacha/seasonal/random milestone mechanics were found; and quality gates passed.
