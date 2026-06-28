# catsnsoup-inspired-progression - Work Plan

## TL;DR (For humans)
**What you'll get:** 현재 해저 원정 게임에 Cats & Soup의 핵심 감성인 고양이 성장, 장비 업그레이드, 수족관 꾸미기, 도감 보상, 작은 로컬 이벤트, 부드러운 사운드 피드백을 붙입니다. 원작을 복제하지 않고 "고양이 해저탐험단"의 수족관과 원정 루프로 번역합니다.

**Why this approach:** 이미 구현된 원정, 도감, 수족관, 오프라인 보상 루프가 좋은 기반입니다. 그래서 새 게임을 만들지 않고 저장 스키마와 테스트를 먼저 단단히 만든 뒤, 기존 패널과 PixiJS 장면에 성장 레이어를 얹습니다.

**What it will NOT do:** 광고, 결제, 프리미엄 재화, 원격 라이브 이벤트, 원작 아트/명칭/확률표 복제는 하지 않습니다. React/Vue/Phaser/Three 같은 새 프레임워크도 도입하지 않습니다.

**Effort:** Large
**Risk:** Medium - 저장 스키마, 경제 밸런스, DOM UI, PixiJS 장면, 브라우저 QA를 함께 건드립니다.
**Decisions I made for you:** UNCLEAR 요청으로 보고 기본값을 채택했습니다: 로컬-first, 무과금/무광고, 기존 5개 메뉴 유지, 연구 포인트는 고양이 성장에, 조개는 장비/장식에 우선 사용, PocketBase는 선택적 동기화만 유지합니다.

Your next move: `$omo:start-work .omo/plans/catsnsoup-inspired-progression.md`로 실행을 시작하거나, 특정 기본값을 바꾸라고 지시하세요. Full execution detail follows below.

---

> TL;DR (machine): Large, medium-risk local-first Vite/PixiJS progression expansion with tests, save migration, cat/equipment growth, aquarium decorations, milestones, local mini-events, audio, docs, and browser QA.

## Scope
### Must have
- Add a Vitest-based test harness before gameplay behavior changes.
- Preserve current local saves from `cat-undersea-expedition-save-v1`; missing new fields must normalize to safe defaults.
- Add typed persisted state for cat progress, equipment levels, owned/placed decorations, claimed milestones, and local event progress.
- Define every new persisted field with explicit defaults, min/max clamps, and save-merge behavior before feature code uses it.
- Add cat level and affection systems using existing cats, research points, expeditions, and discoveries.
- Add equipment upgrade levels and deterministic stat scaling for the existing three equipment items.
- Add aquarium decoration definitions, purchase/place state, passive income modifiers, and visible PixiJS decoration rendering.
- Add creature collection milestones with one-time rewards and no duplicate claim exploit.
- Add local non-expiring cozy event cards inspired by Cats & Soup events, implemented as static one-shot local goals.
- Add soft local audio feedback for claim, upgrade, decoration placement, milestone, and event claim.
- Update Korean and English copy for every new UI surface.
- Update docs for the implemented design, economy, QA, and remaining tasks.
- Verify through unit tests, typecheck, build, and real browser QA on production preview.

### Must NOT have (guardrails, anti-slop, scope boundaries)
- No ads, purchases, premium currency, paid passes, time-limited pressure, account requirement, or remote event dependency.
- No copied Cats & Soup art, recipes, facility names, shop prices, probability tables, UI layouts, music, or proprietary content.
- No new React, Vue, Next, Phaser, Unity, Three.js, server rendering, or Node backend.
- No external art assets. Continue PixiJS vector placeholders and existing underwater design tokens.
- No PocketBase schema expansion unless a type or save compatibility issue forces a small placeholder update.
- No new permanent bottom-menu tab unless mobile and desktop QA proves it fits. Prefer sub-sections inside existing Cats, Equipment, Aquarium, and Dex panels.
- No weakening reduced-motion behavior, accessibility labels, local-first playability, or offline reward behavior.

## Verification strategy
> Zero human intervention - all verification is agent-executed.
- Test decision: TDD with Vitest for domain and persistence behavior. Each behavior todo must capture RED then GREEN output in its evidence file before product code is considered complete.
- Test placement: co-locate unit tests as `*.test.ts` beside the implementation. Use Vitest node environment for systems and persistence. Use `// @vitest-environment happy-dom` only in DOM UI tests. Put browser specs under `apps/web/e2e/*.spec.ts`.
- Browser decision: Playwright-driven production preview QA for user-visible panels and PixiJS canvas behavior.
- Browser setup decision: add `playwright.config.ts` with `webServer` command `npm run preview -- --host 127.0.0.1 --port 4173`, screenshots under `.omo/evidence/`, and an `npm run qa:browser` script that runs Chromium specs.
- Required final commands:
  - `cd /Users/hanseunghun/cod25new/01. idle-heal/apps/web && npm run typecheck`
  - `cd /Users/hanseunghun/cod25new/01. idle-heal/apps/web && npm run build`
  - `cd /Users/hanseunghun/cod25new/01. idle-heal/apps/web && npm run test -- --run --reporter=verbose`
  - `cd /Users/hanseunghun/cod25new/01. idle-heal/apps/web && npm run qa:browser -- --project=chromium`
- Evidence root: `/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/`
- Every todo writes one evidence file named `.omo/evidence/task-<N>-catsnsoup-inspired-progression.txt` or `.png` for screenshots.
- Existing external research evidence lives under `.omo/ultraresearch/20260627-203704/`.

## Execution strategy
### Parallel execution waves
- Wave 1 foundation: Todos 1, 2, and 3. These prepare tests, save schema, and design docs. Todo 2 depends on Todo 1 for tests.
- Wave 2 progression core: Todos 4, 5, and 6. Cat growth, equipment upgrades, and economy integration can be split after the save model exists.
- Wave 3 aquarium and goals: Todos 7, 8, and 9. Decorations, collection milestones, and local events can run after the save model and economy helpers are available.
- Wave 4 polish and proof: Todos 10, 11, and 12. Audio, responsive/copy polish, and full browser QA run after all gameplay surfaces exist.

### Dependency matrix
| Todo | Depends on | Blocks | Can parallelize with |
| --- | --- | --- | --- |
| 1. Test harness | none | 2-12 | none |
| 2. Save schema foundation | 1 | 4-9, 12 | 3 |
| 3. Research and docs contract | 1 | 12 | 2 |
| 4. Cat growth and affection | 2 | 6, 9, 12 | 5 |
| 5. Equipment upgrade loop | 2 | 6, 12 | 4 |
| 6. Economy and expedition integration | 4, 5 | 8, 9, 12 | 7 after 2 |
| 7. Aquarium decorations | 2 | 8, 12 | 6 after 4 and 5 begin |
| 8. Collection milestones | 6, 7 | 9, 12 | none |
| 9. Local cozy events | 4, 6, 8 | 12 | 10 after event sounds are known |
| 10. Audio feedback | 4, 5, 7, 8, 9 | 12 | 11 |
| 11. UI, i18n, and responsive polish | 4-9 | 12 | 10 |
| 12. Final browser QA and docs closeout | 1-11 | final verification | none |

## Todos
> Implementation + Test = ONE todo. Never separate.
<!-- APPEND TASK BATCHES BELOW THIS LINE WITH edit/apply_patch - never rewrite the headers above. -->

- [x] 1. Add Vitest, happy-dom, and browser QA harnesses
  What to do / Must NOT do: Add `vitest` and `happy-dom` as dev dependencies using the existing npm lockfile workflow. Add `vitest.config.ts`, `npm run test`, and `npm run test:watch`. Add `playwright.config.ts` and `npm run qa:browser` with preview webServer `npm run preview -- --host 127.0.0.1 --port 4173`. Add tests for current `EconomySystem`, `DiscoverySystem`, `AquariumSystem`, `OfflineRewardSystem`, and `localSave` behavior before changing gameplay. Co-locate unit tests as `*.test.ts`; UI tests must opt into `// @vitest-environment happy-dom`; browser specs must live in `apps/web/e2e/*.spec.ts`. Do not introduce Jest, Bun-only test commands, jsdom, or snapshot-only tests.
  Parallelization: Wave 1 | Blocked by: none | Blocks: all behavior todos
  References (executor has NO interview context - be exhaustive): apps/web/package.json:6-24, apps/web/tsconfig.json:1-23, docs/CODEX_TASKS.md:13-21, apps/web/src/game/systems/EconomySystem.ts:22-50, apps/web/src/game/systems/DiscoverySystem.ts:20-67, apps/web/src/game/systems/AquariumSystem.ts:5-48, apps/web/src/game/systems/OfflineRewardSystem.ts:5-19, apps/web/src/lib/localSave.ts:21-134, .omo/ultraresearch/20260627-203704/wave-1-codebase-qa.md
  Acceptance criteria (agent-executable): `cd /Users/hanseunghun/cod25new/01. idle-heal/apps/web && npm run test -- --run --reporter=verbose` exits 0 and covers at least one happy and one edge case for each listed system. `npm run qa:browser -- --list` exits 0 after the browser config is added. Evidence file contains an initial RED run for at least one newly added test and the final GREEN run.
  QA scenarios (name the exact tool + invocation): happy: `cd /Users/hanseunghun/cod25new/01. idle-heal/apps/web && npm run test -- --run src/game/systems src/lib --reporter=verbose | tee ../../.omo/evidence/task-1-catsnsoup-inspired-progression.txt`; failure: run the same invocation and require the named corrupt-save test to prove invalid JSON/schema removes or rejects the save without throwing, with output in the same evidence file.
  Commit: suggested only | test(web): add vitest coverage for current idle systems

- [x] 2. Extend persisted state with safe migration defaults
  What to do / Must NOT do: Add minimal static key/data files before schema filtering: `apps/web/src/game/data/decorations.ts`, `apps/web/src/game/data/collectionMilestones.ts`, `apps/web/src/game/data/localEvents.ts`, and `apps/web/src/game/data/progressionEconomy.ts`. Extend `GameState` and `PersistedGameState` with `catProgress: Record<CatKey, { level: 1..10; affection: 0..100 }>`, `equipmentLevels: Record<EquipmentKey, 1..10>`, `ownedDecorationKeys: readonly DecorationKey[]`, `placedDecorations: readonly { slot: DecorationSlotKey; decorationKey: DecorationKey }[]`, `claimedMilestoneKeys: readonly MilestoneKey[]`, and `localEventProgress: Record<EventKey, { progress: integer >= 0; claimed: boolean }>`. Defaults: all current cats `{ level: 1, affection: 0 }`, all current equipment level `1`, empty owned/placed decorations, empty claimed milestones, and all local events `{ progress: 0, claimed: false }`. Slots are `backLeft`, `backRight`, `frontLeft`, and `frontRight`; each slot holds at most one decoration, and a decoration key can be placed in only one slot in MVP. Normalize missing legacy fields to defaults in `parsePersistedGameState`. Update `saveMerge.ts`: levels and affection take max after clamping, owned decorations and claimed milestones use set union, local event progress uses max progress and `claimed` OR, and placed decorations prefer the newer save per slot while dropping unknown keys and duplicate placements. Do not change the localStorage key, delete existing saves, or require PocketBase login.
  Parallelization: Wave 1 | Blocked by: 1 | Blocks: 4-9, 12
  References (executor has NO interview context - be exhaustive): apps/web/src/game/stores/gameStore.ts:26-58, apps/web/src/game/stores/gameStore.ts:65-110, apps/web/src/lib/localSave.ts:9-34, apps/web/src/lib/localSave.ts:64-134, apps/web/src/game/systems/SaveSystem.ts:33-49, apps/web/src/lib/saveMerge.ts if merge types fail, .omo/drafts/catsnsoup-inspired-progression.md:11-29
  Acceptance criteria (agent-executable): A legacy save object containing only the current persisted fields parses to the new `PersistedGameState` with all new fields populated by deterministic defaults. Unknown cat/equipment/creature/decoration/milestone/event keys are filtered at the boundary. Negative progress, level `0`, level above `10`, affection below `0`, affection above `100`, duplicate decorations, duplicate slot placements, and duplicate claimed keys are clamped or deduped by tests.
  QA scenarios (name the exact tool + invocation): happy: `cd /Users/hanseunghun/cod25new/01. idle-heal/apps/web && npm run test -- --run src/lib/localSave.test.ts src/lib/saveMerge.test.ts --reporter=verbose | tee ../../.omo/evidence/task-2-catsnsoup-inspired-progression.txt`; failure: run the same invocation and require named tests for unknown keys, negative progress, duplicate placement, and merge conflicts, with output in the same evidence file.
  Commit: suggested only | feat(save): add progression state migration defaults

- [x] 3. Lock the feature contract in docs and static data names
  What to do / Must NOT do: Update `docs/GAME_DESIGN.md`, `docs/ECONOMY.md`, and `docs/CODEX_TASKS.md` to describe the chosen Cats & Soup-inspired translation: undersea cat growth, equipment upgrades, aquarium decorations, collection milestones, and one-shot local mini-events. Add any new `DESIGN.md` component/token notes only if new UI patterns require them. Document the static data owners from Todo 2 and the economy functions in `progressionEconomy.ts`. Do not add 원작 Cats & Soup names, copied facility names, monetization language, or remote live-ops commitments.
  Parallelization: Wave 1 | Blocked by: 1 | Blocks: 12
  References (executor has NO interview context - be exhaustive): docs/GAME_DESIGN.md:3-33, docs/ECONOMY.md:3-66, docs/CODEX_TASKS.md:3-21, docs/ART_DIRECTION.md:3-28, DESIGN.md:1-167, .omo/ultraresearch/20260627-203704/SYNTHESIS.md:30-158
  Acceptance criteria (agent-executable): `rg -n "(?i)\\b(Little Trunk|soup facility|gem purchase)\\b" docs DESIGN.md apps/web/src` returns no matches. `rg -n "(?i)\\b(ad|ads|payment|payments|premium currency|season pass|paid pass|real money|cash shop|in-app purchase|external art assets?|gacha|watch ad)\\b" docs DESIGN.md apps/web/src` returns only negative guardrail lines containing `No`, `no`, `Do not`, `Must NOT`, `will NOT`, `without`, or `avoid`.
  QA scenarios (name the exact tool + invocation): happy: `cd /Users/hanseunghun/cod25new/01. idle-heal && rg -n "cat growth|equipment upgrade|aquarium decoration|collection milestone|local event" docs DESIGN.md | tee .omo/evidence/task-3-catsnsoup-inspired-progression.txt`; failure: run both anti-copy `rg` commands from Acceptance criteria and append results to the same evidence file, then delete or rewrite any positive-scope match.
  Commit: suggested only | docs(game): define cozy progression contract

- [x] 4. Add cat growth and affection systems
  What to do / Must NOT do: Add typed cat progress helpers and a system, for example `CatProgressSystem`, that reads `catProgress` from state and computes level, affection, research training cost, and stat bonuses for existing `CatKey` values. Level cap is `10`; affection cap is `100`; training at level `n` costs `8 + n * 4` research, increases level by `1`, and grants `5` affection. Completing an expedition grants `3` affection to the participating cat. Effective cat bonus is base cat bonus plus `(level - 1)` plus `Math.floor(affection / 20)` for that cat's bonus type. Update `CatCollectionPanel` to show level, affection, bonus preview, and a research-point training action. Do not add new cat roster content beyond the existing three unless every downstream UI/test is also updated.
  Parallelization: Wave 2 | Blocked by: 2 | Blocks: 6, 9, 12 | Can parallelize with: 5
  References (executor has NO interview context - be exhaustive): apps/web/src/game/data/cats.ts:3-77, apps/web/src/game/ui/CatCollectionPanel.ts:18-40, apps/web/src/game/stores/gameStore.ts:26-58, apps/web/src/game/systems/ExpeditionSystem.ts:70-98, apps/web/src/game/systems/EconomySystem.ts:23-40, apps/web/src/game/i18n.ts:15-28, apps/web/src/game/i18nCatalog.ts:30-40 and apps/web/src/game/i18nCatalog.ts:66-76, .omo/ultraresearch/20260627-203704/SYNTHESIS.md:45-58
  Acceptance criteria (agent-executable): Training a cat spends research points, increases that cat's level and affection exactly once, changes computed bonuses, persists after reload parse, refuses training when research points are insufficient, and refuses level `10` training without mutating currency.
  QA scenarios (name the exact tool + invocation): happy: `cd /Users/hanseunghun/cod25new/01. idle-heal/apps/web && npm run test -- --run src/game/systems/CatProgressSystem.test.ts src/game/ui/CatCollectionPanel.test.ts --reporter=verbose | tee ../../.omo/evidence/task-4-catsnsoup-inspired-progression.txt`; failure: run the same invocation and require named tests for insufficient research and level-cap no-op, with output in the same evidence file.
  Commit: suggested only | feat(cats): add local cat growth and affection

- [x] 5. Add equipment upgrade levels and costs
  What to do / Must NOT do: Add an equipment upgrade system that derives level-based bonuses from existing equipment definitions and persisted `equipmentLevels`. Level cap is `10`. Costs live in `progressionEconomy.ts`: beginner diving suit costs `30 + 18 * (currentLevel - 1)` shells, small oxygen tank costs `28 + 16 * (currentLevel - 1)` shells, and underwater camera costs `24 + 14 * (currentLevel - 1)` shells. Effective depth/oxygen equipment bonus adds `2 * (level - 1)` to the matching stat; camera discovery bonus adds `0.015 * (level - 1)` before the existing discovery cap. Update `EquipmentPanel` to show current level, next bonus, cost, and an upgrade action. Do not randomize upgrades, add shop/chest mechanics, or spend research points on equipment in this MVP.
  Parallelization: Wave 2 | Blocked by: 2 | Blocks: 6, 12 | Can parallelize with: 4
  References (executor has NO interview context - be exhaustive): apps/web/src/game/data/equipment.ts:3-73, apps/web/src/game/ui/EquipmentPanel.ts:18-39, apps/web/src/game/systems/ExpeditionSystem.ts:49-63, apps/web/src/game/systems/ExpeditionSystem.ts:161-193, apps/web/src/game/systems/EconomySystem.ts:43-49, apps/web/src/game/i18nCatalog.ts:31-32 and apps/web/src/game/i18nCatalog.ts:67-68, .omo/ultraresearch/20260627-203704/SYNTHESIS.md:59-70
  Acceptance criteria (agent-executable): Upgrading owned equipment spends currency, increases the persisted level, increases the computed expedition stat/reward effect, and blocks upgrades when currency is insufficient or equipment is not owned.
  QA scenarios (name the exact tool + invocation): happy: `cd /Users/hanseunghun/cod25new/01. idle-heal/apps/web && npm run test -- --run src/game/systems/EquipmentUpgradeSystem.test.ts src/game/ui/EquipmentPanel.test.ts --reporter=verbose | tee ../../.omo/evidence/task-5-catsnsoup-inspired-progression.txt`; failure: run the same invocation and require named tests for non-owned equipment, insufficient shell coins, and level-cap no-op, with output in the same evidence file.
  Commit: suggested only | feat(equipment): add deterministic gear upgrades

- [x] 6. Integrate cat and equipment progression into expedition economy
  What to do / Must NOT do: Replace static cat level and raw equipment bonus reads in expedition/economy calculations with derived progress-aware helpers. Update `ExpeditionPanel` choice details to show effective depth, oxygen, discovery chance, duration, shell reward, and research reward preview for the current loadout. Keep one active expedition only. Do not make rewards depend on wall-clock beyond existing expedition duration/offline rules.
  Parallelization: Wave 2 | Blocked by: 4, 5 | Blocks: 8, 9, 12 | Can parallelize with: 7 after 2
  References (executor has NO interview context - be exhaustive): apps/web/src/game/systems/ExpeditionSystem.ts:36-68, apps/web/src/game/systems/ExpeditionSystem.ts:121-193, apps/web/src/game/systems/EconomySystem.ts:23-50, apps/web/src/game/systems/DiscoverySystem.ts:42-50, apps/web/src/game/ui/ExpeditionPanel.ts:52-218, apps/web/src/game/ui/Hud.ts:29-47, docs/ECONOMY.md:9-66
  Acceptance criteria (agent-executable): Effective cat/equipment levels alter requirement checks, duration, discovery chance, and rewards in tests. UI preview values match system calculations for at least two loadouts.
  QA scenarios (name the exact tool + invocation): happy: `cd /Users/hanseunghun/cod25new/01. idle-heal/apps/web && npm run test -- --run src/game/systems/ExpeditionSystem.test.ts src/game/systems/EconomySystem.test.ts src/game/ui/ExpeditionPanel.test.ts --reporter=verbose | tee ../../.omo/evidence/task-6-catsnsoup-inspired-progression.txt`; failure: run the same invocation and require the named low-depth loadout test to prove it remains blocked before upgrade and becomes allowed only after the exact tested upgrade path.
  Commit: suggested only | feat(expedition): apply progression to rewards and requirements

- [x] 7. Add aquarium decoration data, purchase, placement, and rendering
  What to do / Must NOT do: Add static decoration definitions with `DecorationKey`, name, cost, biome/theme, passive bonus, allowed slots, and PixiJS vector render metadata. Use the four-slot model from Todo 2: `backLeft`, `backRight`, `frontLeft`, `frontRight`. Add purchase/place/remove helpers to `AquariumSystem` or a new narrow `DecorationSystem`. Purchase is once per decoration key, placement applies passive income only while placed, remove keeps ownership and gives no refund, and duplicate placements are rejected. Update `AquariumPanel` with a compact sub-section for owned and locked decorations. Update `AquariumTank` or a new entity to render placed decorations behind creatures. Do not add drag-and-drop editor complexity unless the slot model cannot satisfy placement.
  Parallelization: Wave 3 | Blocked by: 2 | Blocks: 8, 12 | Can parallelize with: 6 after 4 and 5 begin
  References (executor has NO interview context - be exhaustive): apps/web/src/game/systems/AquariumSystem.ts:8-33, apps/web/src/game/ui/AquariumPanel.ts:33-66, apps/web/src/game/scenes/AquariumScene.ts:9-55, apps/web/src/game/entities/AquariumTank.ts:6-86, apps/web/src/styles.css:257-486, docs/CODEX_TASKS.md:17-19, .omo/ultraresearch/20260627-203704/SYNTHESIS.md:85-97
  Acceptance criteria (agent-executable): Purchasing a decoration spends shells once, stores ownership, placing it stores one visible slot, passive shell-per-second changes by the documented amount while placed, remove preserves ownership and removes the passive bonus, and reload preserves ownership/placement.
  QA scenarios (name the exact tool + invocation): happy: `cd /Users/hanseunghun/cod25new/01. idle-heal/apps/web && npm run test -- --run src/game/systems/DecorationSystem.test.ts src/game/systems/AquariumSystem.test.ts src/game/entities/AquariumTank.test.ts --reporter=verbose | tee ../../.omo/evidence/task-7-catsnsoup-inspired-progression.txt`; failure: run the same invocation and require named tests for unowned placement, duplicate placement, occupied slot replacement, and no-refund remove, with output in the same evidence file.
  Commit: suggested only | feat(aquarium): add local decoration placement

- [x] 8. Add collection milestones and decoration unlocks
  What to do / Must NOT do: Add milestone definitions for discovered creature counts 3, 6, 9, and 12, with one-time local rewards such as shells, research, and decoration unlocks. Update `CreatureDexPanel` and `CreatureDiscoveryModal` to surface milestone progress and claims. Store claimed milestone keys. Do not use random probability tables, hidden pity counters, or seasonal limited items in this todo.
  Parallelization: Wave 3 | Blocked by: 6, 7 | Blocks: 9, 12
  References (executor has NO interview context - be exhaustive): apps/web/src/game/data/creatures.ts:3-157, apps/web/src/game/ui/CreatureDexPanel.ts:18-45, apps/web/src/game/ui/CreatureDiscoveryModal.ts, apps/web/src/game/systems/DiscoverySystem.ts:23-67, apps/web/src/game/systems/ExpeditionSystem.ts:80-98, apps/web/src/game/ui/FloatingTextLayer.ts, .omo/ultraresearch/20260627-203704/SYNTHESIS.md:72-84
  Acceptance criteria (agent-executable): Discovering enough unique creatures makes the next milestone claimable, claiming grants reward exactly once, claimed state persists, and duplicate discovery does not re-open the same reward.
  QA scenarios (name the exact tool + invocation): happy: `cd /Users/hanseunghun/cod25new/01. idle-heal/apps/web && npm run test -- --run src/game/systems/CollectionMilestoneSystem.test.ts src/game/ui/CreatureDexPanel.test.ts --reporter=verbose | tee ../../.omo/evidence/task-8-catsnsoup-inspired-progression.txt`; failure: run the same invocation and require the named duplicate-claim test to prove re-clicking a claimed milestone changes neither currency nor decoration ownership.
  Commit: suggested only | feat(collection): add creature milestone rewards

- [x] 9. Add local cozy event cards
  What to do / Must NOT do: Add static local event definitions with non-expiring one-shot goals such as completing coral expeditions, training a cat, placing a decoration, or claiming a milestone. Each event has a stable `EventKey`, target count, reward, progress action kind, and `claimed` flag. Event progress is monotonic and idempotent per action call: record only the intended local action, clamp progress to target, and never reset or repeat after claim in this MVP. Add a compact event sub-section inside an existing panel, preferably Expedition or Aquarium, rather than a new bottom tab. Persist progress and claimed event rewards. Do not use real dates, server time, ads, paid refreshes, daily streak pressure, repeatable cycles, or remote content.
  Parallelization: Wave 3 | Blocked by: 4, 6, 8 | Blocks: 12 | Can parallelize with: 10 after event reward names are known
  References (executor has NO interview context - be exhaustive): apps/web/src/game/stores/gameStore.ts:26-58, apps/web/src/game/ui/ExpeditionPanel.ts:52-218, apps/web/src/game/ui/AquariumPanel.ts:33-66, apps/web/src/game/systems/ExpeditionSystem.ts:70-98, apps/web/src/game/systems/AquariumSystem.ts:20-33, apps/web/src/game/i18n.ts:1-132, apps/web/src/game/i18nTypes.ts:52-177, apps/web/src/game/i18nCatalog.ts:3-81, .omo/ultraresearch/20260627-203704/SYNTHESIS.md:98-109
  Acceptance criteria (agent-executable): Each event goal progresses from the relevant local action, displays progress and reward, can be claimed once, persists through save/load, and never depends on real-world date or network.
  QA scenarios (name the exact tool + invocation): happy: `cd /Users/hanseunghun/cod25new/01. idle-heal/apps/web && npm run test -- --run src/game/systems/LocalEventSystem.test.ts src/game/ui/ExpeditionPanel.test.ts src/game/ui/AquariumPanel.test.ts --reporter=verbose | tee ../../.omo/evidence/task-9-catsnsoup-inspired-progression.txt`; failure: run the same invocation and require named tests proving incomplete events cannot be claimed, claimed events cannot pay twice, and event progress does not change from unrelated actions.
  Commit: suggested only | feat(events): add local cozy event goals

- [x] 10. Replace placeholder audio with soft local feedback
  What to do / Must NOT do: Replace the placeholder with an injectable `SoundPlayer` wrapper around Howler. Generate tiny local oscillator WAV data URIs or equivalent in-code audio buffers for claim, discovery, upgrade, decoration placement, milestone, and event claim. Wire calls from panels/systems where state changes succeed. Tests use a fake `SoundPlayer` and must not rely on speakers. Preserve mute behavior and keep volume low. Do not import external music or official Cats & Soup audio.
  Parallelization: Wave 4 | Blocked by: 4, 5, 7, 8, 9 | Blocks: 12 | Can parallelize with: 11
  References (executor has NO interview context - be exhaustive): apps/web/src/game/systems/AudioSystem.ts:1-28, apps/web/src/game/GameApp.ts:61-99, apps/web/src/game/ui/ExpeditionPanel.ts:191-217, docs/CODEX_TASKS.md:20, .omo/ultraresearch/20260627-203704/SYNTHESIS.md:110-120
  Acceptance criteria (agent-executable): Successful claim, discovery, upgrade, decoration placement, milestone claim, and event claim call distinct audio methods. Muted/disabled audio produces no play attempt. Tests cover method routing without relying on real speakers.
  QA scenarios (name the exact tool + invocation): happy: `cd /Users/hanseunghun/cod25new/01. idle-heal/apps/web && npm run test -- --run src/game/systems/AudioSystem.test.ts src/game/ui --reporter=verbose | tee ../../.omo/evidence/task-10-catsnsoup-inspired-progression.txt`; failure: run the same invocation and require named muted-state tests proving each action succeeds silently and fake `SoundPlayer` observes no playback.
  Commit: suggested only | feat(audio): add soft local feedback cues

- [x] 11. Polish UI, copy, i18n, and responsive layout
  What to do / Must NOT do: Add all Korean and English strings for new states. Keep UI dense and panel-based, following `DESIGN.md`. Add stable dimensions for new buttons/cards. Add or extend a responsive progression-panels Playwright spec using the `qa:browser` harness from Todo 1. Ensure panel text does not overflow on 375px mobile and 1280px desktop. Keep reduced-motion behavior intact. Do not add emojis, decorative blobs, raw colors outside tokens, or visible instructional marketing copy.
  Parallelization: Wave 4 | Blocked by: 4-9 | Blocks: 12 | Can parallelize with: 10
  References (executor has NO interview context - be exhaustive): DESIGN.md:1-167, apps/web/src/styles.css:3-551, apps/web/src/game/i18n.ts:1-132, apps/web/src/game/i18nTypes.ts:52-177, apps/web/src/game/i18nCatalog.ts:3-81, apps/web/src/game/ui/dom.ts:1-75, apps/web/src/game/ui/BottomMenu.ts:12-45, apps/web/src/game/GameApp.ts:200-234
  Acceptance criteria (agent-executable): `npm run typecheck` catches no missing translation keys. Browser screenshots at 375x812 and 1280x800 show no clipped buttons, horizontal scroll, text overlap, or inaccessible disabled states.
  QA scenarios (name the exact tool + invocation): happy: `cd /Users/hanseunghun/cod25new/01. idle-heal/apps/web && npm run qa:browser -- --grep "responsive progression panels" | tee ../../.omo/evidence/task-11-catsnsoup-inspired-progression.txt`; failure: run the same invocation and require the spec to set viewport to 375x812, switch every panel/sub-section, screenshot `.omo/evidence/task-11-mobile.png`, and fail if `document.documentElement.scrollWidth > window.innerWidth`.
  Commit: suggested only | feat(ui): polish progression panels and translations

- [x] 12. Run full production browser QA and close docs
  What to do / Must NOT do: Extend the Playwright QA spec from Todo 11 into a full progression flow. Run production build plus preview. QA must clear localStorage, start from a fresh game, train a cat, upgrade gear, start/complete an expedition through a controlled state setup, claim a creature/milestone, buy/place decoration, claim a local event, reload, and verify state persists. Also test a legacy save migration fixture in browser storage. Update docs with final behavior and remaining known limits. Do not claim completion from tests alone.
  Parallelization: Wave 4 | Blocked by: 1-11 | Blocks: final verification
  References (executor has NO interview context - be exhaustive): apps/web/package.json:6-24, apps/web/src/main.ts:1-31, apps/web/src/game/GameApp.ts:102-137, apps/web/src/lib/localSave.ts:9-134, apps/web/src/game/ui/SyncDebugPanel.ts if sync/debug state is visible, docs/GAME_DESIGN.md:3-33, docs/ECONOMY.md:3-66, docs/CODEX_TASKS.md:3-21
  Acceptance criteria (agent-executable): `npm run typecheck`, `npm run build`, `npm run test -- --run --reporter=verbose`, and `npm run qa:browser -- --project=chromium` all exit 0. Evidence includes at least two screenshots: `.omo/evidence/task-12-catsnsoup-desktop.png` and `.omo/evidence/task-12-catsnsoup-mobile.png`.
  QA scenarios (name the exact tool + invocation): happy: `cd /Users/hanseunghun/cod25new/01. idle-heal/apps/web && npm run build && npm run qa:browser -- --project=chromium | tee ../../.omo/evidence/task-12-catsnsoup-inspired-progression.txt`; failure: run the same invocation and require the legacy-save spec to inject a save missing new fields, reload, screenshot `.omo/evidence/task-12-legacy-migration.png`, and assert defaults render without console errors or save deletion.
  Commit: suggested only | chore(qa): verify catsnsoup progression through browser

## Final verification wave
> Runs in parallel after ALL todos. ALL must APPROVE. Surface results and wait for the user's explicit okay before declaring complete.
- [x] F1. Plan compliance audit: run this exact command from repo root. Passing means it prints `PASS plan compliance` and exits 0.
  ```bash
  python3 - <<'PY'
  from pathlib import Path
  import re
  import sys

  path = Path(".omo/plans/catsnsoup-inspired-progression.md")
  evidence_path = Path(".omo/evidence/f1-plan-compliance-catsnsoup-inspired-progression.txt")
  text = path.read_text()
  violations = []
  expected_headers = [
      "## TL;DR (For humans)",
      "## Scope",
      "## Verification strategy",
      "## Execution strategy",
      "## Todos",
      "## Final verification wave",
      "## Commit strategy",
      "## Success criteria",
  ]
  headers = [line for line in text.splitlines() if line.startswith("## ")]
  if headers != expected_headers:
      violations.append(f"headers mismatch: {headers!r}")
  for token in ("<" + "fill", "<" + "...", "TODO" + "_PLACEHOLDER"):
      if token in text:
          violations.append(f"placeholder token present: {token}")
  try:
      todos_section = text.split("## Todos", 1)[1].split("## Final verification wave", 1)[0]
  except IndexError:
      todos_section = ""
      violations.append("missing ## Todos or ## Final verification wave section")
  todo_matches = list(re.finditer(r"(?m)^- \[[ x]\] (\d+)\. ", todos_section))
  todo_ids = [int(match.group(1)) for match in todo_matches]
  if todo_ids != list(range(1, 13)):
      violations.append(f"todo ids mismatch: {todo_ids!r}")
  required = [
      "References" + " (executor has NO interview context - be exhaustive):",
      "Acceptance criteria" + " (agent-executable):",
      "QA scenarios" + " (name the exact tool + invocation):",
      "Commit:" + " suggested only",
  ]
  todo_blocks = []
  for index, match in enumerate(todo_matches):
      end = todo_matches[index + 1].start() if index + 1 < len(todo_matches) else len(todos_section)
      todo_blocks.append(todos_section[match.start():end])
  for index, block in zip(todo_ids, todo_blocks):
      for marker in required:
          if marker not in block:
              violations.append(f"todo {index} missing marker: {marker}")
  final_commands = [
      "npm run typecheck",
      "npm run build",
      "npm run test -- --run --reporter=verbose",
      "npm run qa:browser -- --project=chromium",
  ]
  for command in final_commands:
      if command not in text:
          violations.append(f"missing final command: {command}")
  if violations:
      output = "FAIL plan compliance\n" + "\n".join(violations)
      evidence_path.write_text(output + "\n")
      print(output)
      sys.exit(1)
  output = "PASS plan compliance"
  evidence_path.write_text(output + "\n")
  print(output)
  PY
  ```
- [x] F2. Code quality review: run this exact command after execution. Passing means typecheck exits 0, the forbidden-pattern scan exits 0, the LOC audit prints no oversized source files outside data/catalog allowlist, and the output is saved.
  ```bash
  set -e
  set -o pipefail
  cd "/Users/hanseunghun/cod25new/01. idle-heal/apps/web" && npm run typecheck 2>&1 | tee ../../.omo/evidence/f2-code-quality-catsnsoup-inspired-progression.txt
  cd "/Users/hanseunghun/cod25new/01. idle-heal" && python3 - <<'PY' 2>&1 | tee -a .omo/evidence/f2-code-quality-catsnsoup-inspired-progression.txt
  from pathlib import Path
  import re
  import sys

  source_root = Path("apps/web/src")
  forbidden = re.compile(r"\b(as any|: any|@ts-ignore|@ts-expect-error)\b")
  bad = []
  oversized = []
  allowed_oversized = {
      Path("apps/web/src/game/i18nCatalog.ts"),
  }
  for path in source_root.rglob("*.ts"):
      text = path.read_text()
      for line_number, line in enumerate(text.splitlines(), start=1):
          if forbidden.search(line):
              bad.append(f"{path}:{line_number}:{line.strip()}")
      pure_lines = [
          line for line in text.splitlines()
          if line.strip() and not line.strip().startswith("//")
      ]
      if len(pure_lines) > 250 and path not in allowed_oversized and "/data/" not in path.as_posix():
          oversized.append(f"{path}:{len(pure_lines)}")
  if bad or oversized:
      print("FORBIDDEN")
      print("\n".join(bad + oversized))
      sys.exit(1)
  print("PASS code quality scan")
  PY
  ```
- [x] F3. Real manual QA: run these exact commands after execution. Passing means both commands exit 0, Playwright records no console errors, the canvas pixel probe is nonblank, localStorage persistence and legacy migration assertions pass, and the screenshots exist.
  ```bash
  set -e
  set -o pipefail
  cd "/Users/hanseunghun/cod25new/01. idle-heal/apps/web" && npm run build 2>&1 | tee ../../.omo/evidence/f3-build-catsnsoup-inspired-progression.txt
  cd "/Users/hanseunghun/cod25new/01. idle-heal/apps/web" && npm run qa:browser -- --project=chromium 2>&1 | tee ../../.omo/evidence/f3-browser-catsnsoup-inspired-progression.txt
  test -s "/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/task-12-catsnsoup-desktop.png"
  test -s "/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/task-12-catsnsoup-mobile.png"
  ```
- [x] F4. Scope fidelity: run this exact command from repo root. Passing means it prints `PASS scope fidelity` and exits 0.
  ```bash
  python3 - <<'PY' | tee .omo/evidence/f4-scope-fidelity-catsnsoup-inspired-progression.txt
  from pathlib import Path
  import re
  import sys

  scanned = [Path("DESIGN.md")]
  scanned.extend(Path("docs").rglob("*.md"))
  scanned.extend(Path("apps/web/src").rglob("*.ts"))
  copied_terms = re.compile(
      r"\b(Little Trunk|soup facility|gem purchase)\b",
      re.IGNORECASE,
  )
  monetization_terms = re.compile(
      r"\b(ad|ads|payment|payments|premium currency|season pass|paid pass|real money|cash shop|in-app purchase|external art assets?|gacha|watch ad|remote live-events?)\b",
      re.IGNORECASE,
  )
  negative_guardrail = re.compile(r"\b(No|no|Do not|Must NOT|will NOT|without|avoid|avoids)\b")
  violations = []
  for path in scanned:
      if not path.exists() or path.is_dir():
          continue
      for line_number, line in enumerate(path.read_text().splitlines(), start=1):
          if copied_terms.search(line):
              violations.append(f"{path}:{line_number}:{line.strip()}")
          elif monetization_terms.search(line) and not negative_guardrail.search(line):
              violations.append(f"{path}:{line_number}:{line.strip()}")
  if violations:
      print("FORBIDDEN")
      print("\n".join(violations))
      sys.exit(1)
  print("PASS scope fidelity")
  PY
  ```

## Commit strategy
- Do not commit automatically unless the user explicitly authorizes commits in the execution turn.
- Keep changes grouped into logical suggested commits:
  1. `test(web): add vitest coverage for idle systems`
  2. `feat(save): add progression state migration defaults`
  3. `docs(game): define cozy progression contract`
  4. `feat(cats): add local cat growth and affection`
  5. `feat(equipment): add deterministic gear upgrades`
  6. `feat(expedition): apply progression to rewards and requirements`
  7. `feat(aquarium): add local decoration placement`
  8. `feat(collection): add creature milestone rewards`
  9. `feat(events): add local cozy event goals`
  10. `feat(audio): add soft local feedback cues`
  11. `feat(ui): polish progression panels and translations`
  12. `chore(qa): verify catsnsoup progression through browser`
- If commits are requested, each commit must pass `npm run typecheck`, the relevant Vitest subset, and any directly affected browser QA before the next commit.
- Final commit footer, if committing from this plan: `Plan: .omo/plans/catsnsoup-inspired-progression.md`

## Success criteria
- A future executor can start from this plan without asking another product or architecture question.
- Existing local saves load and gain deterministic defaults for all new progression fields.
- Cats can gain level/affection and show visible stat impact.
- Equipment can be upgraded and changes expedition requirements/rewards.
- Aquarium decorations can be bought, placed, persisted, rendered, and counted in passive income.
- Creature milestones can be claimed exactly once and visibly reward progress.
- Local cozy event goals progress and claim rewards without network, dates, ads, or premium currency.
- Soft audio feedback plays for successful progression actions and respects mute/disabled state.
- Korean and English UI copy covers every new state.
- `npm run typecheck`, `npm run build`, `npm run test -- --run --reporter=verbose`, and `npm run qa:browser -- --project=chromium` pass.
- Browser QA evidence proves the experience on desktop and mobile production preview with localStorage reset, legacy save migration, and persisted progression after reload.
- Final diff contains no copied Cats & Soup content, monetization mechanics, external art assets, or new frontend/game framework.
