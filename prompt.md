Read AGENTS.md first and follow it strictly.

Now implement the first playable MVP for "고양이 해저탐험단".

## Goal

Create a lightweight browser-based cozy idle WebGL game where cat explorers go on underwater expeditions, discover marine creatures, and grow a fish tank into an aquarium.

The MVP must be playable locally without login and without internet.

## Required Stack

Use:

- Vite
- TypeScript
- PixiJS v8
- WebGL renderer
- PocketBase client placeholder
- Zustand vanilla store or a small custom store
- Howler.js placeholder
- Tailwind CSS v4 only for outer HTML shell
- localStorage or IndexedDB for local save

Do not use:

- React
- Vue
- Next.js
- Phaser
- Unity
- Three.js
- server-side rendering
- Node backend
- payments
- ads
- premium currency

## Create This Structure

```txt
apps/web/
  index.html
  package.json
  vite.config.ts
  tsconfig.json
  src/
    main.ts
    styles.css
    game/
      GameApp.ts
      scenes/
        BootScene.ts
        PreloadScene.ts
        OceanScene.ts
        AquariumScene.ts
        ExpeditionScene.ts
        CollectionScene.ts
      entities/
        CatExplorer.ts
        Equipment.ts
        Creature.ts
        BubbleParticle.ts
        Submarine.ts
        AquariumTank.ts
      systems/
        ExpeditionSystem.ts
        AquariumSystem.ts
        EconomySystem.ts
        DiscoverySystem.ts
        SaveSystem.ts
        AudioSystem.ts
        OfflineRewardSystem.ts
      stores/
        gameStore.ts
      data/
        cats.ts
        equipment.ts
        biomes.ts
        creatures.ts
      ui/
        Hud.ts
        BottomMenu.ts
        ExpeditionPanel.ts
        AquariumPanel.ts
        CatCollectionPanel.ts
        CreatureDexPanel.ts
        OfflineRewardModal.ts
    lib/
      pocketbase.ts
      localSave.ts
      time.ts

pocketbase/
  pb_hooks/
    save_game.pb.js
    claim_expedition.pb.js
    calculate_offline_reward.pb.js
  pb_migrations/
  README.md

docs/
  GAME_DESIGN.md
  ECONOMY.md
  ART_DIRECTION.md
  CODEX_TASKS.md

## MVP Features
Implement:
1. Responsive full-screen PixiJS canvas.
2. Soft underwater main scene.
3. Bubble particle system.
4. Simple parallax underwater background.
5. Soft light ray graphics.
6. Three cat explorers:
    - Naro, the Rookie Diver Cat
    - Momo, the Marine Biologist Cat
    - Bibi, the Underwater Photographer Cat
7. Three equipment items:
    - Beginner Diving Suit
    - Small Oxygen Tank
    - Underwater Camera
8. Three biomes:
    - Shallow Coral Reef
    - Seagrass Forest
    - Old Shipwreck
9. Twelve discoverable marine creatures.
10. Expedition start and complete flow.
11. One active expedition at a time.
12. Simple aquarium screen.
13. Shell coins as the main currency.
14. Research points as the secondary currency.
15. Local save every 5 seconds.
16. Offline reward calculation on reload.
17. HUD showing:
    - shell coins
    - research points
    - aquarium level
    - active expedition status
18. Bottom menu:
    - Expedition
    - Cats
    - Equipment
    - Aquarium
    - Creature Dex
19. PocketBase client placeholder.
20. PocketBase collection plan documentation.
21. ES5-compatible PocketBase hook placeholders.
22. No external art assets required. Use vector placeholders.

## Game Data
Create static data files.

## cats.ts
Include:
- Naro
    - job: Rookie Diver
    - bonus type: depth
- Momo
    - job: Marine Biologist
    - bonus type: discovery
- Bibi
    - job: Underwater Photographer
    - bonus type: research

## equipment.ts
Include:
- Beginner Diving Suit
    - depth bonus
- Small Oxygen Tank
    - duration bonus
- Underwater Camera
    - discovery and research bonus

## biomes.ts
Include:
- Shallow Coral Reef
- Seagrass Forest
- Old Shipwreck

Each biome should have:

- key
- name
- depthRequired
- oxygenRequired
- baseDurationSeconds
- baseShellReward
- baseResearchReward
- baseDiscoveryChance
- possibleCreatureKeys

## creatures.ts
Include:
- Tiny Stripe Fish
- Blue Dot Shrimp
- Sleepy Seahorse
- Moon Jelly
- Bubble Snail
- Glass Minnow
- Coral Crab
- Lantern Guppy
- Velvet Starfish
- Waving Anemone
- Rusty Anchor Clam
- Little Ghost Squid

Each creature should have:
- key
- name
- rarity
- biomeKey
- aquariumValue
- researchValue
- description

## Economy
Use these formulas:

```typescript
expeditionReward =
  biome.baseShellReward
  * catLevelMultiplier
  * equipmentMultiplier
  * discoveryMultiplier

catLevelMultiplier =
  1 + (cat.level - 1) * 0.08

equipmentMultiplier =
  1 + totalEquipmentBonus

discoveryChance =
  biome.baseDiscoveryChance
  + cat.discoveryBonus
  + equipment.discoveryBonus

offlineSeconds =
  Math.min(now - lastSavedAt, 2 * 60 * 60)

offlineAquariumReward =
  aquariumShellsPerSecond * offlineSeconds * 0.8
```

Aquarium formula:

```typescript
aquariumShellsPerSecond =
  aquariumLevel * 0.2
  + discoveredCreatureCount * 0.05
  + rareCreatureBonus
```

Aquarium upgrade cost:
```typescript
upgradeCost =
  100 * Math.pow(1.25, aquariumLevel - 1)
```

## Expedition System
Implement:

- startExpedition(catKey, biomeKey, equipmentKeys)
- completeExpedition()
- calculateExpeditionReward()
- rollCreatureDiscovery()
- getActiveExpeditionProgress()

Expedition state:
```typescript 
{
  id: string;
  catKey: string;
  biomeKey: string;
  equipmentKeys: string[];
  startedAt: number;
  durationSeconds: number;
  completed: boolean;
} 
```

## Local Save
Save:

- shellCoins
- researchPoints
- aquariumLevel
- discoveredCreatures
- ownedCats
- ownedEquipment
- activeExpedition
- lastSavedAt

On reload:

1. Load local save.
2. Calculate offline aquarium reward.
3. Show OfflineRewardModal.
4. Apply reward.
5. Resume or complete active expedition if possible.

## PocketBase Placeholder
Create:
src/lib/pocketbase.ts

with:
- PocketBase client initialization
- optional auth helper
- saveGame placeholder
- loadGame placeholder
- syncGame placeholder
The game must work without PocketBase login.

Create:
pocketbase/README.md

Document these collections:
- player_profiles
- player_save
- player_cats
- player_equipment
- player_creatures
- aquarium_layouts
- biomes
- creatures
- equipment
- game_events

Create placeholder hook files:
- save_game.pb.js
- claim_expedition.pb.js
- calculate_offline_reward.pb.js

Hooks should be ES5-compatible where possible.
Do not use setTimeout inside PocketBase hooks.

## Visual Direction
Use placeholder vector art only.
The underwater scene should have:
- soft blue background
- slow bubbles
- parallax layers
- simple cat explorer shapes
- small submarine placeholder
- light rays
- gentle motion
The aquarium scene should have:
- tank background
- slowly moving discovered creatures
- water particles
- aquarium level display
No scary deep-sea horror in MVP.

## Final Response
After implementing, report:
1. File tree
2. How to run locally
3. What was implemented
4. What is placeholder
5. Next recommended tasks


