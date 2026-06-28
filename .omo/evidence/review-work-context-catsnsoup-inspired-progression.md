# Review Work Lane 5: Context Mining - Cats & Soup-Inspired Progression

## Recommendation

PASS

## Confidence

HIGH

## Original Intent

The user asked for Cats & Soup functionality to be researched and translated into this local-first undersea idle game. The implementation was expected to add inspired progression depth while staying within the existing project scope: no copied proprietary content, no monetization, no live-service schedules, no external assets, and no required backend or account flow.

## Desired Outcome

The shipped work should preserve the local save path and existing undersea game loop while adding local cat progression, equipment upgrades, placed aquarium decorations, local one-shot events, collection milestones, localized UI, and local/generated audio feedback. It should use the existing PixiJS/Vite structure and optional PocketBase sync only as a non-blocking secondary path.

## Sources Searched

- Git history:
  - `git log --oneline -20 -- <critical files>` for docs, store/save modules, economy/data modules, systems, UI panels, and aquarium tank rendering.
  - `git log --all --regexp-ignore-case --grep='progression\|aquarium\|cat\|save\|Cats & Soup\|catsnsoup' --oneline --decorate`.
  - `git log --all -S'<key terms>' --oneline --decorate --all` for `cat progress`, `equipmentLevels`, `placedDecorations`, `localEvents`, `local save`, `cat-undersea-expedition-save-v1`, `ownedDecorationKeys`, `claimedMilestoneKeys`, `localEventProgress`, `Little Trunk`, and `premium currency`.
- Codebase docs:
  - `DESIGN.md`
  - `docs/GAME_DESIGN.md`
  - `docs/ECONOMY.md`
  - `docs/CODEX_TASKS.md`
  - `docs/ART_DIRECTION.md`
  - `pocketbase/README.md`
  - Root `README.md` was not present.
- Planning/research artifacts:
  - `.omo/plans/catsnsoup-inspired-progression.md`
  - `.omo/drafts/catsnsoup-inspired-progression.md`
  - `.omo/ultraresearch/20260627-203704/SYNTHESIS.md`
  - `.omo/ultraresearch/20260627-203704/wave-1-codebase-feature-surface.md`
  - `.omo/ultraresearch/20260627-203704/wave-1-codebase-qa.md`
  - `.omo/ultraresearch/20260627-203704/wave-1-external-catsnsoup.md`
  - `.omo/ultraresearch/20260627-203704/expansion-log.md`
- Code references/imports and implementation surfaces:
  - `apps/web/src/game/stores/gameStore.ts`
  - `apps/web/src/lib/localSave.ts`
  - `apps/web/src/lib/saveMerge.ts`
  - `apps/web/src/game/data/progressionEconomy.ts`
  - `apps/web/src/game/data/decorations.ts`
  - `apps/web/src/game/data/collectionMilestones.ts`
  - `apps/web/src/game/data/localEvents.ts`
  - `apps/web/src/game/systems/*Progress*`, `*Upgrade*`, `*Decoration*`, `*Milestone*`, `*Event*`, `EconomySystem.ts`, `ExpeditionSystem.ts`, `AquariumSystem.ts`, `DiscoverySystem.ts`
  - `apps/web/src/game/ui/*Panel.ts`, `AquariumLocalEventSection.ts`, `CollectionMilestoneSection.ts`
  - `apps/web/src/game/entities/AquariumTank.ts`
  - `apps/web/src/game/systems/AudioSystem.ts`
  - `apps/web/e2e/progression-flow.spec.ts`
- Comment and guardrail scans:
  - `TODO|FIXME|HACK|XXX|PLACEHOLDER|placeholder`
  - Cats & Soup/source-game facility, monetization, shop, ad, gacha, live-op, external asset, network, backend, and framework terms.
- GitHub:
  - `gh` was available and authenticated as the repo owner.
  - `gh repo view` confirmed `maxcold84/idle-heal`.
  - `gh issue list` and `gh pr list` searches for progression/aquarium/cat/save/catsnsoup/Cats & Soup returned no issues or PRs.

## Discovered Context

- The design docs are explicit that the implementation must be a local aquarium translation of Cats & Soup-style mechanics, not a clone of the forest/cooking/facility/live-service game.
- `docs/GAME_DESIGN.md` requires local-first progression, three cats, three starter equipment items, three biomes, 12 discoveries, one active expedition, one local save, offline cap, four aquarium slots, fixed milestones at 3/6/9/12 discoveries, and static local events with no expiry.
- `docs/ECONOMY.md` makes `progressionEconomy.ts` the shared formula owner and calls out the high-risk rules: deterministic rewards, caps, placed-only decoration income, expedition affection reward, one-time milestones, and no real-world dates or network-backed events.
- `docs/CODEX_TASKS.md` preserves the five existing panels as the UI contract and explicitly rejects permanent new tabs unless QA proves a need.
- `docs/ART_DIRECTION.md` and the plan constrain visuals to cozy undersea vector placeholders and local/generated media only.
- `pocketbase/README.md` confirms PocketBase is optional; local play and local saves must work without login or sync.
- The final plan is narrower than some draft/research ideas: it chose shell-only equipment upgrades and expedition-driven affection, while draft/research notes also mentioned possible research-based equipment knowledge and creature-discovery affection inputs. Those were not carried into the approved plan or current docs.
- Git history did not reveal older hidden product requirements. The relevant `-S` hits point mostly to plan/research/docs commits and not to prior committed implementation behavior that the current patch contradicts.
- GitHub issues and PRs do not contain additional requirements.

## User Outcome Review

From the accessible context, the implemented surfaces align with the user-visible outcome that was requested:

- Local save key `cat-undersea-expedition-save-v1` is preserved and new progression state is modeled as optional/defaulted persisted fields.
- Progression surfaces are wired into the existing cats, equipment, aquarium, and dex flows rather than creating a new app structure.
- Cats grow locally through level/affection state, equipment upgrades are deterministic, decorations are purchased/placed with placed-only passive impact, milestones are one-time collection rewards, and local events are static claimable goals.
- The implementation uses undersea-specific copy/data/rendering and does not introduce copied Cats & Soup names, facility chains, shop schedules, ads, paid currency, gacha/probability tables, external art/audio, or backend-required play.

## Missed Requirements

No blocking missed requirements were found.

Non-blocking context deltas:

- Earlier draft/research mentioned creature discoveries as a possible affection input. The final plan/docs only require expedition affection, so this is not a blocker.
- Earlier draft/research mentioned research-based equipment knowledge. The final plan/docs place equipment upgrades on shell costs through shared economy helpers, so this is not a blocker.
- Research mentioned decoration presets/showroom-like inspiration, but the approved scope intentionally uses fixed owned-only slots and no online showroom/editor complexity.
- Research mentioned pity/guarantee tuning only if QA showed discovery frustration. No context artifact made that a requirement.

## Blocking Issues

None.

## Evidence Gaps

- Root `README.md` is absent, so no root README requirement could be checked.
- No Slack/Notion or external planning connector context was available for this lane.
- Several implementation files are untracked in the current dirty worktree, so git history cannot show committed evolution for those new files.
- This lane did not rerun verification because it was scoped to read-only context mining. Existing final verification evidence was inspected as context but was not used as a substitute for direct requirement review.

## Slop And Programming-Criteria Pass

The context-mining pass applied the remove-ai-slops and programming criteria directly to the reviewed diff shape and evidence:

- No blocking overfit requirement was found where tests merely prove deletion or tautologically mirror removed behavior.
- No context requirement supports adding extra abstraction, parsing, network normalization, live-service handling, or backend dependency beyond the current local-first scope.
- The docs and plan prefer shared typed economy/data helpers, deterministic local state, and focused tests for behavior, which matches the implementation direction from the inspected files.
- This lane does not approve all code quality in isolation; it only finds no missed background requirement that would force scope correction.

## Checked Artifact Paths

- `DESIGN.md`
- `docs/GAME_DESIGN.md`
- `docs/ECONOMY.md`
- `docs/CODEX_TASKS.md`
- `docs/ART_DIRECTION.md`
- `pocketbase/README.md`
- `.omo/plans/catsnsoup-inspired-progression.md`
- `.omo/drafts/catsnsoup-inspired-progression.md`
- `.omo/ultraresearch/20260627-203704/SYNTHESIS.md`
- `.omo/ultraresearch/20260627-203704/wave-1-codebase-feature-surface.md`
- `.omo/ultraresearch/20260627-203704/wave-1-codebase-qa.md`
- `.omo/ultraresearch/20260627-203704/wave-1-external-catsnsoup.md`
- `.omo/ultraresearch/20260627-203704/expansion-log.md`
- `apps/web/src/game/stores/gameStore.ts`
- `apps/web/src/lib/localSave.ts`
- `apps/web/src/lib/saveMerge.ts`
- `apps/web/src/game/data/progressionEconomy.ts`
- `apps/web/src/game/data/decorations.ts`
- `apps/web/src/game/data/collectionMilestones.ts`
- `apps/web/src/game/data/localEvents.ts`
- `apps/web/src/game/systems/CatProgressSystem.ts`
- `apps/web/src/game/systems/EquipmentUpgradeSystem.ts`
- `apps/web/src/game/systems/DecorationSystem.ts`
- `apps/web/src/game/systems/CollectionMilestoneSystem.ts`
- `apps/web/src/game/systems/LocalEventSystem.ts`
- `apps/web/src/game/systems/ExpeditionPlanning.ts`
- `apps/web/src/game/systems/ExpeditionCompletionRewards.ts`
- `apps/web/src/game/systems/ExpeditionSystem.ts`
- `apps/web/src/game/systems/EconomySystem.ts`
- `apps/web/src/game/systems/AquariumSystem.ts`
- `apps/web/src/game/systems/DiscoverySystem.ts`
- `apps/web/src/game/systems/AudioSystem.ts`
- `apps/web/src/game/ui/CatCollectionPanel.ts`
- `apps/web/src/game/ui/EquipmentPanel.ts`
- `apps/web/src/game/ui/AquariumPanel.ts`
- `apps/web/src/game/ui/AquariumLocalEventSection.ts`
- `apps/web/src/game/ui/CollectionMilestoneSection.ts`
- `apps/web/src/game/ui/CreatureDexPanel.ts`
- `apps/web/src/game/ui/CreatureDiscoveryModal.ts`
- `apps/web/src/game/entities/AquariumTank.ts`
- `apps/web/e2e/progression-flow.spec.ts`
- `apps/web/e2e/progression-panels.spec.ts`
