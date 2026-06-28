# Economy

The economy stays deterministic and local-first. Shell coins remain the primary aquarium and equipment currency, while research points become the cat growth currency.

## Currencies

- Shell coins: main currency for aquarium upgrades.
- Research points: secondary currency earned from expeditions and creature discoveries, then spent on cat growth.

## Static Formula Owner

Progression formulas belong in `apps/web/src/game/data/progressionEconomy.ts`. Product systems and UI previews should call named helpers from that file rather than duplicating arithmetic inline.

Expected helper coverage:

- Cat growth: training cost, level cap, affection cap, training affection gain, expedition affection gain, and effective cat bonus.
- Equipment upgrade: per-item upgrade cost, level cap, depth/oxygen bonus scaling, camera discovery scaling, and reward/duration modifiers.
- Aquarium decoration: purchase cost, placed-only passive income modifier, slot validation constants, and no-refund remove behavior.
- Collection milestone: fixed reward payloads for discovery thresholds and one-time claim checks.
- Local event: static goal targets, monotonic progress clamps, and one-shot reward payloads.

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

With the progression layer, `catLevelMultiplier` must come from the effective cat bonus helper, and `equipmentMultiplier` must use equipment upgrade levels rather than raw starter equipment values alone.

## Discovery Chance

```typescript
discoveryChance =
  biome.baseDiscoveryChance
  + cat.discoveryBonus
  + equipment.discoveryBonus
```

The implementation caps discovery chance at `0.95`.

Camera equipment upgrade bonuses are added before this cap. Cat growth bonuses that affect discovery also feed the same capped calculation.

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

Aquarium decoration bonuses are added only for currently placed decorations. Owned but unplaced decorations do not increase passive income.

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

## Progression Costs And Rewards

```typescript
catTrainingCost =
  8 + cat.level * 4

catTrainingResult =
  level + 1,
  affection + 5
```

Cat growth stops at level `10` and affection `100`. Completing an expedition grants `3` affection to the participating cat.

```typescript
effectiveCatBonus =
  baseCatBonus
  + (cat.level - 1)
  + Math.floor(cat.affection / 20)
```

Equipment upgrade costs are item-specific and deterministic:

- Beginner diving suit: `30 + 18 * (currentLevel - 1)` shell coins.
- Small oxygen tank: `28 + 16 * (currentLevel - 1)` shell coins.
- Underwater camera: `24 + 14 * (currentLevel - 1)` shell coins.

Equipment level stops at `10`. Depth and oxygen gear add `2 * (level - 1)` to the matching stat. Camera gear adds `0.015 * (level - 1)` discovery chance before the global discovery cap.

Collection milestone rewards are fixed one-time payouts for discovered-creature counts `3`, `6`, `9`, and `12`. Local event rewards are also fixed one-time payouts and must not depend on real-world dates or network state.

## Final QA Notes

The production browser flow verifies the formulas through visible state, not unit tests alone:

- Cat training consumes the documented research cost and persists level `2`.
- Beginner diving suit upgrade consumes shell coins and persists equipment level `2`.
- A controlled completed coral expedition grants claimable rewards and a deterministic creature discovery.
- Three discovered creatures unlock the first milestone, which grants shells, research, and Kelp Lantern ownership exactly once.
- Pearl Bubble purchase and front-left placement persist after reload and make the Cozy Tank Corner local event claimable.
- Legacy saves missing progression fields load with default levels, empty decoration state, and unclaimed local events.

Known balance limits remain intentionally small for the MVP: no repeatable event cycles, no randomized upgrade economy, and no server-authored economy tables.
