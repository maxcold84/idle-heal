import type { BiomeKey } from "../data/biomes"
import { getBiome } from "../data/biomes"
import type { CatKey } from "../data/cats"
import { getCat } from "../data/cats"
import type { CreatureKey } from "../data/creatures"
import type { EquipmentKey } from "../data/equipment"
import { getEquipment } from "../data/equipment"

export type ExpeditionRewardInput = {
  readonly catKey: CatKey
  readonly biomeKey: BiomeKey
  readonly equipmentKeys: readonly EquipmentKey[]
  readonly discoveredCreatureKey: CreatureKey | null
}

export type ExpeditionReward = {
  readonly shellCoins: number
  readonly researchPoints: number
  readonly discoveredCreatureKey: CreatureKey | null
}

export class EconomySystem {
  public calculateExpeditionReward(input: ExpeditionRewardInput): ExpeditionReward {
    const cat = getCat(input.catKey)
    const biome = getBiome(input.biomeKey)
    const catLevelMultiplier = 1 + (cat.level - 1) * 0.08
    const equipmentMultiplier = 1 + this.getRewardEquipmentBonus(input.equipmentKeys)
    const discoveryMultiplier = input.discoveredCreatureKey === null ? 1 : 1.2
    const researchMultiplier =
      1 + cat.researchBonus + this.getResearchEquipmentBonus(input.equipmentKeys)

    return {
      shellCoins: Math.floor(
        biome.baseShellReward * catLevelMultiplier * equipmentMultiplier * discoveryMultiplier,
      ),
      researchPoints: Math.floor(
        biome.baseResearchReward * catLevelMultiplier * researchMultiplier * discoveryMultiplier,
      ),
      discoveredCreatureKey: input.discoveredCreatureKey,
    }
  }

  private getRewardEquipmentBonus(equipmentKeys: readonly EquipmentKey[]): number {
    return equipmentKeys.reduce((total, key) => total + getEquipment(key).rewardBonus, 0)
  }

  private getResearchEquipmentBonus(equipmentKeys: readonly EquipmentKey[]): number {
    return equipmentKeys.reduce((total, key) => total + getEquipment(key).researchBonus, 0)
  }
}
