# Todo 7 Code Review - Aquarium Decorations

Verdict: FAIL
codeQualityStatus: BLOCK
recommendation: REQUEST_CHANGES

## Skill Perspective Check

- programming_review: Ran. Loaded `omo:programming` and its TypeScript reference before judging strictness/maintainability. No `any`, `as any`, `@ts-ignore`, `@ts-expect-error`, or non-null assertions found in the Todo 7 scope. The implementation does violate the programming perspective at the persistence boundary because a parsed save can contain a placed decoration that is not owned, so the boundary does not preserve the domain invariant that `DecorationSystem.placeDecoration` enforces.
- remove_ai_slops_review: Ran. Loaded `omo:remove-ai-slops` and reviewed production/tests for overfit, tautology, implementation mirroring, dead helpers, and unnecessary complexity. The main slop/test concern is false-confidence coverage: the passive-income test uses an unowned placed decoration, and the save parser test explicitly preserves an unowned placement, so tests miss the acceptance invariant instead of guarding it.

## Findings

### CRITICAL

None.

### HIGH

1. Unowned persisted decorations can be rendered and counted for passive income after reload.
   - `apps/web/src/lib/localSave.ts:152` filters `ownedDecorationKeys`, then `apps/web/src/lib/localSave.ts:153` normalizes `placedDecorations` independently.
   - `apps/web/src/game/data/decorations.ts:105` to `apps/web/src/game/data/decorations.ts:127` only checks valid slot/key and duplicate slot/decoration; it does not require the placed decoration to be owned.
   - `apps/web/src/game/data/progressionEconomy.ts:190` to `apps/web/src/game/data/progressionEconomy.ts:196` then counts every normalized placement for passive shells.
   - `apps/web/src/game/scenes/AquariumScene.ts:41` to `apps/web/src/game/scenes/AquariumScene.ts:42` renders every placement from state.
   - This bypasses the unowned-placement guard in `apps/web/src/game/systems/DecorationSystem.ts:102` to `apps/web/src/game/systems/DecorationSystem.ts:108` through persistence/merge input, violating the Todo 7 acceptance for unowned behavior, persistence, passive income, and rendering.
   - Test evidence currently masks this: `apps/web/src/game/systems/AquariumSystem.test.ts:60` to `apps/web/src/game/systems/AquariumSystem.test.ts:66` counts `kelp-lantern` as a placed decoration even though the owned list is `shell-arch` and `pearl-bubble`; `apps/web/src/lib/localSave.test.ts:202` to `apps/web/src/lib/localSave.test.ts:233` explicitly expects a placed `shell-arch` to survive while only `kelp-lantern` is owned.

### MEDIUM

1. `AquariumPanel.ts` is in the programming warning band and now owns several feature areas.
   - Pure LOC measured at 245 for `apps/web/src/game/ui/AquariumPanel.ts`.
   - The file now renders tank growth, decorations, local events, and milestones in one class (`apps/web/src/game/ui/AquariumPanel.ts:40` to `apps/web/src/game/ui/AquariumPanel.ts:271`).
   - This is not a Todo 7 blocker by itself, but the next UI addition will likely cross the 250 pure-LOC defect threshold. It should be split by responsibility before more aquarium/progression UI is added.

### LOW

1. Minor type precision loss in the AquariumSystem decoration facade.
   - `apps/web/src/game/systems/AquariumSystem.ts:51` returns `readonly string[]` from `getOwnedDecorationKeys()` even though `DecorationSystem.getOwnedDecorationKeys()` returns `readonly DecorationKey[]`.
   - This is not currently used in the reviewed UI path and does not block Todo 7, but it weakens the strict TypeScript contract.

## Acceptance Review

- Decoration definitions: Present in `apps/web/src/game/data/decorations.ts`, including keys, costs, allowed slots, passive values, theme, and vector render metadata.
- Purchase: Covered by `DecorationSystem.purchaseDecoration`; duplicate purchase and insufficient/invalid purchase are guarded.
- Place/remove: Owned placement, duplicate decoration rejection, occupied-slot replacement, and no-refund remove behavior are implemented in `DecorationSystem`.
- Passive income while placed only: Works for normal in-memory `DecorationSystem` state, but fails through persistence because unowned persisted placements can still count.
- Persistence: Basic round-trip is covered, duplicate/unknown slot/key normalization exists, but ownership-vs-placement consistency is missing.
- Unowned/duplicate/slot behavior: Runtime placement blocks unowned and duplicate decoration placement. Persistence does not enforce unowned placement consistency.
- Rendering behind creatures: `AquariumTank` adds a decoration layer before the creature layer and `AquariumScene` feeds `state.placedDecorations` into the tank.

## Evidence Inspected

- Read `.omo/evidence/task-7-catsnsoup-inspired-progression.txt`.
- Inspected Todo 7 files and adjacent persistence/integration paths with `git diff`, `rg`, `nl -ba`, and pure LOC checks.
- Ran focused verification:
  - `cd apps/web && npm run test -- --run src/game/systems/DecorationSystem.test.ts src/game/systems/AquariumSystem.test.ts src/game/entities/AquariumTank.test.ts src/game/ui/AquariumPanel.test.ts --reporter=verbose`
  - Result: PASS, 4 files, 14 tests.
- Ran typecheck:
  - `cd apps/web && npm run typecheck`
  - Result: PASS, `tsc --noEmit`.
- Ran full suite:
  - `cd apps/web && npm run test -- --run --reporter=verbose`
  - Result: PASS, 14 files, 55 tests.
- Checked post-verification status for `apps/web/node_modules`; no node_modules changes were reported.

## Residual Risks

- Dirty worktree contains broad Todo 1-5/shared progression changes. I reviewed Todo 7 paths plus persistence/integration points needed for acceptance, but did not approve unrelated work.
- `ExpeditionSystem.ts` remains oversized at 356 pure LOC. Per instruction, I treated it as shared integration risk and not a Todo 7 blocker because the Todo 7 behavior does not depend on changing its structure.
- Existing evidence has good focused/full/typecheck coverage, but its success claim is misleading until the unowned persisted placement case is corrected and covered.

## Blockers

- Fix persistence/merge normalization so placed decorations cannot survive unless they are owned, or otherwise make the domain rule explicit and ensure passive income/rendering cannot apply to unowned placements after reload.
- Add or correct tests so persisted/merged unowned placements are rejected or ignored, and avoid the current passive-income fixture that counts an unowned placed decoration.
