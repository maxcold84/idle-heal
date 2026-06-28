# Todo 10 Code Review - catsnsoup-inspired-progression

Date: 2026-06-28
Reviewer role: read-only code quality reviewer
Verdict: PASS
codeQualityStatus: WATCH
recommendation: APPROVE
blockers: none

## Skill Perspective Check

- `omo:remove-ai-slops`: ran by reading `SKILL.md` before review. Applied overfit/slop criteria to production and tests. No deletion-only tests, requested-removal-only tests, tautological fake assertions, or needless production parsing/normalization found for Todo 10.
- `omo:programming`: ran by reading `SKILL.md` and `references/typescript/README.md` before review. Applied strict TypeScript criteria. No `any`, `as any`, `as unknown`, `@ts-ignore`, `@ts-expect-error`, non-null assertion, catch swallowing, or new >250 pure LOC touched non-data/catalog file found.

## Findings By Severity

### CRITICAL

None.

### HIGH

None.

### MEDIUM

None.

### LOW

- `.omo/plans/catsnsoup-inspired-progression.md`: Todo 10 is still unchecked in the plan even though source, tests, and evidence now show the implementation is present. This is stale process state, not a code blocker for Todo 10.
- `git status --short`: worktree is broadly dirty, including Todo 11 evidence/screenshots, `dist/` assets, docs, and multiple progression files. I reviewed current source rather than assuming the Todo 10 evidence is isolated. No current audio-routing conflict from parallel Todo 11 UI work was found.

## Files And Lines Inspected

- `apps/web/src/game/systems/AudioSystem.ts:1-170`: injectable `SoundPlayer`, `HowlerSoundPlayer`, generated local WAV data URIs, mute gate, cue methods.
- `apps/web/src/game/systems/AudioSystem.test.ts:1-79`: fake player, exact call arrays, disabled no-play assertions, local data URI scan.
- `apps/web/src/game/GameApp.ts:87-99`: shared `AudioSystem` injected into Expedition, Equipment, Aquarium, Dex, and discovery modal surfaces.
- `apps/web/src/game/ui/ExpeditionPanel.ts:224-252`: start cue preserved, completion claim/discovery cues run only after `completeExpedition()` returns `completed`.
- `apps/web/src/game/ui/EquipmentPanel.ts:95-100`: upgrade cue runs only after `EquipmentUpgradeSystem.upgradeEquipment()` succeeds.
- `apps/web/src/game/ui/AquariumPanel.ts:211-250`: decoration placement, event claim, milestone claim, and aquarium upgrade cues are success-gated.
- `apps/web/src/game/ui/CollectionMilestoneSection.ts:66-75`: Dex/modal milestone claim cue is success-gated.
- `apps/web/src/game/ui/CreatureDexPanel.ts:11-52` and `CreatureDiscoveryModal.ts:11-59`: audio is passed to shared milestone rendering.
- `apps/web/src/game/ui/AquariumLocalEventSection.ts:14-66`: event claim UI delegates to success-gated parent callback.
- `apps/web/src/game/ui/CatCollectionPanel.ts:1-80` and `.test.ts:1-88`: inspected for scope/import conflicts; no Todo 10 audio path required here.
- Focused UI tests: `ExpeditionPanel.test.ts:65-126`, `EquipmentPanel.test.ts:38-54`, `AquariumPanel.test.ts:61-157`, `CreatureDexPanel.test.ts:13-93`.
- Mutation systems: `ExpeditionSystem.ts:92-134,202-216`, `EquipmentUpgradeSystem.ts:12-37`, `AquariumSystem.ts:34-79`, `CollectionMilestoneSystem.ts:38-57`, `LocalEventSystem.ts:42-65`, `DecorationSystem.ts:51-70`.

## Requirement Assessment

- Placeholder audio replacement: PASS. `AudioSystem.ts:14-17` defines the injectable player seam; `AudioSystem.ts:88-117` wraps Howler; `AudioSystem.ts:30-37,119-145` generates local WAV data URIs in code.
- No external/official Cats & Soup assets: PASS. Current scan found no external audio URLs or Cats & Soup audio references in Todo 10 source/tests.
- Distinct successful-action cues: PASS. Claim, discovery, upgrade, decoration placement, milestone claim, and event claim have distinct public methods and are called after successful state mutation results.
- Muted/disabled behavior: PASS. `AudioSystem.ts:80-85` prevents `SoundPlayer.play()` calls while disabled; tests assert `[]` while gameplay state still mutates for completion and milestone paths.
- Tests use fake player and exact arrays: PASS. Audio and UI tests assert exact fake `calls` arrays such as `["claim", "discovery"]`, `["upgrade"]`, `["decorationPlacement"]`, `["eventClaim"]`, and `["milestoneClaim"]`.
- No leak across tests/actions: PASS. Fake players are per-test instances; DOM cleanup exists in shared DOM suites; call arrays are not reused.
- Parallel Todo 11 conflict: WATCH only. Current typecheck and import inspection show no audio breakage from UI changes, but the worktree is not isolated.

## Commands Run

- `git status --short` from repo root: exit 0; worktree dirty with many modified/untracked files.
- `git diff --name-only` from repo root: exit 0; many tracked files changed.
- `sed -n '1,240p' .omo/evidence/task-10-catsnsoup-inspired-progression.txt`: exit 0; initial evidence contained stale intermediate `SCAN_FAIL`.
- `tail -n 220 .omo/evidence/task-10-catsnsoup-inspired-progression.txt`: exit 0; final evidence showed post-cleanup PASS scans and green tests.
- `npm run test -- --run src/game/systems/AudioSystem.test.ts src/game/ui --reporter=verbose` from `apps/web`: exit 0; 6 files, 23 tests passed.
- `npm run test -- --run src/game/systems/AudioSystem.test.ts src/game/systems/CatProgressSystem.test.ts src/game/systems/EquipmentUpgradeSystem.test.ts src/game/systems/CollectionMilestoneSystem.test.ts src/game/systems/LocalEventSystem.test.ts --reporter=verbose` from `apps/web`: exit 0; 5 files, 28 tests passed.
- `npm run test -- --run --reporter=verbose` from `apps/web`: exit 0; 19 files, 93 tests passed.
- `npm run typecheck` from `apps/web`: exit 0.
- Pure LOC scan from repo root: exit 0; current relevant max values were `GameApp.ts 248`, `ExpeditionPanel.ts 242`, `AquariumPanel.ts 238`, `AudioSystem.ts 143`.
- Strict TS escape scan from repo root: exit 0; only benign comment match in `AudioSystem.test.ts:59`.
- External audio / Cats & Soup reference scan from repo root: exit 0; only local Howler/data URI/audio implementation references.

## Adversarial Checks

- stale_state: WATCH. Plan checkbox remains unchecked, and the evidence file includes an earlier stale `SCAN_FAIL`; final evidence and current scans are clean.
- dirty_worktree: WATCH. Broad dirty worktree, including probable Todo 11 artifacts. Current source compiles and tests pass; no audio/UI conflict found.
- flaky_tests: PASS. Required tests and full Vitest suite passed in this review run; tests use fake players and direct DOM clicks, not speakers, timers, sleeps, or network.
- misleading_success_output: PASS with note. The executor evidence includes final artifacted command outputs and final scan paths, but the intermediate failure block would be misleading if read alone.
- malformed_input: PASS. Audio cue calls are typed through `AudioCue`; production sources are generated `data:audio/wav;base64` values; no external URL or untyped string cue path was introduced.

## Final Verdict

PASS. Todo 10 is correctly implemented in current source. No blockers remain.
