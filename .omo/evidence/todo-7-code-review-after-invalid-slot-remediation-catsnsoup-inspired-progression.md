# Todo 7 Code Review After Invalid-Slot Remediation - Aquarium Decorations

Final verdict: PASS
codeQualityStatus: WATCH
recommendation: APPROVE
reportPath: `.omo/evidence/todo-7-code-review-after-invalid-slot-remediation-catsnsoup-inspired-progression.md`
blockers: None

## Skill Perspective Check

- `omo:remove-ai-slops`: Ran. Loaded `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/remove-ai-slops/SKILL.md` before judging tests and production maintainability. I found no deletion-only tests, tautological tests, implementation-constant-only assertions, or unnecessary production parsing beyond the required save boundary. The invalid-slot tests are behavior regressions for a real persistence bypass, not removal-only false confidence.
- `omo:programming`: Ran. Loaded `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/SKILL.md`, `references/typescript/README.md`, and `references/code-smells.md`. TypeScript no-excuse scan passed. No `any`, `as any`, `@ts-ignore`, `@ts-expect-error`, non-null assertion, or new >250 pure-LOC breach was found in the reviewed Todo 7 files. `localSave.test.ts` remains close to the 250 pure-LOC threshold at 248, so status is WATCH rather than CLEAR.

## Findings

### CRITICAL

None.

### HIGH

None.

### MEDIUM

None.

### LOW

1. Dirty worktree limits the review to scoped approval only.
   - `git status --short --untracked-files=all` shows broad unrelated modified/untracked files outside Todo 7. I did not revert or edit them.
   - Scoped Todo 7 files are dirty as expected: `apps/web/src/game/data/decorations.ts`, `apps/web/src/lib/localSave.ts`, `apps/web/src/lib/saveMerge.ts`, `apps/web/src/lib/localSave.test.ts`, `apps/web/src/lib/saveMerge.test.ts`, `apps/web/src/game/systems/AquariumSystem.ts`, `apps/web/src/game/systems/AquariumSystem.test.ts`, `apps/web/src/game/entities/AquariumTank.ts`, and `apps/web/src/game/entities/AquariumTank.test.ts`.

2. Two reviewed files are near the programming threshold.
   - Pure LOC: `apps/web/src/lib/localSave.ts` 240 and `apps/web/src/lib/localSave.test.ts` 248.
   - This is not a breach, but the next persistence/test addition should split responsibilities before crossing 250 pure LOC.

## Prior Blocker Recheck

PASS: unowned placed decorations are dropped at parse and merge boundaries.

- Parse: `apps/web/src/lib/localSave.ts:142-157` normalizes `ownedDecorationKeys` first, then calls `normalizeOwnedDecorationPlacements`.
- Merge: `apps/web/src/lib/saveMerge.ts:40-65` builds merged owned decorations before merging placements, and `apps/web/src/lib/saveMerge.ts:217-223` routes placements through the same ownership normalizer.
- Shared guard: `apps/web/src/game/data/decorations.ts:134-143` filters placements to owned decoration keys before normalizing.
- Regression coverage: `apps/web/src/lib/localSave.test.ts:190-236`, `apps/web/src/lib/saveMerge.test.ts:100-133`, `apps/web/src/game/systems/AquariumSystem.test.ts:83-105`, and `apps/web/src/game/entities/AquariumTank.test.ts:55-79`.

PASS: owned decorations in disallowed slots are dropped at parse and merge boundaries.

- Decoration allowed-slot data is explicit at `apps/web/src/game/data/decorations.ts:36-85`.
- Shared normalizer rejects valid known keys in disallowed slots at `apps/web/src/game/data/decorations.ts:105-131`, especially `apps/web/src/game/data/decorations.ts:116-119`.
- Parse and merge both depend on that shared normalizer through the paths above.
- Regression coverage: `apps/web/src/lib/localSave.test.ts:190-236`, `apps/web/src/lib/saveMerge.test.ts:135-168`, `apps/web/src/game/systems/AquariumSystem.test.ts:107-129`, and `apps/web/src/game/entities/AquariumTank.test.ts:81-105`.

## Acceptance Review

- Invalid persisted/merged placements cannot reach passive income or rendering through normal save/merge ingress. Parse/merge remove unowned and disallowed placements before consumers; passive income reads `state.placedDecorations` at `apps/web/src/game/data/progressionEconomy.ts:196-202` and `apps/web/src/game/systems/AquariumSystem.ts:19-29`, while rendering reads it at `apps/web/src/game/scenes/AquariumScene.ts:37-43` and `apps/web/src/game/entities/AquariumTank.ts:74-97`.
- Valid owned placements in allowed slots still persist and render. Runtime placement guard is `apps/web/src/game/systems/DecorationSystem.ts:51-69` and `apps/web/src/game/systems/DecorationSystem.ts:97-109`; reload preservation is covered at `apps/web/src/game/systems/DecorationSystem.test.ts:102-121`; render order is covered at `apps/web/src/game/entities/AquariumTank.test.ts:32-53`.
- Valid placed decorations still contribute passive bonus only while placed and removal preserves ownership/no refund. Covered at `apps/web/src/game/systems/DecorationSystem.test.ts:36-57` and `apps/web/src/game/systems/DecorationSystem.test.ts:80-99`, with full-suite confirmation.
- No new quality threshold breach or TypeScript escape was found in the reviewed Todo 7 files.

## Commands Run

- `cat /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/remove-ai-slops/SKILL.md` - status 0.
- `cat /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/SKILL.md` - status 0.
- `cat /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/references/typescript/README.md` - status 0.
- `cat /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/references/code-smells.md` - status 0.
- `git status --short` - status 0; broad dirty worktree observed.
- `git diff --stat` - status 0.
- `git diff -- <reviewed Todo 7 files>` - status 0.
- `nl -ba` on prior review/remediation evidence, plan, and reviewed source/test files - status 0 for inspected files.
- `npm run test -- --run src/lib/localSave.test.ts src/lib/saveMerge.test.ts src/game/systems/AquariumSystem.test.ts src/game/entities/AquariumTank.test.ts --reporter=verbose` from `apps/web` - status 0; 4 test files passed, 22 tests passed.
- `npm run test -- --run --reporter=verbose` from `apps/web` - status 0; 14 test files passed, 66 tests passed.
- `npm run typecheck` from `apps/web` - status 0; `tsc --noEmit` completed without diagnostics.
- `rg -n "as any|: any|@ts-ignore|@ts-expect-error|[^\\w]![\\).,;\\]\\}]" <reviewed Todo 7 files>` - status 1; no matches.
- `NODE_PATH='/Users/hanseunghun/cod25new/01. idle-heal/apps/web/node_modules' bun run '/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/scripts/typescript/check-no-excuse-rules.ts' <reviewed Todo 7 files>` - status 0; no violations in 9 files.
- Pure LOC `awk` audit - status 0; `decorations.ts` 129, `localSave.ts` 240, `saveMerge.ts` 218, `localSave.test.ts` 248, `saveMerge.test.ts` 150, `AquariumSystem.ts` 85, `AquariumSystem.test.ts` 96, `AquariumTank.ts` 180, `AquariumTank.test.ts` 82.
- `git status --short --untracked-files=all <reviewed Todo 7 files and evidence>` - status 0; scoped dirty files listed.
- `git diff --check -- <reviewed Todo 7 files>` - status 0.
- `git status --short --untracked-files=all apps/web/node_modules` - status 0; empty output.
- `test -e .omo/evidence/todo-7-code-review-after-invalid-slot-remediation-catsnsoup-inspired-progression.md` - status 1 before artifact creation; expected absent.

## Adversarial Checks

- malformed_input: PASS. Corrupt JSON and schema-invalid saves remain rejected. Unknown slots/keys, unowned placements, and known owned decorations in disallowed valid slots are dropped at the parse boundary and covered by tests.
- stale_state: PASS. Merge unions valid ownership first, then normalizes placement candidates through ownership and allowed-slot checks, so stale unowned or stale disallowed placements cannot survive into merged state.
- dirty_worktree: WATCH. The worktree contains broad unrelated dirty state. This review approves only the scoped Todo 7 remediation behavior inspected above.
- flaky_tests: PASS. Focused and full Vitest runs both exited 0 during this re-review; prior remediation evidence also reported final green focused/full/typecheck runs. No flake was observed.
- misleading_success_output: PASS. I did not rely on evidence text alone; source lines, tests, no-excuse scan, typecheck, focused tests, and full tests were independently inspected or rerun.

## Final Decision

PASS. Both prior Todo 7 blockers are fixed, acceptance criteria still hold for purchase/place/passive/render/remove/reload behavior, and no blocking quality issue remains.
