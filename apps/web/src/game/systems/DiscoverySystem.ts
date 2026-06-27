import type { BiomeKey } from "../data/biomes"
import { getBiome } from "../data/biomes"
import type { CatKey } from "../data/cats"
import { getCat } from "../data/cats"
import type { CreatureKey } from "../data/creatures"
import { getCreature } from "../data/creatures"
import type { EquipmentKey } from "../data/equipment"
import { getEquipment } from "../data/equipment"
import type { GameState } from "../stores/gameStore"

export type DiscoveryRollInput = {
  readonly state: GameState
  readonly catKey: CatKey
  readonly biomeKey: BiomeKey
  readonly equipmentKeys: readonly EquipmentKey[]
}

type RandomSource = () => number

export class DiscoverySystem {
  public constructor(private readonly random: RandomSource = Math.random) {}

  public rollCreatureDiscovery(input: DiscoveryRollInput): CreatureKey | null {
    const chance = this.calculateDiscoveryChance(input)
    if (this.random() > chance) {
      return null
    }

    const availableKeys = getBiome(input.biomeKey).possibleCreatureKeys.filter(
      (key) => !input.state.discoveredCreatureKeys.includes(key),
    )
    const weightedKeys = this.buildWeightedKeys(availableKeys)
    if (weightedKeys.length === 0) {
      return null
    }

    const index = Math.floor(this.random() * weightedKeys.length)
    const key = weightedKeys[index]
    return key === undefined ? null : key
  }

  public calculateDiscoveryChance(input: DiscoveryRollInput): number {
    const biome = getBiome(input.biomeKey)
    const cat = getCat(input.catKey)
    const equipmentBonus = input.equipmentKeys.reduce(
      (total, key) => total + getEquipment(key).discoveryBonus,
      0,
    )
    return Math.min(0.95, biome.baseDiscoveryChance + cat.discoveryBonus + equipmentBonus)
  }

  private buildWeightedKeys(keys: readonly CreatureKey[]): readonly CreatureKey[] {
    return keys.flatMap((key) => {
      const creature = getCreature(key)
      switch (creature.rarity) {
        case "common":
          return [key, key, key, key]
        case "uncommon":
          return [key, key]
        case "rare":
          return [key]
        default:
          return []
      }
    })
  }
}
