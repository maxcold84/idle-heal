# Todo 10 Gate Review - catsnsoup-inspired-progression

Date: 2026-06-28
Role: read-only independent gate reviewer
Recommendation: REJECT
AdversarialVerify verdict: needs-fix

## originalIntent

Todo 10 asks to replace placeholder audio with soft local feedback for the existing undersea cat progression game. The expected implementation is an injectable `SoundPlayer`/Howler wrapper, generated or local low-volume cues, routing for successful claim/discovery/upgrade/decoration placement/milestone/event actions, muted playback with gameplay still succeeding, and fake-player tests that do not depend on speakers.

## desiredOutcome

From the user's perspective, successful progression actions should produce distinct soft local sounds when enabled and no playback attempt when muted, while gameplay state still mutates normally. The implementation must not import external music or official Cats & Soup assets, and the Todo 10 checkbox remains unchecked until this gate is confirmed.

## checkedArtifactPaths

- `.omo/plans/catsnsoup-inspired-progression.md`
- `.omo/evidence/task-10-catsnsoup-inspired-progression.txt`
- `.omo/evidence/todo-10-code-review-catsnsoup-inspired-progression.md`
- `apps/web/src/game/systems/AudioSystem.ts`
- `apps/web/src/game/systems/AudioSystem.test.ts`
- `apps/web/src/game/GameApp.ts`
- `apps/web/src/game/ui/ExpeditionPanel.ts`
- `apps/web/src/game/ui/ExpeditionPanel.test.ts`
- `apps/web/src/game/ui/EquipmentPanel.ts`
- `apps/web/src/game/ui/EquipmentPanel.test.ts`
- `apps/web/src/game/ui/CatCollectionPanel.ts`
- `apps/web/src/game/ui/CatCollectionPanel.test.ts`
- `apps/web/src/game/ui/AquariumPanel.ts`
- `apps/web/src/game/ui/AquariumPanel.test.ts`
- `apps/web/src/game/ui/AquariumLocalEventSection.ts`
- `apps/web/src/game/ui/CollectionMilestoneSection.ts`
- `apps/web/src/game/ui/CreatureDexPanel.ts`
- `apps/web/src/game/ui/CreatureDexPanel.test.ts`
- `apps/web/src/game/ui/CreatureDiscoveryModal.ts`
- `apps/web/src/game/data/progressionEconomy.ts`

## userOutcomeReview

The functional audio outcome appears implemented in current source: `AudioSystem.ts` defines distinct cue methods, generated `data:audio/wav;base64` sources, an injectable `SoundPlayer`, and a disabled gate before `SoundPlayer.play()`. `GameApp.ts` passes one shared `AudioSystem` into Expedition, Equipment, Aquarium, Dex, and discovery modal surfaces. UI code calls cue methods only after successful state mutation: expedition completion and discovery in `ExpeditionPanel.ts`, equipment/aquarium upgrade in `EquipmentPanel.ts` and `AquariumPanel.ts`, decoration placement/event/milestone claims in `AquariumPanel.ts`, and Dex/modal milestone claims through `CollectionMilestoneSection.ts`.

However, I cannot confirm Todo 10 because the required direct `remove-ai-slops`/`programming` pass found unresolved dead-code slop in current touched source. The prior code-review report explicitly claimed no slop, but that claim is unsupported by the current artifacts.

## blockers

1. Unused imports remain in Todo 10 relevant production code.
   - `apps/web/src/game/ui/AquariumPanel.ts:22` imports `getLocalEventText` but does not use it.
   - `apps/web/src/game/ui/AquariumPanel.ts:30` imports `type MilestoneCard` but does not use it.
   - Evidence command: `./node_modules/.bin/tsc --noEmit --noUnusedLocals --noUnusedParameters --pretty false` from `apps/web`
   - Status: exit 2
   - Output:
     - `src/game/ui/AquariumPanel.ts(22,3): error TS6133: 'getLocalEventText' is declared but its value is never read.`
     - `src/game/ui/AquariumPanel.ts(30,33): error TS6133: 'MilestoneCard' is declared but its value is never read.`

2. A broader current-source unused import also fails the same stricter programming/slop probe.
   - `apps/web/src/game/data/progressionEconomy.ts:4` imports `type LocalEventDefinition` but does not use it.
   - Evidence command: same as above.
   - Output: `src/game/data/progressionEconomy.ts(4,55): error TS6133: 'LocalEventDefinition' is declared but its value is never read.`

These are not functional audio regressions, but they are unresolved dead-code/slop findings in current branch source. The final gate instructions require rejecting unresolved slop and unsupported no-slop reports.

## functionalEvidence

- `AudioSystem.ts:3-17`: typed cue list and injectable `SoundPlayer`.
- `AudioSystem.ts:30-37`: six local generated WAV data URI cues.
- `AudioSystem.ts:47-85`: mute state gates playback before the injected player is called.
- `AudioSystem.ts:88-117`: Howler-backed `SoundPlayer` uses local sources only.
- `GameApp.ts:61,87-99`: one shared `AudioSystem` is passed into audio-relevant panels/modals.
- `ExpeditionPanel.ts:237-249`: expedition completion mutates through `completeExpedition()` before `playClaim()` and optional `playDiscovery()`.
- `EquipmentPanel.ts:95-99`: upgrade cue is success-gated.
- `AquariumPanel.ts:211-249`: decoration placement, event claim, milestone claim, and aquarium upgrade cues are success-gated.
- `CollectionMilestoneSection.ts:66-74`: Dex/modal milestone claim cue is success-gated.
- `AudioSystem.test.ts:20-78`: fake player exact arrays and local data URI assertions.
- `ExpeditionPanel.test.ts:65-126`: exact `["claim", "discovery"]` and muted gameplay-success/no-play path.
- `EquipmentPanel.test.ts:38-54`: exact `["upgrade"]` after state mutation.
- `AquariumPanel.test.ts:61-157`: exact `["decorationPlacement"]`, `["eventClaim"]`, and muted milestone gameplay-success/no-play path.
- `CreatureDexPanel.test.ts:13-93`: exact `["milestoneClaim"]` from Dex/modal milestone claims.

## commandEvidence

- `git status --short`: exit 0; dirty worktree with broad modified/untracked files, including Todo 10, Todo 11, prior evidence, and dist assets.
- `sed -n '1,260p' .omo/evidence/task-10-catsnsoup-inspired-progression.txt`: exit 0; evidence includes red/green runs and an intermediate `SCAN_FAIL`.
- `tail -n 260 .omo/evidence/task-10-catsnsoup-inspired-progression.txt`: exit 0; final evidence claims post-cleanup tests/typecheck/scans pass.
- `sed -n '1,260p' .omo/evidence/todo-10-code-review-catsnsoup-inspired-progression.md`: exit 0; report recommends approve and claims no slop.
- `npm run test -- --run src/game/systems/AudioSystem.test.ts src/game/ui --reporter=verbose`: exit 0; 6 files, 23 tests passed.
- `npm run test -- --run src/game/systems/AudioSystem.test.ts src/game/systems/CatProgressSystem.test.ts src/game/systems/EquipmentUpgradeSystem.test.ts src/game/systems/CollectionMilestoneSystem.test.ts src/game/systems/LocalEventSystem.test.ts --reporter=verbose`: exit 0; 5 files, 28 tests passed.
- `npm run test -- --run --reporter=verbose`: exit 0; 19 files, 93 tests passed.
- `npm run typecheck`: exit 0.
- Pure LOC scan over Todo 10 relevant files: exit 0; max values `GameApp.ts 248`, `ExpeditionPanel.ts 242`, `AquariumPanel.ts 238`, all at or below 250.
- Strict TS escape scan over Todo 10 relevant files: exit 1 with no matches; no `as any`, `as unknown`, `: any`, `@ts-ignore`, `@ts-expect-error`, obvious non-null assertion, catch block, or enum match in scoped files.
- Initial external audio scan with `apps/web/public`: exit 2 because that path does not exist; not counted as valid evidence.
- Rerun external audio/official asset scan over existing source/package/doc paths: exit 1 with no matches.
- Audio file search under `apps/web`: exit 0 with no audio asset files found.
- `./node_modules/.bin/tsc --noEmit --noUnusedLocals --noUnusedParameters --pretty false`: exit 2; unused import blocker above.

## adversarialProbes

- stale_state: WATCH, not blocker. `.omo/plans/catsnsoup-inspired-progression.md:159` still has `- [ ] 10...`, which matches the process rule. The Todo 10 evidence file also contains an earlier `SCAN_FAIL`, but later final scans and my current tests are green except for the direct unused-symbol slop probe.
- dirty_worktree: WATCH. The worktree is broadly dirty and Todo 11 ran in parallel. I reviewed current source after both changes. No Todo 11 UI conflict was found that breaks audio routing.
- flaky_tests: PASS with residual risk. The requested Vitest suites and full suite passed in this run. Audio tests use fake `SoundPlayer` call arrays and do not rely on speakers, network, sleeps, or wall-clock audio playback.
- misleading_success_output: FAIL. The prior code-review report claims no slop, but the current stricter unused-symbol probe finds dead-code imports. The task evidence also contains an intermediate `SCAN_FAIL`, so reading only success prose would be misleading.
- malformed_input: PASS. Cue routing is typed by `AudioCue`, source generation produces `data:audio/wav;base64` strings, and current scans found no external audio URLs or official Cats & Soup audio references.

## exactEvidenceGaps

- The code-review artifact's `omo:remove-ai-slops`/`omo:programming` coverage is unsupported because it missed unused imports in current touched source.
- The standard `npm run typecheck` does not enable `noUnusedLocals`; the stricter programming/slop probe is therefore required to catch this class.
- The audio functionality itself has no blocking evidence gap found in current source/tests.

## final

Recommendation: REJECT
AdversarialVerify verdict: needs-fix
