# Todo 11 Code Review - Catsnsoup Inspired Progression

Verdict: FAIL
codeQualityStatus: BLOCK
recommendation: REQUEST_CHANGES
reportPath: .omo/evidence/todo-11-code-review-catsnsoup-inspired-progression.md

## Skill Perspective Check

- Ran the required skill-perspective check before judging test relevance and maintainability.
- Loaded `omo:remove-ai-slops` from `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/remove-ai-slops/SKILL.md`.
- Loaded `omo:programming` from `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/SKILL.md`.
- Loaded the TypeScript reference required by `programming`: `/Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/programming/references/typescript/README.md`.
- Skill result: the diff violates both perspectives. The duplicated milestone renderer in `AquariumPanel` has drifted from the typed `CollectionMilestoneSection` renderer, creating a user-visible state/reward bug; tests and browser QA miss that observable behavior, creating false confidence.

## Findings

### CRITICAL

- None.

### HIGH

1. `apps/web/src/game/ui/AquariumPanel.ts:176` to `apps/web/src/game/ui/AquariumPanel.ts:190` misrenders collection milestone state and rewards.
   - The panel uses `state.discoveredCreatureKeys.length` instead of the typed `MilestoneCard.currentDiscoveries`, so completed milestone cards can show uncapped progress such as `12 / 3`.
   - The detail state only chooses `ready` vs `progressing` and ignores `milestone.claimed`, so claimed milestones still read as ready in the card body.
   - The claim label adds `shellCoins + researchPoints` and labels the sum as shells, omitting the research unit and decoration reward. For example, the first milestone reward is 40 shells, 2 research, and `kelp-lantern`, but this path formats it as a single shell amount.
   - `apps/web/src/game/ui/CollectionMilestoneSection.ts:33` to `apps/web/src/game/ui/CollectionMilestoneSection.ts:56` already has the safer state ordering and reward formatter, which makes the Aquarium duplicate both a maintainability issue and an actual divergence.
   - Impact: Todo 11's progression copy/state polish is incomplete; a user can see misleading localized milestone progress and reward text in the aquarium panel.

2. `apps/web/e2e/progression-panels.spec.ts:48` to `apps/web/e2e/progression-panels.spec.ts:53` switches all menu panels but only asserts horizontal overflow there; clipped-control checks run only after switching back to the aquarium at `apps/web/e2e/progression-panels.spec.ts:38` to `apps/web/e2e/progression-panels.spec.ts:44`.
   - `assertNoClippedProgressionControls` at `apps/web/e2e/progression-panels.spec.ts:106` to `apps/web/e2e/progression-panels.spec.ts:130` is not applied to expedition, cats, equipment, or dex.
   - The screenshots captured by the spec are both the aquarium panel, so they do not provide visual evidence for the other progression panels.
   - Impact: the required browser spec does not really cover clipped controls/overlap across every relevant progression panel, and it missed the milestone-state bug above.

### MEDIUM

- `.omo/plans/catsnsoup-inspired-progression.md:167` still has Todo 11 unchecked even though `.omo/evidence/task-11-catsnsoup-inspired-progression.txt` claims green completion. This is not the main code blocker, but it is stale process state that should be reconciled after fixes.

### LOW

- The worktree is broadly dirty: `git status --short | wc -l` reported 151 entries after verification. This appears consistent with prior/parallel Todos and generated `dist` churn, but it raises review isolation risk.
- `apps/web/playwright.config.ts:6` still writes Playwright output under `.omo/evidence/playwright-task-1`, which is confusing for Todo 11 evidence. The task screenshots are correctly written to `task-11-mobile.png` and `task-11-desktop.png`.

## Files And Lines Inspected

- `.omo/plans/catsnsoup-inspired-progression.md:167`
- `.omo/evidence/task-11-catsnsoup-inspired-progression.txt`
- `.omo/evidence/task-11-mobile.png`
- `.omo/evidence/task-11-desktop.png`
- `apps/web/e2e/progression-panels.spec.ts:1` to `apps/web/e2e/progression-panels.spec.ts:138`
- `apps/web/src/game/i18n.ts:1` to `apps/web/src/game/i18n.ts:151`
- `apps/web/src/game/i18nTypes.ts:1` to `apps/web/src/game/i18nTypes.ts:219`
- `apps/web/src/game/i18nCatalog.ts:1` to `apps/web/src/game/i18nCatalog.ts:157`
- `apps/web/src/game/ui/AquariumPanel.ts:1` to `apps/web/src/game/ui/AquariumPanel.ts:260`
- `apps/web/src/game/ui/AquariumPanel.test.ts:1` to `apps/web/src/game/ui/AquariumPanel.test.ts:182`
- `apps/web/src/game/ui/CollectionMilestoneSection.ts:1` to `apps/web/src/game/ui/CollectionMilestoneSection.ts:88`
- `apps/web/src/game/ui/AquariumLocalEventSection.ts:1` to `apps/web/src/game/ui/AquariumLocalEventSection.ts:66`
- `apps/web/src/game/ui/progression-panels.css:1` to `apps/web/src/game/ui/progression-panels.css:73`
- `apps/web/src/main.ts:1` to `apps/web/src/main.ts:33`
- Related Todo 10/UI integration files: `GameApp.ts`, `CatCollectionPanel.ts`, `CreatureDexPanel.ts`, `CreatureDiscoveryModal.ts`, `EquipmentPanel.ts`, `ExpeditionPanel.ts`, `styles.css`, `expedition-preview.css`.

## Checks Against Must-Haves

1. Korean and English strings are typed through `TranslationSet` and `satisfies`; `npm run typecheck` passed. I did not find raw decoration/milestone/event keys leaking through the inspected UI render paths. However, Aquarium milestone state/reward copy is semantically wrong.
2. Browser spec covers both requested viewport sizes and clears localStorage before loads, but it does not apply clipped-control/overlap checks to every panel. This is a blocker.
3. Screenshots exist and were regenerated during review:
   - `.omo/evidence/task-11-mobile.png`: PNG, 375 x 812, timestamp 2026-06-28 03:36:14 KST.
   - `.omo/evidence/task-11-desktop.png`: PNG, 1280 x 800, timestamp 2026-06-28 03:36:22 KST.
   - Visual inspection found no obvious clipping in the captured aquarium state, but the screenshots do not cover claimed milestone states or non-aquarium panels.
4. Reduced-motion behavior remains intact in CSS at `apps/web/src/styles.css:663` to `apps/web/src/styles.css:680`, and the browser spec checks the computed reduced transition duration at `progression-panels.spec.ts:132` to `progression-panels.spec.ts:137`.
5. UI remains dense/panel-based. No decorative blob/orb/bokeh patterns or touched-CSS raw colors were found in `progression-panels.css`.
6. Preview cleanup check passed: `lsof -nP -iTCP:4173 -sTCP:LISTEN` exited 1 with no output after browser QA.
7. No TypeScript escape hatches found in Todo 11 touched TS files. Pure LOC scan kept touched non-data/catalog files under 250.
8. Current source after Todo 10 parallel audio changes typechecks, builds, passes unit tests, and passes the responsive browser spec, but the source-level milestone copy bug remains.

## Commands Run

- `sed -n ... remove-ai-slops/SKILL.md`: pass; loaded required review criteria.
- `sed -n ... programming/SKILL.md`: pass; loaded required review criteria.
- `sed -n ... programming/references/typescript/README.md`: pass; loaded required TypeScript criteria.
- `git status --short`: pass; broad dirty worktree observed.
- `git diff --name-only`: pass; tracked diff reviewed, noting untracked Todo 11 additions require source inspection.
- `sed -n '1,220p' .omo/evidence/task-11-catsnsoup-inspired-progression.txt`: pass.
- `rg -n "11\\. Polish UI|Todo 11|responsive layout" .omo/plans/catsnsoup-inspired-progression.md`: pass; Todo 11 checkbox still unchecked.
- `npm run typecheck` from `apps/web`: pass, exit 0.
- `npm run test -- --run --reporter=verbose` from `apps/web`: pass, exit 0; 19 files and 93 tests passed.
- `npm run qa:browser -- --grep "responsive progression panels"` from `apps/web`: first run failed with sandbox `EPERM` binding `127.0.0.1:4173`; escalated rerun passed, exit 0; 1 Playwright test passed.
- `npm run build` from `apps/web`: pass, exit 0; Vite emitted the existing non-failing chunk-size warning.
- `file .omo/evidence/task-11-mobile.png .omo/evidence/task-11-desktop.png`: pass; dimensions confirmed.
- `view_image` on both screenshots: pass; images are non-empty and show no obvious aquarium clipping in captured state.
- Pure LOC `awk` scan over Todo 11 touched files: pass; counts were 124, 134, 210, 156, 238, 145, 81, 28, 64.
- TypeScript escape scan with `rg 'as any|: any|as unknown|@ts-ignore|@ts-expect-error|\\w!\\b'`: pass; no matches.
- CSS/design guardrail scan with `rg '#[0-9a-fA-F]{3,8}|rgba?\\(|hsla?\\(|blob|orb|bokeh|gradient' apps/web/src/game/ui/progression-panels.css`: pass; no matches.
- Raw progression key scan: pass for inspected UI paths; keys appear in data/catalog/tests, while UI render paths use i18n helpers.
- `lsof -nP -iTCP:4173 -sTCP:LISTEN`: pass; exit 1 with no output means no lingering preview server.

## Adversarial Checks

- `stale_state`: screenshots are current from the review run; evidence text has command paths. Plan checkbox remains stale/unchecked.
- `dirty_worktree`: confirmed broad dirty worktree with 151 status entries. Review was scoped to current source after Todo 10 and Todo 11 changes.
- `flaky_tests`: no retries were needed for typecheck/unit/build. Browser QA had an environmental sandbox bind failure first, then passed with the same command after local port-bind approval.
- `misleading_success_output`: evidence includes artifact paths and command statuses, so it is not pathless. It is still overly optimistic because the green browser spec does not cover all panel clipping/overlap cases and source inspection found a user-visible milestone state/reward bug.
- `hung_or_long_commands`: none observed. Longest command was the escalated browser QA at about 14 seconds.

## Blockers

- Fix Aquarium milestone rendering so progress uses `MilestoneCard.currentDiscoveries`, claimed cards show the claimed state consistently, and rewards are formatted by actual shell/research/decoration fields instead of summing mixed units as shells.
- Expand browser QA so clipped-control/overlap assertions run for every relevant progression panel/sub-section at both 375x812 and 1280x800, and add coverage for the claimed milestone/reward UI state that is currently broken.
