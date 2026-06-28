# Codex Tasks

## Implemented MVP

- Vite + TypeScript PixiJS app under `apps/web`.
- Responsive full-screen WebGL canvas.
- Local-first store and save system.
- Expedition start and claim flow.
- Aquarium passive income and upgrade.
- Offline reward modal.
- PocketBase client and hook placeholders.
- Local cat growth, equipment levels, aquarium decoration purchase and placement, collection milestones, local event cards, and generated local audio feedback.
- Production Playwright QA for the full progression flow, persistence reload, desktop/mobile screenshots, and legacy save migration.

## Progression Contract For Next Implementation

The next progression work should extend the current idle expedition game with undersea cat growth, equipment upgrades, aquarium decorations, collection milestones, and one-shot local mini-events. This is a local aquarium translation of cozy idle collection, not a copied facility list or remote event program.

Static data owners:

- `apps/web/src/game/data/decorations.ts` owns aquarium decoration definitions, allowed slots, costs, passive modifiers, unlock metadata, and vector render metadata.
- `apps/web/src/game/data/collectionMilestones.ts` owns collection milestone definitions, discovery thresholds, claim keys, and fixed rewards.
- `apps/web/src/game/data/localEvents.ts` owns local event definitions, progress action kinds, targets, one-shot claim flags, and fixed rewards.
- `apps/web/src/game/data/progressionEconomy.ts` owns reusable progression economy functions for cat training, equipment upgrade costs, effective bonuses, decoration income, milestone rewards, and local event rewards.

UI contract:

- Cat growth belongs in the existing Cats panel.
- Equipment upgrade actions belong in the existing Equipment panel.
- Aquarium decoration purchase and placement belongs in the existing Aquarium panel and tank scene.
- Collection milestone progress and claims belong in the existing Dex and discovery modal surfaces.
- Local event cards should be compact subsections inside an existing panel unless browser QA proves a separate surface is needed.

Scope guardrails:

- No copied source-game facility names, shop names, art, music, probability tables, prices, or layouts.
- No account requirement, remote schedule dependency, or external asset dependency for the MVP progression layer.
- Do not add a new frontend framework or a new permanent bottom tab for these features unless a later QA task records why the current surfaces cannot fit.

## Remaining Follow-ups

1. Keep the discovery modal internally scrollable as milestone content grows; do not add another surface unless browser QA proves the compact modal cannot fit.
2. Add optional PocketBase sync only after the local-first loop remains stable across more manual play sessions.
3. Revisit bundle splitting if the production build warning becomes a release blocker; current Todo 12 QA keeps the shipped single-page app behavior unchanged.
