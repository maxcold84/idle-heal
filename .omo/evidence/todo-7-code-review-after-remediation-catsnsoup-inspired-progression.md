# Todo 7 Code Review After Remediation - Aquarium Decorations

Verdict: FAIL
codeQualityStatus: BLOCK
recommendation: REQUEST_CHANGES
reportPath: `.omo/evidence/todo-7-code-review-after-remediation-catsnsoup-inspired-progression.md`

## Skill Perspective Check

- `omo:remove-ai-slops`: Ran. Loaded `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/remove-ai-slops/SKILL.md` before judging test relevance and production complexity. The prior unowned-placement regression tests are legitimate because they pin a real persistence-boundary bug. The diff still violates this perspective through false-confidence fixtures: tests preserve/count placements in slots that the decoration catalog disallows, so malformed persisted state can bypass runtime placement validation.
- `omo:programming`: Ran. Loaded `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/SKILL.md` and `references/typescript/README.md`. Typecheck and the no-excuse scan pass, but the boundary invariant is incomplete: save parsing and merging parse ownership, key, slot, and duplicate constraints, but not the decoration-slot relationship already enforced by the runtime guard.

## Findings

### CRITICAL

None.

### HIGH

1. Persisted/merged placements can still bypass a runtime decoration guard via disallowed slots.
   - Runtime placement enforces both ownership and allowed slot: `apps/web/src/game/systems/DecorationSystem.ts:102-106`.
   - Decoration definitions restrict slots, for example `kelp-lantern` only allows `backLeft`/`backRight` at `apps/web/src/game/data/decorations.ts:43`, `shell-arch` only allows `backLeft`/`backRight` at `apps/web/src/game/data/decorations.ts:59`, and `pearl-bubble` only allows `frontLeft`/`frontRight` at `apps/web/src/game/data/decorations.ts:75`.
   - The save-boundary normalizer only checks known slot, known key, ownership, duplicate slots, and duplicate decorations. It never checks `getDecoration(decorationKey).allowedSlots.includes(slot)`: `apps/web/src/game/data/decorations.ts:130-139`.
   - Parse and merge both rely on that incomplete normalizer: `apps/web/src/lib/localSave.ts:153-157` and `apps/web/src/lib/saveMerge.ts:217-223`.
   - Any surviving malformed placement then counts for passive income and rendering: `apps/web/src/game/data/progressionEconomy.ts:196-202`, `apps/web/src/game/systems/AquariumSystem.ts:24-29`, `apps/web/src/game/scenes/AquariumScene.ts:41-42`, and `apps/web/src/game/entities/AquariumTank.ts:86-94`.
   - This is the same bypass class as the prior blocker, but with the allowed-slot half of the runtime guard instead of the ownership half. Todo 7 required decoration definitions with allowed slots and placement semantics; malformed persisted saves should not preserve impossible placements that runtime placement would reject.

### MEDIUM

1. Some tests encode the disallowed-slot bug as expected behavior.
   - `apps/web/src/game/systems/AquariumSystem.test.ts:64-67` counts `kelp-lantern` in `frontLeft`, but `kelp-lantern` is back-slot only.
   - `apps/web/src/lib/saveMerge.test.ts:55-58` feeds `pearl-bubble` in `backLeft`, and `apps/web/src/lib/saveMerge.test.ts:90-93` expects that invalid placement to survive.
   - This weakens the remediation evidence because the suite can pass while accepting malformed states that bypass runtime placement validation.

### LOW

1. Minor type precision loss remains in the aquarium facade.
   - `apps/web/src/game/systems/AquariumSystem.ts:51-52` returns `readonly string[]` for owned decoration keys even though the delegated system returns `readonly DecorationKey[]`. This did not affect the reviewed behavior, but it weakens the TypeScript contract.

2. Two reviewed files are close to the 250 pure-LOC warning threshold.
   - Pure LOC measured: `apps/web/src/lib/localSave.ts` 240, `apps/web/src/lib/localSave.test.ts` 248. They are not oversized yet, but the next persistence addition should split responsibilities or tests before crossing the programming skill threshold.

## Prior Failure Check

- Ownership filtering is fixed at the parse boundary. `apps/web/src/lib/localSave.ts:142-157` normalizes owned decoration keys first, then filters placements through `normalizeOwnedDecorationPlacements`.
- Ownership filtering is fixed at the merge boundary. `apps/web/src/lib/saveMerge.ts:40-65` unions filtered ownership first, then passes the merged ownership set into `mergeDecorationPlacements`.
- Stale same-slot ownership recovery is covered. `apps/web/src/lib/localSave.test.ts:190-236` places an unowned `shell-arch` before an owned `kelp-lantern` in the same slot and expects the owned placement to survive.
- Merge ownership recovery is covered. `apps/web/src/lib/saveMerge.test.ts:102-134` drops unowned `shell-arch` placements while preserving placements backed by merged ownership.
- Passive income after unowned parse filtering is covered at `apps/web/src/game/systems/AquariumSystem.test.ts:83-104`.
- Rendering after unowned parse filtering is covered at `apps/web/src/game/entities/AquariumTank.test.ts:55-79`.

Conclusion: the exact prior unowned-placement blocker is remediated, but the broader save-boundary guard is still incomplete for malformed allowed-slot state.

## Todo 7 Acceptance Review

- Decoration data: Present in `apps/web/src/game/data/decorations.ts:36-85`, including key, name, theme, cost, passive bonus, allowed slots, and vector render metadata.
- Purchase spends shells once: Implemented at `apps/web/src/game/systems/DecorationSystem.ts:28-48`; covered by `apps/web/src/game/systems/DecorationSystem.test.ts:7-20`.
- Placement one visible slot: Runtime placement stores one slot and replaces occupied slot at `apps/web/src/game/systems/DecorationSystem.ts:51-69`; covered by `apps/web/src/game/systems/DecorationSystem.test.ts:80-99`. Save/merge can still preserve disallowed slots.
- Passive shell/sec only while placed: Runtime covered by `apps/web/src/game/systems/DecorationSystem.test.ts:36-57`; calculation is `apps/web/src/game/data/progressionEconomy.ts:196-202`.
- Remove keeps ownership/no refund: Implemented at `apps/web/src/game/systems/DecorationSystem.ts:72-86`; covered by `apps/web/src/game/systems/DecorationSystem.test.ts:36-57` and `apps/web/src/game/systems/DecorationSystem.test.ts:80-99`.
- Reload preserves valid ownership/placement: Covered by `apps/web/src/game/systems/DecorationSystem.test.ts:102-121`.
- Rendering behind creatures: Implemented at `apps/web/src/game/entities/AquariumTank.ts:34-43` and `apps/web/src/game/entities/AquariumTank.ts:86-97`; covered by `apps/web/src/game/entities/AquariumTank.test.ts:32-53`.

Acceptance status: FAIL because malformed persisted/merged placements can violate allowed-slot placement constraints and still count/render.

## Commands Run

- `cat /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/remove-ai-slops/SKILL.md` - status 0.
- `cat /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/SKILL.md` - status 0.
- `cat /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/references/typescript/README.md` - status 0.
- `cat AGENTS.md` - status 0; file had no visible content.
- `rg --files -g 'AGENTS.md' -g 'package.json' -g 'vitest.config.*' -g 'vite.config.*' -g 'tsconfig*.json' -g '.omo/**'` - status 0.
- `env GIT_OPTIONAL_LOCKS=0 git status --short --untracked-files=all` - status 0; worktree is dirty with broad in-scope and out-of-scope changes.
- `nl -ba .omo/plans/catsnsoup-inspired-progression.md` - status 0; output truncated by tool, so Todo 7 lines were re-read with awk.
- `awk 'NR>=130 && NR<=141 ...' .omo/plans/catsnsoup-inspired-progression.md` - status 0.
- `nl -ba .omo/evidence/todo-7-code-review-catsnsoup-inspired-progression.md` - status 0.
- `nl -ba .omo/evidence/task-7-catsnsoup-inspired-progression.txt` - status 0.
- `nl -ba .omo/evidence/task-7-remediation-catsnsoup-inspired-progression.txt` - status 0.
- `nl -ba` on reviewed source and test files - status 0 for each inspected file.
- `npm run test -- --run src/game/systems/DecorationSystem.test.ts src/game/systems/AquariumSystem.test.ts src/game/entities/AquariumTank.test.ts src/lib/localSave.test.ts src/lib/saveMerge.test.ts --reporter=verbose` from `apps/web` - status 0, 5 files passed, 25 tests passed.
- `npm run test -- --run --reporter=verbose` from `apps/web` - status 0, 14 files passed, 63 tests passed.
- `npm run typecheck` from `apps/web` - status 0.
- `env GIT_OPTIONAL_LOCKS=0 git diff --name-status -- <reviewed files>` - status 0.
- `env GIT_OPTIONAL_LOCKS=0 git ls-files --others --exclude-standard -- <reviewed files>` - status 0.
- `rg -n "as any|: any|@ts-ignore|@ts-expect-error|!\\)" <reviewed files>` - status 1, no matches.
- `wc -l <reviewed files>` - status 0.
- `awk ... <reviewed files>` pure LOC audit - status 0.
- `NODE_PATH=/Users/.../01. idle-heal/apps/web/node_modules bun run .../check-no-excuse-rules.ts <reviewed files>` - status 127 due unquoted workspace path containing a space.
- `NODE_PATH='/Users/hanseunghun/cod25new/01. idle-heal/apps/web/node_modules' bun run .../check-no-excuse-rules.ts <reviewed files>` - status 0, no violations in 11 files.

## Adversarial Checks

- malformed_input: PARTIAL FAIL. Corrupt JSON and schema-invalid saves are still rejected by `apps/web/src/lib/localSave.test.ts:88-112`; unknown/unowned decoration keys are filtered by `apps/web/src/lib/localSave.test.ts:190-236`. However, known owned decorations in disallowed slots are still parsed/merged and can count/render.
- stale_state: PARTIAL FAIL. Stale unowned placements no longer shadow owned placements, but stale disallowed-slot placements can survive because normalization lacks the decoration-slot relationship check.
- dirty_worktree: WATCH. The worktree contains many unrelated modified/untracked files. I did not revert or edit them. This review inspected current source lines and reran tests locally; it does not approve unrelated dirty work.
- flaky_tests: WATCH. Focused and full Vitest runs both exited 0 quickly. No test flake was observed, but the relevant malformed-slot case is not covered.
- misleading_success_output: FAIL. The remediation evidence reports green focused/full/typecheck runs, and my reruns agree on command status. The success output is still incomplete because the tests preserve invalid slot placements and miss the remaining runtime-guard bypass.

## Blockers

- Update save parsing and save merging so `placedDecorations` survive only when the decoration is owned and the slot is allowed by that decoration definition.
- Replace invalid-slot fixtures in passive-income and merge tests with valid placements, and add parse/merge regressions proving disallowed-slot placements are dropped before passive income or rendering.
