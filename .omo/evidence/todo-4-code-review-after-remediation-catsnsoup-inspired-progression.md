# Todo 4 Code Review After Remediation: Cat Growth And Affection

Final verdict: FAIL

codeQualityStatus: BLOCK
recommendation: REQUEST_CHANGES
reportPath: `.omo/evidence/todo-4-code-review-after-remediation-catsnsoup-inspired-progression.md`

## Skill-Perspective Check

- `omo:remove-ai-slops`: Ran by reading the skill file and applying its dead-code, duplication, needless-abstraction, implementation-mirroring-test, and oversized-module criteria to production and test code. The two prior slop blockers are fixed. The current in-scope `ExpeditionSystem.ts` still violates the oversized/mixed-responsibility criteria.
- `omo:programming`: Ran by reading the skill file and `references/typescript/README.md`. The TypeScript no-excuse audit passed for the scoped Todo 4 files, but the in-scope `ExpeditionSystem.ts` violates the 250 pure-LOC ceiling.
- TypeScript no-excuse audit command: `env NODE_PATH='/Users/hanseunghun/cod25new/01. idle-heal/apps/web/node_modules' bun run /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/scripts/typescript/check-no-excuse-rules.ts src/game/systems/CatProgressSystem.ts src/game/systems/CatProgressSystem.test.ts src/game/systems/ExpeditionSystem.test.ts src/game/ui/CatCollectionPanel.ts src/game/ui/CatCollectionPanel.test.ts src/game/data/progressionEconomy.ts`
  - Status: PASS, exit 0, `No violations in 6 file(s).`
  - Note: an earlier unquoted `NODE_PATH=...` attempt failed with exit 127 because the workspace path contains a space; rerun above is the valid result.

## CRITICAL

None.

## HIGH

1. `ExpeditionSystem.ts` is now an oversized mixed-responsibility module in the Todo 4 review surface.
   - File/lines: `apps/web/src/game/systems/ExpeditionSystem.ts:66`, `apps/web/src/game/systems/ExpeditionSystem.ts:108`, `apps/web/src/game/systems/ExpeditionSystem.ts:224`, `apps/web/src/game/systems/ExpeditionSystem.ts:239`, `apps/web/src/game/systems/ExpeditionSystem.ts:264`, `apps/web/src/game/systems/ExpeditionSystem.ts:276`, `apps/web/src/game/systems/ExpeditionSystem.ts:375`
   - Evidence: pure LOC check reports `apps/web/src/game/systems/ExpeditionSystem.ts:356`.
   - Why this blocks approval: the required `programming` skill treats any source file over 250 pure LOC as a defect. The class owns expedition start/completion, reward bridging, local event cards/claims, milestone cards/claims, requirement calculation, decoration reward application, and expedition affection mutation. That is a maintainability and scope-control failure in an in-scope file, even though the specific Todo 4 remediation logic is correct.

## MEDIUM

None.

## LOW

1. `progressionEconomy.ts` is in the programming warning band.
   - File/lines: `apps/web/src/game/data/progressionEconomy.ts:1`, `apps/web/src/game/data/progressionEconomy.ts:127`, `apps/web/src/game/data/progressionEconomy.ts:141`
   - Evidence: pure LOC check reports `apps/web/src/game/data/progressionEconomy.ts:220`.
   - Impact: not a current blocker, but the next edit should split by responsibility before it crosses 250 pure LOC.

2. The worktree is materially dirty and broad.
   - Evidence: `git status --short --untracked-files=all` reports many modified/untracked files across Todo 1/2/3/4/5/7 surfaces, including untracked Todo 4 files.
   - Impact: direct source inspection and rerun tests mitigate stale evidence, but attribution to Todo 4 remains confounded until changes are isolated or committed.

## Prior Blocker Verification

1. Production expedition completion now grants affection to the participating cat and caps at 100.
   - Source inspected:
     - `apps/web/src/game/systems/ExpeditionSystem.ts:108` starts the real `completeExpedition` path.
     - `apps/web/src/game/systems/ExpeditionSystem.ts:120` enters the state mutation.
     - `apps/web/src/game/systems/ExpeditionSystem.ts:121` reads the participating cat progress from `current.catProgress[expedition.catKey]`.
     - `apps/web/src/game/systems/ExpeditionSystem.ts:132` applies `getExpeditionAffectionReward(cat, getExpeditionAffectionGain())`.
     - `apps/web/src/game/systems/ExpeditionSystem.ts:138` writes only `[expedition.catKey]`.
     - `apps/web/src/game/systems/ExpeditionSystem.ts:375` defines the production cap helper.
     - `apps/web/src/game/systems/ExpeditionSystem.ts:384` applies `Math.min(100, clampAffection(...) + extraAffection)`.
     - `apps/web/src/game/data/progressionEconomy.ts:21` defines expedition affection gain as `3`.
     - `apps/web/src/game/data/progressionEconomy.ts:141` exposes `getExpeditionAffectionGain`.
   - Regression inspected:
     - `apps/web/src/game/systems/ExpeditionSystem.test.ts:63` tests the real production `completeExpedition` cap path.
     - `apps/web/src/game/systems/ExpeditionSystem.test.ts:97` calls `system.completeExpedition()`.
     - `apps/web/src/game/systems/ExpeditionSystem.test.ts:101` asserts `{ level: 4, affection: 100 }`.
   - Stale helper absence:
     - `rg -n "grantExpeditionAffection|addAffection|getCatTrainingCostForLevel" apps/web/src` returned no matches, exit 1 as expected.
   - Result: fixed.

2. Cat training cost/result now use the shared progression economy source of truth.
   - Source inspected:
     - `apps/web/src/game/systems/CatProgressSystem.ts:2` imports progression economy helpers.
     - `apps/web/src/game/systems/CatProgressSystem.ts:42` exposes `getTrainingCost`.
     - `apps/web/src/game/systems/CatProgressSystem.ts:47` delegates to `getCatTrainingCost`.
     - `apps/web/src/game/systems/CatProgressSystem.ts:69` delegates training state transition to `getCatTrainingResult`.
     - `apps/web/src/game/data/progressionEconomy.ts:18` defines `CAT_TRAINING_BASE_COST`.
     - `apps/web/src/game/data/progressionEconomy.ts:19` defines `CAT_TRAINING_COST_PER_LEVEL`.
     - `apps/web/src/game/data/progressionEconomy.ts:20` defines `CAT_TRAINING_AFFECTION_GAIN`.
     - `apps/web/src/game/data/progressionEconomy.ts:127` defines `getCatTrainingCost`.
     - `apps/web/src/game/data/progressionEconomy.ts:131` defines `getCatTrainingResult`.
   - Regression inspected:
     - `apps/web/src/game/systems/CatProgressSystem.test.ts:87` covers shared-source behavior.
     - `apps/web/src/game/systems/CatProgressSystem.test.ts:90` uses `getCatTrainingCost` as expected cost.
     - `apps/web/src/game/systems/CatProgressSystem.test.ts:91` uses `getCatTrainingResult` as expected progress.
     - `apps/web/src/game/systems/CatProgressSystem.test.ts:103` calls the system cost.
     - `apps/web/src/game/systems/CatProgressSystem.test.ts:104` calls `trainCat`.
     - `apps/web/src/game/systems/CatProgressSystem.test.ts:109` asserts store progress equals the helper result.
   - Call-site grep:
     - `rg -n "getCatTrainingCost|getCatTrainingResult|getExpeditionAffectionGain|getExpeditionAffectionReward" apps/web/src` shows `getCatTrainingCost`/`getCatTrainingResult` are defined in `progressionEconomy.ts`, used by `CatProgressSystem.ts`, and referenced by the source-of-truth regression test.
   - Result: fixed.

3. Previous full-suite blocker is gone in the current worktree.
   - Previous remediation evidence reported full Vitest failures in decoration/save tests.
   - Current full suite: `npm run test -- --run --reporter=verbose` from `apps/web` passed, 14 files and 63 tests.
   - Result: fixed in current state.

## Todo 4 Acceptance Review

- Training spends research points, increases level once, grants 5 affection, and changes computed bonus:
  - Source: `apps/web/src/game/systems/CatProgressSystem.ts:55`, `apps/web/src/game/systems/CatProgressSystem.ts:69`, `apps/web/src/game/systems/CatProgressSystem.ts:70`, `apps/web/src/game/systems/CatProgressSystem.ts:72`, `apps/web/src/game/systems/CatProgressSystem.ts:75`
  - Test: `apps/web/src/game/systems/CatProgressSystem.test.ts:8`, `apps/web/src/game/systems/CatProgressSystem.test.ts:24`, `apps/web/src/game/systems/CatProgressSystem.test.ts:25`, `apps/web/src/game/systems/CatProgressSystem.test.ts:26`, `apps/web/src/game/systems/CatProgressSystem.test.ts:27`
- Insufficient research is a no-op:
  - Source: `apps/web/src/game/systems/CatProgressSystem.ts:65`
  - Test: `apps/web/src/game/systems/CatProgressSystem.test.ts:35`, `apps/web/src/game/systems/CatProgressSystem.test.ts:51`, `apps/web/src/game/systems/CatProgressSystem.test.ts:57`, `apps/web/src/game/systems/CatProgressSystem.test.ts:58`
- Level cap refuses training without mutating currency:
  - Source: `apps/web/src/game/systems/CatProgressSystem.ts:44`, `apps/web/src/game/systems/CatProgressSystem.ts:62`
  - Test: `apps/web/src/game/systems/CatProgressSystem.test.ts:61`, `apps/web/src/game/systems/CatProgressSystem.test.ts:77`, `apps/web/src/game/systems/CatProgressSystem.test.ts:83`, `apps/web/src/game/systems/CatProgressSystem.test.ts:84`
- Effective cat bonus is base bonus plus level/affection growth for the specialty:
  - Source: `apps/web/src/game/data/progressionEconomy.ts:90`, `apps/web/src/game/data/progressionEconomy.ts:100`, `apps/web/src/game/data/progressionEconomy.ts:109`, `apps/web/src/game/data/progressionEconomy.ts:118`
  - Test: `apps/web/src/game/systems/CatProgressSystem.test.ts:112`, `apps/web/src/game/systems/CatProgressSystem.test.ts:127`
- UI renders level, affection, bonus preview, and training action:
  - Source: `apps/web/src/game/ui/CatCollectionPanel.ts:38`, `apps/web/src/game/ui/CatCollectionPanel.ts:40`, `apps/web/src/game/ui/CatCollectionPanel.ts:57`, `apps/web/src/game/ui/CatCollectionPanel.ts:59`, `apps/web/src/game/ui/CatCollectionPanel.ts:67`, `apps/web/src/game/ui/CatCollectionPanel.ts:72`
  - Test: `apps/web/src/game/ui/CatCollectionPanel.test.ts:8`, `apps/web/src/game/ui/CatCollectionPanel.test.ts:23`, `apps/web/src/game/ui/CatCollectionPanel.test.ts:27`, `apps/web/src/game/ui/CatCollectionPanel.test.ts:28`, `apps/web/src/game/ui/CatCollectionPanel.test.ts:29`
- Persistence preserves trained cat progress:
  - Source: `apps/web/src/game/stores/gameStore.ts:91`, `apps/web/src/game/stores/gameStore.ts:133`, `apps/web/src/game/stores/gameStore.ts:140`, `apps/web/src/lib/localSave.ts:108`, `apps/web/src/lib/localSave.ts:150`, `apps/web/src/lib/localSave.ts:200`
  - Test: `apps/web/src/game/systems/CatProgressSystem.test.ts:135`, `apps/web/src/game/systems/CatProgressSystem.test.ts:146`, `apps/web/src/game/systems/CatProgressSystem.test.ts:152`

Acceptance result: Todo 4 behavior itself still holds.

## Commands Run

- `cat /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/remove-ai-slops/SKILL.md`
  - Status: PASS, exit 0.
- `cat /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/SKILL.md`
  - Status: PASS, exit 0.
- `cat /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/references/typescript/README.md`
  - Status: PASS, exit 0.
- `cat AGENTS.md`
  - Status: PASS, exit 0; file has no content.
- `find . -path '*/AGENTS.md' -print`
  - Status: PASS, exit 0; only `./AGENTS.md`.
- `find .omo -maxdepth 3 -type f -name '*catsnsoup-inspired-progression*' -print`
  - Status: PASS, exit 0.
- `git status --short`
  - Status: PASS, exit 0; broad dirty worktree.
- `git diff --name-status`
  - Status: PASS, exit 0; tracked Todo-related changes listed.
- `git diff --stat`
  - Status: PASS, exit 0; tracked diff showed 27 files, 1817 insertions, 85 deletions.
- `sed -n '1,220p' .omo/plans/catsnsoup-inspired-progression.md`
  - Status: PASS, exit 0.
- `sed -n '1,260p' .omo/evidence/todo-4-code-review-catsnsoup-inspired-progression.md`
  - Status: PASS, exit 0.
- `sed -n '1,260p' .omo/evidence/task-4-catsnsoup-inspired-progression.txt`
  - Status: PASS, exit 0.
- `sed -n '1,320p' .omo/evidence/task-4-remediation-catsnsoup-inspired-progression.txt`
  - Status: PASS, exit 0.
- `cat apps/web/package.json`
  - Status: PASS, exit 0.
- `nl -ba apps/web/src/game/systems/CatProgressSystem.ts`
  - Status: PASS, exit 0; inspected lines 1-132.
- `nl -ba apps/web/src/game/systems/CatProgressSystem.test.ts`
  - Status: PASS, exit 0; inspected lines 1-154.
- `nl -ba apps/web/src/game/systems/ExpeditionSystem.ts`
  - Status: PASS, exit 0; inspected lines 1-386.
- `nl -ba apps/web/src/game/systems/ExpeditionSystem.test.ts`
  - Status: PASS, exit 0; inspected lines 1-167.
- `nl -ba apps/web/src/game/data/progressionEconomy.ts`
  - Status: PASS, exit 0; inspected lines 1-255.
- `nl -ba apps/web/src/game/ui/CatCollectionPanel.ts`
  - Status: PASS, exit 0; inspected lines 1-80.
- `nl -ba apps/web/src/game/ui/CatCollectionPanel.test.ts`
  - Status: PASS, exit 0; inspected lines 1-88.
- `nl -ba apps/web/src/game/stores/gameStore.ts`
  - Status: PASS, exit 0; inspected lines 1-200.
- `nl -ba apps/web/src/lib/localSave.ts`
  - Status: PASS, exit 0; inspected lines 1-267.
- `nl -ba apps/web/src/lib/saveMerge.ts`
  - Status: PASS, exit 0; inspected lines 1-236.
- `nl -ba apps/web/src/game/systems/EconomySystem.ts`
  - Status: PASS, exit 0; inspected lines 1-91.
- `nl -ba apps/web/src/game/systems/EconomySystem.test.ts`
  - Status: PASS, exit 0; inspected lines 1-84.
- `nl -ba apps/web/src/game/data/cats.ts`
  - Status: PASS, exit 0; inspected lines 1-77.
- `rg -n "grantExpeditionAffection|addAffection|getCatTrainingCostForLevel|CAT_TRAINING_BASE_COST|CAT_TRAINING_COST_PER_LEVEL|CAT_TRAINING_AFFECTION_GAIN" apps/web/src/game/systems/CatProgressSystem.ts apps/web/src/game/systems/CatProgressSystem.test.ts apps/web/src/game/systems/ExpeditionSystem.test.ts`
  - Status: PASS as absence check, exit 1, no output.
- `rg -n "grantExpeditionAffection|addAffection|getCatTrainingCostForLevel" apps/web/src`
  - Status: PASS as absence check, exit 1, no output.
- `rg -n "getCatTrainingCost|getCatTrainingResult|getExpeditionAffectionGain|getExpeditionAffectionReward" apps/web/src`
  - Status: PASS, exit 0; confirmed call sites.
- `rg -n "completeExpedition caps affection|training cost and result follow the shared progression economy source of truth|persistence parse keeps trained cat progress|panel renders level affection" apps/web/src/game/systems apps/web/src/game/ui`
  - Status: PASS, exit 0.
- `npm run test -- --run src/game/systems/CatProgressSystem.test.ts src/game/systems/ExpeditionSystem.test.ts src/game/ui/CatCollectionPanel.test.ts --reporter=verbose`
  - Status: PASS, exit 0; 3 files, 14 tests.
- Repeat focused command above
  - Status: PASS, exit 0; 3 files, 14 tests.
- `npm run test -- --run --reporter=verbose`
  - Status: PASS, exit 0; 14 files, 63 tests. The prior Todo 7/save decoration full-suite blocker is gone in the current worktree.
- `npm run typecheck`
  - Status: PASS, exit 0; `tsc --noEmit`.
- `git diff --check`
  - Status: PASS, exit 0.
- `awk ... apps/web/src/game/systems/CatProgressSystem.ts apps/web/src/game/systems/CatProgressSystem.test.ts apps/web/src/game/systems/ExpeditionSystem.test.ts apps/web/src/game/ui/CatCollectionPanel.ts apps/web/src/game/ui/CatCollectionPanel.test.ts apps/web/src/game/data/progressionEconomy.ts`
  - Status: PASS, exit 0; pure LOC: CatProgressSystem 119, CatProgressSystem.test 118, ExpeditionSystem.test 148, CatCollectionPanel 76, CatCollectionPanel.test 67, progressionEconomy 220.
- `awk ... apps/web/src/game/systems/ExpeditionSystem.ts apps/web/src/game/systems/CatProgressSystem.ts apps/web/src/game/data/progressionEconomy.ts apps/web/src/game/ui/CatCollectionPanel.ts`
  - Status: PASS, exit 0; pure LOC: ExpeditionSystem 356, CatProgressSystem 119, progressionEconomy 220, CatCollectionPanel 76.
- `git status --short --untracked-files=all`
  - Status: PASS, exit 0; broad dirty worktree with many untracked evidence/test/source files.
- `test -e .omo/evidence/todo-4-code-review-after-remediation-catsnsoup-inspired-progression.md`
  - Status: PASS for pre-write absence check, exit 1 because the artifact did not yet exist.

## Adversarial Checks

- stale_state: PASS. I did not rely on remediation prose; I read current source/tests with line numbers after reading the evidence and ran focused/full verification after inspection.
- dirty_worktree: WATCH. The worktree is dirty across many todos and important Todo 4 files are untracked. This does not invalidate the direct checks, but it blocks clean attribution and contributes to the request-changes recommendation through the oversized shared file.
- flaky_tests: PASS. Focused Todo 4 tests passed twice in the same review turn; full Vitest passed once. The inspected focused tests do not depend on random successful discovery for the affection cap path because `new DiscoverySystem(() => 1)` forces no discovery.
- misleading_success_output: PASS. Prior remediation evidence included artifact paths and named failures; I independently reran the focused command, full suite, typecheck, no-excuse audit, absence greps, and LOC checks. The current full-suite blocker reported in remediation evidence is no longer present.

## Blockers

1. Split or otherwise refactor `apps/web/src/game/systems/ExpeditionSystem.ts` so the in-scope production module is below the required 250 pure-LOC ceiling and has a narrower responsibility boundary. At minimum, local event card/claim logic and milestone card/claim logic should move out of the expedition orchestration class before approval.

## Summary

The two prior Todo 4 blockers are fixed: expedition completion now awards and caps participating-cat affection through a real `ExpeditionSystem.completeExpedition` regression, and cat training cost/result now flow through `progressionEconomy` helpers. Todo 4 acceptance behavior still holds, and the prior full-suite decoration/save failure is gone.

Approval is still blocked by the required programming/remove-ai-slops perspective: `ExpeditionSystem.ts` is 356 pure LOC and now combines expedition orchestration with event and milestone responsibilities in the Todo 4 review surface.
