# Code Quality Review: catsnsoup-inspired-progression

codeQualityStatus: WATCH
recommendation: APPROVE
verdict: PASS
confidence: HIGH
blockers: []

## Scope Reviewed

- Current tracked diff via `git diff --name-only` and `git diff --stat`.
- Current dirty/untracked state via `git status --short --untracked-files=all`.
- Plan: `.omo/plans/catsnsoup-inspired-progression.md`.
- Final evidence:
  - `.omo/evidence/final-verification-catsnsoup-inspired-progression.md`
  - `.omo/evidence/final-wave-f1-f3-gate-review-catsnsoup-inspired-progression.md`
  - `.omo/evidence/todo-12-final-gate-review-catsnsoup-inspired-progression.md`
  - final typecheck/build/test/browser transcripts.
- Core source:
  - `apps/web/src/game/data/*.ts`
  - `apps/web/src/game/systems/*.ts` and `*.test.ts`
  - `apps/web/src/game/ui/*.ts` and `*.css`
  - `apps/web/src/game/stores/gameStore.ts`
  - `apps/web/src/lib/localSave.ts`, `apps/web/src/lib/saveMerge.ts`, and tests
  - `apps/web/e2e/*.spec.ts`, `apps/web/playwright.config.ts`, `apps/web/vite.config.ts`
  - updated docs under `docs/`

## Skill Perspective Check

Ran: YES.

- Loaded and applied `omo:programming` plus the TypeScript reference and code-smell reference.
- Loaded and applied `omo:remove-ai-slops`.
- Result: no CRITICAL/HIGH violation found. The diff has WATCH-level issues against these perspectives:
  - `programming`: permissive `default` branches remain in finite-union switches instead of exhaustive `never` checks.
  - `remove-ai-slops`: a few tests assert static tables or reuse production helpers for expected values; these are weak tests, but they are not the only coverage for the affected behavior.

## Direct Verification

- `npm run typecheck` from `apps/web`: PASS, exit 0.
- `git diff --check`: PASS, exit 0.
- Strict TS escape scan over `apps/web/src`, `apps/web/e2e`, `playwright.config.ts`, and `vite.config.ts`: PASS by no matches for `as any`, `: any`, `@ts-ignore`, `@ts-expect-error`, `as unknown`, or non-null assertion patterns.
- Test weakening scan over the same surface: PASS by no matches for `test.skip`, `test.only`, `test.fixme`, `.skip`, `.only`, `.fixme`, `TODO`, or `FIXME`.
- Pure LOC audit: no changed TS source file exceeded the `>250` pure-LOC blocker threshold. Watch files include `apps/web/src/lib/localSave.ts` at 249, `apps/web/src/lib/localSave.test.ts` at 250, and `apps/web/e2e/progression-flow.spec.ts` at 250.
- Evidence transcript spot-check:
  - final typecheck transcript records `EXIT_STATUS: 0`.
  - final build transcript records `EXIT_STATUS: 0` with the existing Vite `>500 kB` chunk warning.
  - final unit test transcript records `19 passed (19)`, `94 passed (94)`, `EXIT_STATUS: 0`.
  - final browser transcript records initial sandbox `listen EPERM` and a same-command local-preview rerun with `4 passed`, `EXIT_STATUS: 0`.
- Screenshot spot-check:
  - `.omo/evidence/task-12-catsnsoup-desktop.png`: 1280x800, nonblank.
  - `.omo/evidence/task-12-catsnsoup-mobile.png`: 375x812, nonblank.
  - `.omo/evidence/task-12-legacy-migration.png`: 1280x720, nonblank.

## Findings By Severity

### CRITICAL

None.

### HIGH

None.

### MEDIUM

1. Exhaustive-switch discipline is not fully enforced in touched gameplay surfaces.
   - `apps/web/src/game/systems/AquariumSystem.ts:84` switches on `creature.rarity` but falls through to `default: return 0` at `apps/web/src/game/systems/AquariumSystem.ts:91`.
   - `apps/web/src/game/systems/DiscoverySystem.ts:48` switches on `creature.rarity` but falls through to `default: return []` at `apps/web/src/game/systems/DiscoverySystem.ts:55`.
   - `apps/web/src/game/GameApp.ts:223` switches on `GameMenuKey` but falls through to `default: return "ocean"` at `apps/web/src/game/GameApp.ts:233`.
   - Impact: adding a new rarity or menu can silently degrade behavior instead of producing a type error. This violates the `omo:programming` exhaustive variant matching rule. Not blocking because current variants are covered and tests pass.

### LOW

1. Several tests are weak static-contract or helper-mirroring tests under the `remove-ai-slops` perspective.
   - `apps/web/src/game/systems/CollectionMilestoneSystem.test.ts:8` asserts the milestone table values directly.
   - `apps/web/src/game/systems/CatProgressSystem.test.ts:91` computes expected cost/result by calling the same production economy helpers the system uses.
   - `apps/web/src/game/entities/AquariumTank.test.ts:9` mostly inspects static decoration render metadata.
   - `apps/web/src/game/systems/LocalEventSystem.test.ts:91` inspects static event keys and absence of remote/date fields.
   - Impact: these tests add some contract value, but they can also create false confidence if treated as behavioral coverage. Not blocking because there is complementary behavior coverage for claim idempotence, save migration, placement rules, UI actions, and browser persistence.

2. Multiple files are at or near the 250 pure-LOC ceiling.
   - `apps/web/src/lib/localSave.ts`: 249 pure LOC.
   - `apps/web/src/lib/localSave.test.ts`: 250 pure LOC.
   - `apps/web/e2e/progression-flow.spec.ts`: 250 pure LOC.
   - `apps/web/src/game/ui/ExpeditionPanel.ts`: 242 pure LOC.
   - `apps/web/src/lib/saveMerge.ts`: 230 pure LOC.
   - Impact: no current blocker under the `>250` rule, but the next edit to these files should split by responsibility first.

3. Aquarium decoration failure messaging is generic.
   - `apps/web/src/game/ui/AquariumPanel.ts:171` and `apps/web/src/game/ui/AquariumPanel.ts:180` map any failed place/remove action to `notEnoughShells`.
   - Impact: a duplicate placement, invalid placement, or missing placement can surface as a currency problem. This is a small UX/state-flow quality issue, not a correctness blocker.

4. Browser flow is deterministic but partly fixture-driven.
   - `apps/web/e2e/progression-flow.spec.ts:33` seeds currency for training/upgrading.
   - `apps/web/e2e/progression-flow.spec.ts:48` replaces state with a completed-expedition fixture built at `apps/web/e2e/progression-flow.spec.ts:235`.
   - Impact: good for stable production-preview coverage, but it does not prove the exact naturally accrued state from the preceding browser actions flows into expedition completion. Unit tests cover the underlying systems, so this is a robustness watch item rather than a blocker.

## Positive Coverage Notes

- Save migration and merge behavior are covered with legacy missing fields, unknown keys, clamps, duplicate placement, claimed-key dedupe, local event progress, and decoration ownership filtering.
- Progression systems use typed keys and narrow public methods; strict typecheck passes with `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, and `verbatimModuleSyntax`.
- Browser QA asserts observable UI behavior, raw localStorage persistence, legacy migration, no console errors, screenshots, no horizontal overflow, and responsive panel invariants.
- The final evidence records exit statuses and distinguishes the sandbox preview `EPERM` from the successful same-command browser rerun.

## Final Recommendation

APPROVE with WATCH items. No blocking correctness, TypeScript, migration, or browser-test issue remains in the reviewed current state.
