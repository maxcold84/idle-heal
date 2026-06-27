# Economy

## Currencies

- Shell coins: main currency for aquarium upgrades.
- Research points: secondary currency earned from expeditions and creature discoveries.

## Expedition Reward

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
```

The MVP uses `discoveryMultiplier = 1.2` when a new creature is discovered and `1` otherwise.

## Discovery Chance

```typescript
discoveryChance =
  biome.baseDiscoveryChance
  + cat.discoveryBonus
  + equipment.discoveryBonus
```

The implementation caps discovery chance at `0.95`.

## Aquarium Passive Income

```typescript
aquariumShellsPerSecond =
  aquariumLevel * 0.2
  + discoveredCreatureCount * 0.05
  + rareCreatureBonus
```

Rare creature bonus:

- Common: `0`
- Uncommon: `0.04`
- Rare: `0.12`

## Offline Reward

```typescript
offlineSeconds =
  Math.min(now - lastSavedAt, 2 * 60 * 60)

offlineAquariumReward =
  aquariumShellsPerSecond * offlineSeconds * 0.8
```

## Aquarium Upgrade Cost

```typescript
upgradeCost =
  100 * Math.pow(1.25, aquariumLevel - 1)
```
