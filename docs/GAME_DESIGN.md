# 고양이 해저탐험단 Game Design

## MVP Loop

1. Choose one cat explorer.
2. Choose one biome.
3. Select owned equipment.
4. Start an expedition.
5. Wait until progress completes.
6. Claim shells, research points, and a chance at a new creature.
7. Grow the aquarium with passive shell income and upgrades.

## Cozy Progression Contract

The progression layer translates cozy idle collection into the existing undersea expedition loop. It stays local-first, testable, and tied to the current aquarium fantasy rather than adding a copied production chain.

- Cat growth: each undersea cat has level and affection progress. Research points train cats, expeditions raise affection, and both improve the cat's existing expedition bonus.
- Equipment upgrade: the three starter equipment items gain deterministic levels. Shell coins pay upgrade costs, and upgrades improve depth, oxygen, discovery, duration, or reward calculations according to item type.
- Aquarium decoration: decorations are owned once, placed into fixed aquarium slots, rendered as PixiJS vector props, and only affect passive income while placed.
- Collection milestone: creature discovery counts unlock one-time local rewards at documented thresholds, including shells, research points, and decoration unlocks.
- Local event: mini-event cards are static one-shot local goals. They progress from normal play actions, do not expire, and can be claimed once.

The feature contract keeps one active expedition, one local save, and the existing Cats, Equipment, Aquarium, and Dex surfaces. New progression controls should appear as compact subsections inside those surfaces unless a later QA pass proves another layout is necessary.

## Static Data Owners

New progression data is split by ownership so later todos can add behavior without mixing unrelated concerns:

- `apps/web/src/game/data/decorations.ts`: aquarium decoration keys, costs, allowed slots, passive bonuses, unlock metadata, and vector render metadata.
- `apps/web/src/game/data/collectionMilestones.ts`: collection milestone thresholds, reward payloads, claim keys, and copy IDs.
- `apps/web/src/game/data/localEvents.ts`: local event keys, goal action kinds, target counts, reward payloads, and static one-shot claim rules.
- `apps/web/src/game/data/progressionEconomy.ts`: deterministic formulas for cat training costs, equipment upgrade costs, progression stat bonuses, decoration passive income, milestone rewards, and local event reward helpers.

## Playable Scope

- Three cats: Naro, Momo, and Bibi.
- Three starter equipment items.
- Three biomes with short MVP durations.
- Twelve discoverable marine creatures.
- One active expedition at a time.
- Local save every 5 seconds.
- Offline aquarium reward on reload, capped at 2 hours.
- Cat level and affection progression capped to documented local limits.
- Equipment levels capped to documented local limits.
- Four fixed aquarium decoration slots: back left, back right, front left, and front right.
- Creature collection milestones at fixed discovery-count thresholds.
- Local event cards with no server schedule, clock pressure, or repeat cycle in the MVP.

## Final Browser QA Coverage

Production browser QA now covers the complete local progression path on the Vite preview build:

- Clear browser storage and verify the fresh shell.
- Seed deterministic local state for browser-only progression setup.
- Train Naro, upgrade the beginner diving suit, start a coral expedition, complete it from a controlled ready expedition fixture, discover a creature, and claim the first collection milestone.
- Buy and place the Pearl Bubble decoration, claim the Cozy Tank Corner local event, reload, and verify decoration placement plus event claim persistence.
- Load a legacy save missing progression fields and verify default cat progress, equipment levels, local event progress, and decoration arrays are restored without console errors or save deletion.

## Remaining Known Limits

- Long discovery modal content uses internal scrolling when milestone rewards are visible.
- Browser QA uses deterministic storage fixtures for currency, completed expedition timing, and legacy migration coverage; live play still earns those resources through normal expeditions and claims.
- PocketBase remains optional sync plumbing and is not required for the local-first progression loop.

## Visual Scope

All visuals are vector placeholders drawn with PixiJS graphics:

- Soft blue underwater background.
- Slow bubbles and light rays.
- Cat explorer and small submarine placeholders.
- Aquarium tank with discovered creature placeholders.
- Creature dex silhouettes.

The MVP intentionally avoids scary deep-sea horror, ads, payments, premium currency, login requirements, and external art assets.
