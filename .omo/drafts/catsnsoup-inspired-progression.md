---
slug: catsnsoup-inspired-progression
status: plan-written-awaiting-approval
intent: unclear
pending-action: user approval to execute .omo/plans/catsnsoup-inspired-progression.md
approach: Expand the existing local-first PixiJS idle game with Cats & Soup-inspired cozy progression systems, using current undersea expedition/aquarium concepts rather than copying forest soup, monetization, ads, or live-ops complexity.
---

# Draft: catsnsoup-inspired-progression

## Components (topology ledger)
1. save-schema-foundation | Persist richer progression without breaking existing local saves | active | apps/web/src/game/stores/gameStore.ts:26-58, apps/web/src/lib/localSave.ts:21-34, apps/web/src/game/systems/SaveSystem.ts:33-49
2. cat-growth-affection | Turn static cats into levelable, named, lightly affectionate explorers | active | apps/web/src/game/data/cats.ts:3-77, apps/web/src/game/ui/CatCollectionPanel.ts:18-40, .omo/ultraresearch/20260627-203704/SYNTHESIS.md
3. equipment-upgrades | Turn static equipment into shell/research upgrade sinks with visible expedition impact | active | apps/web/src/game/data/equipment.ts:3-73, apps/web/src/game/ui/EquipmentPanel.ts:18-39, apps/web/src/game/systems/ExpeditionSystem.ts:161-193
4. aquarium-decoration | Add placeable non-premium aquarium decorations that affect passive income and visual density | active | apps/web/src/game/systems/AquariumSystem.ts:8-33, apps/web/src/game/scenes/AquariumScene.ts:9-55, docs/CODEX_TASKS.md:17-19
5. collection-milestones | Add dex/aquarium collection rewards without gacha pressure | active | apps/web/src/game/ui/CreatureDexPanel.ts:18-45, apps/web/src/game/systems/DiscoverySystem.ts:23-50
6. cozy-mini-events | Add local rotating-style short goals inspired by attendance/events, implemented as static one-shot tasks | active | official Cats & Soup store/support research in .omo/ultraresearch/20260627-203704/SYNTHESIS.md
7. audio-polish | Replace no-op/placeholder audio with soft local feedback loops only | active | docs/CODEX_TASKS.md:20, apps/web/src/game/GameApp.ts:61-64, apps/web/src/game/ui/ExpeditionPanel.ts:191-217
8. qa-foundation | Add test runner and browser QA scripts before broad progression changes | active | apps/web/package.json:6-24, docs/CODEX_TASKS.md:15, subagent QA result recorded in .omo/ultraresearch/20260627-203704/wave-1-codebase-qa.md

## Open assumptions (announced defaults)
1. Intent routing | UNCLEAR | User asked to research Cats & Soup in detail and apply it, but did not specify exact mechanics. Research chooses defaults. | reversible before execution
2. Product direction | Undersea Cats & Soup-inspired cozy idle progression | Current project is "고양이 해저탐험단" with underwater art and expedition/aquarium docs. | reversible with plan rewrite
3. Monetization | Exclude ads, premium currency, paid passes, cash shops, and exploitative retention | Current docs explicitly avoid ads, payments, premium currency, login, and external art assets. | reversible only with explicit user direction
4. Live-ops | Use local static mini-events, not remote schedules | Current app is local-first and playable without internet. | reversible if backend work is requested
5. Testing | Add Vitest before behavior changes, then TDD for systems | No test script exists, and docs list Vitest coverage as next task. | reversible but not recommended
6. UX density | Keep existing five-tab navigation, adding sub-sections before new permanent tabs | Bottom menu is already fixed to five main keys and mobile-constrained. | reversible after UI QA
7. Art assets | Continue PixiJS vector placeholders, no external art | Current art direction forbids external assets. | reversible if asset pipeline is requested
8. Cloud | Keep PocketBase optional and not authoritative for this plan | Cloud sync is placeholder/future and local-first is stable. | reversible in a separate backend plan

## Findings (cited - path:lines)
1. Current MVP loop is expedition-first: choose cat, biome, equipment, wait, claim shells/research/creature chance, then grow aquarium. See docs/GAME_DESIGN.md:3-11.
2. Current scope is intentionally small: three cats, three equipment items, three biomes, twelve creatures, one active expedition, local save, offline reward. See docs/GAME_DESIGN.md:13-21.
3. Current visual scope intentionally uses PixiJS vector placeholders and avoids external art. See docs/GAME_DESIGN.md:23-33 and docs/ART_DIRECTION.md:15-28.
4. Implemented MVP already includes Vite, PixiJS, local save, expedition flow, aquarium passive income, offline reward, and PocketBase placeholders. See docs/CODEX_TASKS.md:3-11.
5. Recommended next tasks already include Vitest coverage, cat leveling, equipment upgrade costs, aquarium decoration placement, and audio sprites. See docs/CODEX_TASKS.md:13-21.
6. Game state persists currencies, aquarium level, discovered creatures, owned cats/equipment, active expedition, save timestamps, motion, and language. See apps/web/src/game/stores/gameStore.ts:26-58.
7. Local save boundary uses Zod and the key `cat-undersea-expedition-save-v1`; new persisted fields must be schema-normalized. See apps/web/src/lib/localSave.ts:9-34 and apps/web/src/lib/localSave.ts:64-112.
8. SaveSystem applies offline reward on load and immediately rewrites local save. See apps/web/src/game/systems/SaveSystem.ts:33-49.
9. ExpeditionSystem already gates one active expedition, cat ownership, equipment ownership, depth/oxygen, duration, completion, and reward handoff. See apps/web/src/game/systems/ExpeditionSystem.ts:36-98 and apps/web/src/game/systems/ExpeditionSystem.ts:161-193.
10. EconomySystem is the central shell/research reward seam. See apps/web/src/game/systems/EconomySystem.ts:22-50.
11. AquariumSystem is the central passive income and shell upgrade seam. See apps/web/src/game/systems/AquariumSystem.ts:8-33.
12. DiscoverySystem is binary collection with rarity weighting and no pity/milestone mechanics. See apps/web/src/game/systems/DiscoverySystem.ts:23-67.
13. Cat and equipment panels are currently read-only with empty click handlers. See apps/web/src/game/ui/CatCollectionPanel.ts:18-40 and apps/web/src/game/ui/EquipmentPanel.ts:18-39.
14. Package scripts include dev/build/preview/typecheck, but no test script. See apps/web/package.json:6-24.
15. TypeScript config is strict with noUncheckedIndexedAccess, exactOptionalPropertyTypes, and verbatimModuleSyntax. See apps/web/tsconfig.json:1-23.
16. Official Cats & Soup pages describe the reference game as cozy/idle, with cats cooking, relaxing presentation, cat customization, costumes, photos, fish-fed hearts, BGM/ASMR, recipes/facilities, events, miniroom/showroom, and shops. See .omo/ultraresearch/20260627-203704/SYNTHESIS.md.

## Decisions (with rationale)
1. Translate "cats cook soup" into "cats prepare/return from undersea expeditions and improve the aquarium"; do not change the project premise.
2. Implement cat growth as level plus affection/hearts, but make it earnable from expeditions and creature discoveries, not fish gacha or ad loops.
3. Implement equipment upgrades as a local upgrade sink, not a random chest or paid shop.
4. Implement decorations as undersea tank objects with small passive bonuses and visible PixiJS placement.
5. Implement mini-events as local goal cards, not calendar-gated live content.
6. Use existing currencies first: shell coins for tangible upgrades/decor, research points for cat/equipment knowledge upgrades.
7. Add tests before broad behavior changes because the plan crosses store, save schema, economy, discovery, UI, and browser surfaces.
8. Keep PocketBase work out unless existing sync types break. Local-first behavior is the contract.

## Scope IN
1. Vitest setup for domain systems and save migration coverage.
2. Save model extension for cat progress, equipment levels, decorations, and local event progress.
3. Cat panel upgrades: level, affection, naming/flavor detail, spend research points, visible stat impact.
4. Equipment panel upgrades: shell/research costs, level display, deterministic stat scaling.
5. Aquarium decorations: data definitions, purchase/place/toggle flow, visual placement in AquariumScene, passive shell modifiers.
6. Dex and discovery milestones: collection reward claims, no duplicate reward exploit, readable progress.
7. Local cozy event tasks: short non-punitive goals tied to expedition/aquarium/dex actions.
8. Soft audio feedback for claim, upgrade, decoration place, and milestone, using local generated or simple synthesized sprites.
9. Documentation updates in docs/GAME_DESIGN.md, docs/ECONOMY.md, docs/CODEX_TASKS.md, and DESIGN.md only if new tokens/components are needed.
10. Manual browser QA through production preview with localStorage reset and at least desktop/mobile viewport checks.

## Scope OUT (Must NOT have)
1. No ads, purchases, premium currency, time-limited pressure, season pass, login requirement, or remote event dependency.
2. No copied Cats & Soup art, names, UI layouts, recipes, shop prices, probability tables, or proprietary content.
3. No new React/Vue/Next/Phaser/Three stack.
4. No external art assets.
5. No backend authority or PocketBase schema expansion beyond preserving optional sync compatibility.
6. No broad content bloat beyond a small testable feature set.
7. No new permanent bottom menu tab unless responsive QA proves the existing five-tab layout can still work.

## Open questions
None for approval gate. All unclear product choices are defaulted above and can be vetoed by the user before execution.

## Approval gate
status: plan-written-awaiting-approval
pending action: user approves execution of .omo/plans/catsnsoup-inspired-progression.md or requests scope/default changes.
approval needed: user explicitly approves this derived approach or changes scope/defaults.
