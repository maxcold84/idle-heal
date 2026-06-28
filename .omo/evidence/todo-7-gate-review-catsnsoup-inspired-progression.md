# Todo 7 Gate Review - Catsnsoup Aquarium Decorations

recommendation: APPROVE
AdversarialVerify: confirmed
blockers: None

## originalIntent

Todo 7 in `.omo/plans/catsnsoup-inspired-progression.md` asks for aquarium decoration data, purchase, placement, and rendering. The expected user-visible result is a local aquarium decoration loop: static decoration definitions, shell purchase once per decoration, persisted ownership and placement, placement-limited passive shell income, no-refund removal that preserves ownership, valid reload/merge behavior, and Pixi rendering of placed decorations.

## desiredOutcome

- Purchase spends shells exactly once and stores ownership.
- Placement is allowed only for owned decorations in allowed slots, stores one visible slot, and rejects duplicate decoration placement.
- Passive shell/sec changes only while a valid decoration is placed.
- Remove clears placement, preserves ownership, and gives no refund.
- Reload and save merge preserve valid ownership/placement.
- Parse and merge boundaries drop unowned placements and owned placements in disallowed slots.
- Invalid persisted or merged placements cannot reach passive income or rendering.
- No TypeScript escape hatches and no non-data/catalog reviewed file exceeds 250 pure LOC.

## userOutcomeReview

Confirmed. Current source and tests support the Todo 7 outcome from the user's perspective. `DecorationSystem` enforces purchase, ownership, placement, duplicate, allowed-slot, and no-refund removal behavior. `localSave` and `saveMerge` route placements through ownership and allowed-slot normalization before the state can be hydrated or merged. `AquariumSystem` computes passive income from placed decorations, and `AquariumTank` renders placed decorations in a layer behind creatures. The aquarium panel exposes decoration purchase/place/remove actions.

The plan checkbox itself is still unchecked in `.omo/plans/catsnsoup-inspired-progression.md`; I treated this gate as a completion verdict only and did not edit the plan.

## checkedArtifactPaths

- `.omo/plans/catsnsoup-inspired-progression.md`
- `.omo/evidence/task-7-catsnsoup-inspired-progression.txt`
- `.omo/evidence/todo-7-code-review-catsnsoup-inspired-progression.md`
- `.omo/evidence/task-7-remediation-catsnsoup-inspired-progression.txt`
- `.omo/evidence/todo-7-code-review-after-remediation-catsnsoup-inspired-progression.md`
- `.omo/evidence/task-7-invalid-slot-remediation-catsnsoup-inspired-progression.txt`
- `.omo/evidence/todo-7-code-review-after-invalid-slot-remediation-catsnsoup-inspired-progression.md`
- `apps/web/src/game/data/decorations.ts`
- `apps/web/src/game/systems/DecorationSystem.ts`
- `apps/web/src/game/systems/DecorationSystem.test.ts`
- `apps/web/src/game/systems/AquariumSystem.ts`
- `apps/web/src/game/systems/AquariumSystem.test.ts`
- `apps/web/src/game/entities/AquariumTank.ts`
- `apps/web/src/game/entities/AquariumTank.test.ts`
- `apps/web/src/lib/localSave.ts`
- `apps/web/src/lib/saveMerge.ts`
- `apps/web/src/lib/localSave.test.ts`
- `apps/web/src/lib/saveMerge.test.ts`
- `apps/web/src/game/stores/gameStore.ts`
- `apps/web/src/game/data/progressionEconomy.ts`
- `apps/web/src/game/scenes/AquariumScene.ts`
- `apps/web/src/game/ui/AquariumPanel.ts`
- `apps/web/src/game/ui/AquariumPanel.test.ts`

## directEvidence

- Decoration data exists with cost, theme, passive bonus, allowed slots, and vector metadata in `decorations.ts:36-85`.
- Runtime placement guard checks known slot/key, ownership, allowed slot, and duplicate decoration placement in `DecorationSystem.ts:51-69` and `DecorationSystem.ts:97-109`.
- Purchase spends current shells once and refuses duplicate purchase in `DecorationSystem.ts:28-49`, covered by `DecorationSystem.test.ts:7-21`.
- Remove clears placement only and preserves ownership/currency in `DecorationSystem.ts:72-86`, covered by `DecorationSystem.test.ts:36-57` and `DecorationSystem.test.ts:80-100`.
- Parse boundary normalizes owned decorations before placements in `localSave.ts:142-157`.
- Shared placement normalizer rejects unknown slot/key, disallowed slot, duplicate slot, and duplicate decoration in `decorations.ts:105-132`; ownership filtering occurs in `decorations.ts:134-143`.
- Merge boundary unions filtered ownership before normalizing placements in `saveMerge.ts:40-65` and `saveMerge.ts:217-223`.
- Passive income consumes `state.placedDecorations` via `AquariumSystem.ts:19-29` and `progressionEconomy.ts:196-202`; parse/merge tests now prove invalid persisted/merged placements are removed before this consumer.
- Rendering consumes `state.placedDecorations` in `AquariumScene.ts:37-43`; `AquariumTank.ts:34-43` adds the decoration layer before creatures, and `AquariumTank.ts:74-97` renders placement graphics.
- UI purchase/place/remove actions are present in `AquariumPanel.ts:76-139` and `AquariumPanel.ts:228-243`.

## skillAndSlopReview

Consulted `omo:remove-ai-slops` and `omo:programming` with the TypeScript reference before approval. The final code review report explicitly includes both skill perspectives and overfit/slop criteria in `.omo/evidence/todo-7-code-review-after-invalid-slot-remediation-catsnsoup-inspired-progression.md`.

Direct slop pass:
- No deletion-only or tautological tests found. The parse/merge invalid-placement tests pin real boundary bugs and assert resulting behavior, not just that code was removed.
- No implementation-mirroring blocker found. Tests verify observable parsed/merged state, passive income, and render-layer behavior.
- No unnecessary production abstraction found in the Todo 7 scope. The shared normalizer is justified because both parse and merge boundaries need the same invariant.
- No TypeScript escape hatches found by `rg` or the no-excuse scan.
- LOC warning band remains: `localSave.ts` 240, `localSave.test.ts` 248, `AquariumPanel.ts` 245 pure LOC. No reviewed non-data/catalog file breaches >250 pure LOC.

## adversarialProbes

- malformed_input: PASS. Corrupt JSON and schema-invalid saves are still rejected by `localSave.test.ts:88-112`. Unknown decoration keys, unknown slots, unowned placements, and owned/disallowed-slot placements are dropped by parse tests at `localSave.test.ts:190-236`, merge tests at `saveMerge.test.ts:100-168`, and source guards at `decorations.ts:105-143`.
- stale_state: PASS. Merge uses newer-save ordering but unions valid ownership first, then normalizes all placement candidates through ownership and allowed-slot checks (`saveMerge.ts:40-65`, `saveMerge.ts:217-223`). Stale unowned/disallowed placements cannot survive merge.
- dirty_worktree: WATCH. `git status --short --untracked-files=all` shows broad unrelated dirty state across earlier todos and docs. This approval is scoped to Todo 7 artifacts and reviewed paths only.
- flaky_tests: PASS. Focused Todo 7 verification ran twice and passed both times; the full Vitest suite also passed once in this gate.
- misleading_success_output: PASS. Earlier evidence contained real false-positive success around unowned and disallowed slots; I did not rely on it. I inspected current source/tests, prior review/remediation artifacts, and reran focused/full/typecheck/no-excuse commands.

## commandsRun

- `sed -n '1,240p' /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/remove-ai-slops/SKILL.md` - status 0.
- `sed -n '1,260p' /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/SKILL.md` - status 0.
- `sed -n '1,260p' /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/references/typescript/README.md` - status 0.
- `sed -n '1,220p' .omo/plans/catsnsoup-inspired-progression.md` - status 0.
- `git status --short --untracked-files=all` - status 0; dirty worktree observed.
- `git diff --stat` - status 0.
- `git diff -- <reviewed Todo 7 files>` - status 0.
- `sed -n '1,260p'` on all six requested Todo 7 evidence/review artifacts - status 0.
- `nl -ba` on reviewed source/test paths listed above - status 0.
- `npm run test -- --run src/game/systems/DecorationSystem.test.ts src/game/systems/AquariumSystem.test.ts src/game/entities/AquariumTank.test.ts src/lib/localSave.test.ts src/lib/saveMerge.test.ts --reporter=verbose` from `apps/web` - status 0; 5 files passed, 28 tests passed.
- `npm run test -- --run --reporter=verbose` from `apps/web` - status 0; 14 files passed, 66 tests passed.
- `npm run typecheck` from `apps/web` - status 0; `tsc --noEmit` completed with no diagnostics.
- `rg -n "as any|: any|@ts-ignore|@ts-expect-error|[^[:alnum:]_]![\).,;\]\}]" <reviewed files>` - status 1; no matches.
- Pure LOC `awk '!/^[[:space:]]*$/ && !/^[[:space:]]*(\/\/|#|--)/' <file> | wc -l` over 13 reviewed files - status 0; max non-data reviewed file was `localSave.test.ts` at 248.
- `git diff --check -- <reviewed files>` - status 0.
- `NODE_PATH='/Users/hanseunghun/cod25new/01. idle-heal/apps/web/node_modules' bun run '/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/scripts/typescript/check-no-excuse-rules.ts' <reviewed files>` - status 0; no violations in 13 files.
- Repeat focused Todo 7 test command - status 0; 5 files passed, 28 tests passed.
- `rg --files -g 'AGENTS.md' -g '!node_modules'` - status 0; found `AGENTS.md`.
- `test -e AGENTS.md && nl -ba AGENTS.md || true` - status 0; file had no visible content.
- `test -e .omo/evidence/todo-7-gate-review-catsnsoup-inspired-progression.md && nl -ba ... || true` - status 0 before artifact creation; no prior artifact content.

## evidenceGaps

No blocking evidence gaps found for Todo 7. I did not run browser screenshot or pixel QA in this gate; Todo 7's requested verification commands were unit/full Vitest and typecheck, and rendering is covered by Pixi display-tree tests. Full browser QA is reserved for Todo 12 in the plan.

## finalDecision

APPROVE. AdversarialVerify verdict: confirmed.
