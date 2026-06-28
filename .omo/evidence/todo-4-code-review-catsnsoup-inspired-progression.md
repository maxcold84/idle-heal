# Todo 4 Code Review: Cat Growth And Affection

Verdict: FAIL

codeQualityStatus: BLOCK
recommendation: REQUEST_CHANGES

## Skill-Perspective Check

- `programming` perspective: Ran by reading `omo:programming` and the TypeScript reference. The bundled `check-no-excuse-rules.ts` could not run because Bun resolved `typescript` from the skill cache instead of `apps/web/node_modules`; manual scans plus `tsc --noEmit` were used instead.
- `remove-ai-slops` perspective: Ran by reading `omo:remove-ai-slops` and applying its dead-code, needless-abstraction, implementation-mirroring test, and oversized-file criteria.
- Programming verdict: No `any`, `as any`, `@ts-ignore`, `@ts-expect-error`, non-null assertion, or oversized Todo 4-owned file found in the scoped Todo 4 files. `tsc --noEmit` passes.
- Remove-ai-slops verdict: Violated. The diff leaves dead/duplicated production helpers and a helper-only test that does not cover the production expedition-affection path.

## CRITICAL

None.

## HIGH

1. `CatProgressSystem.grantExpeditionAffection` is production-dead, but its cap test is treated as Todo 4 affection coverage.
   - Code: `apps/web/src/game/systems/CatProgressSystem.ts:89`
   - Test: `apps/web/src/game/systems/CatProgressSystem.test.ts:109`
   - Actual production path: `apps/web/src/game/systems/ExpeditionSystem.ts:132`, `apps/web/src/game/systems/ExpeditionSystem.ts:375`
   - The focused Todo 4 test proves the unused `CatProgressSystem` method caps affection, while completed expeditions use a separate private helper in `ExpeditionSystem`. The integration test only checks default `0 + 3` affection at `apps/web/src/game/systems/ExpeditionSystem.test.ts:22`, not the `100` cap. This creates false confidence: the tested cap path can pass while the real expedition completion cap drifts or regresses.

2. Cat training formulas have unused duplicate sources of truth.
   - Duplicate public helpers: `apps/web/src/game/data/progressionEconomy.ts:127`, `apps/web/src/game/data/progressionEconomy.ts:131`
   - Active implementation: `apps/web/src/game/systems/CatProgressSystem.ts:103`, `apps/web/src/game/systems/CatProgressSystem.ts:129`
   - `getCatTrainingCost` and `getCatTrainingResult` are not used by the Todo 4 system or tests, while `CatProgressSystem` independently implements the same cost and state transition. This violates the remove-ai-slops no-dead-helpers/no-needless-abstraction criteria and makes future economy changes easy to apply to one path but not the other.

## MEDIUM

1. Red evidence is summarized rather than raw.
   - Evidence file: `.omo/evidence/task-4-catsnsoup-inspired-progression.txt`
   - The artifact includes raw focused green output, but the red proof is only a prose summary of missing module/buttons. It is plausible, but not independently replayable from the artifact.

## LOW

1. Shared integration files contain unused local bindings not caught by project gates.
   - `apps/web/src/game/systems/EconomySystem.ts:36`
   - `apps/web/src/game/systems/ExpeditionSystem.ts:303`
   - `tsconfig.json` does not enable `noUnusedLocals`, so these are not compiler failures. They are outside the listed Todo 4 files but relevant shared-file hygiene.

## Acceptance Review

- Costs: Implemented for level 1 and cap behavior in `CatProgressSystem`, but duplicated with unused `progressionEconomy` helpers.
- Caps: Level cap is tested in the focused system and panel tests. Expedition affection cap is only tested on an unused helper path.
- Affection: Training grants `5`; production expedition completion grants `3`; integration coverage exists for default expedition gain.
- Effective bonus: Covered by `CatProgressSystem.test.ts`; discovery/depth/research progression helpers are wired into shared systems.
- Panel: Renders level, affection, bonus preview, cost, disabled insufficient-research action, and disabled max-level action.
- Persistence: `catProgress` is persisted through `persistedFromState` and parsed by `parsePersistedGameState`; focused persistence test passes.
- No-op cases: Insufficient research and level cap are tested. `notOwned` is implemented but not directly tested.

## Evidence Inspected

- `.omo/evidence/task-4-catsnsoup-inspired-progression.txt`
- `apps/web/src/game/systems/CatProgressSystem.ts`
- `apps/web/src/game/systems/CatProgressSystem.test.ts`
- `apps/web/src/game/ui/CatCollectionPanel.ts`
- `apps/web/src/game/ui/CatCollectionPanel.test.ts`
- `apps/web/src/game/data/progressionEconomy.ts`
- `apps/web/src/game/i18nTypes.ts`
- `apps/web/src/game/i18nCatalog.ts`
- `apps/web/src/game/systems/EconomySystem.test.ts`
- Shared integration checks: `apps/web/src/game/stores/gameStore.ts`, `apps/web/src/lib/localSave.ts`, `apps/web/src/game/systems/EconomySystem.ts`, `apps/web/src/game/systems/ExpeditionSystem.ts`, `apps/web/src/game/systems/ExpeditionSystem.test.ts`

## Verification Run

- `npm run test -- --run src/game/systems/CatProgressSystem.test.ts src/game/ui/CatCollectionPanel.test.ts --reporter=verbose`
  - PASS: 2 files, 9 tests.
- `npm run typecheck`
  - PASS: `tsc --noEmit`.
- `npm run test -- --run --reporter=verbose`
  - PASS: 14 files, 55 tests.
- `git status --short --untracked-files=all apps/web/node_modules`
  - PASS: no output.
- `git diff --check`
  - PASS: no whitespace errors.
- LOC check:
  - `CatProgressSystem.ts`: 138 pure LOC
  - `CatProgressSystem.test.ts`: 110 pure LOC
  - `CatCollectionPanel.ts`: 76 pure LOC
  - `CatCollectionPanel.test.ts`: 67 pure LOC
  - `progressionEconomy.ts`: 214 pure LOC
  - `i18nTypes.ts`: 194 pure LOC
  - `i18nCatalog.ts`: 144 pure LOC
  - `EconomySystem.test.ts`: 70 pure LOC

## Residual Risks

- The worktree contains concurrent Todo 5/7 changes in shared files, so the green full suite is necessary but not enough to attribute every shared-file behavior to Todo 4.
- No lint gate exists in `package.json`; unused locals and dead helpers require manual review until a linter or `noUnusedLocals` gate is added.

## Blockers

1. Wire expedition affection through a single production path, or remove the unused `CatProgressSystem.grantExpeditionAffection`; move the `100` cap test to the real expedition completion path.
2. Consolidate cat training cost/state transition formulas so Todo 4 has one source of truth; either use the `progressionEconomy` helpers from `CatProgressSystem` or delete the unused helpers.
