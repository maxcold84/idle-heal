import type { BiomeKey } from "../data/biomes"
import { getBiome } from "../data/biomes"
import type { CatKey } from "../data/cats"
import type { CreatureKey } from "../data/creatures"
import type { EquipmentKey } from "../data/equipment"
import type { ProgressionLevel } from "../data/progressionEconomy"
import type { GameState } from "../stores/gameStore"
import {
  getCatRewardMultiplierFromProgress,
  getCatResearchBonusFromProgress,
  getEffectiveEquipmentRewardBonus,
  getEffectiveEquipmentResearchBonus,
} from "../data/progressionEconomy"

export type ExpeditionRewardInput = {
  readonly catKey: CatKey
  readonly biomeKey: BiomeKey
  readonly equipmentKeys: readonly EquipmentKey[]
  readonly discoveredCreatureKey: CreatureKey | null
  readonly catLevel?: number
  readonly catAffection?: number
  readonly equipmentLevels?: Partial<Record<EquipmentKey, ProgressionLevel>>
}

export type ExpeditionReward = {
  readonly shellCoins: number
  readonly researchPoints: number
  readonly discoveredCreatureKey: CreatureKey | null
}

export class EconomySystem {
  public constructor(private readonly state: GameState | null = null) {}

  public calculateExpeditionReward(input: ExpeditionRewardInput): ExpeditionReward {
    const biome = getBiome(input.biomeKey)
    const sourceState = this.state
    const state = input.catLevel !== undefined && input.catAffection !== undefined
      ? { level: input.catLevel, affection: input.catAffection }
      : sourceState === null
        ? null
        : sourceState.catProgress[input.catKey]
    const safeState = state === null ? { level: 1, affection: 0 } : state
    const catLevelMultiplier = getCatRewardMultiplierFromProgress(
      safeState.level,
      safeState.affection,
    )
    const equipmentLevels = sourceState?.equipmentLevels
    const equipmentMultiplier = 1 + this.getRewardEquipmentBonus(input.equipmentKeys, input.equipmentLevels ?? equipmentLevels)
    const discoveryMultiplier = input.discoveredCreatureKey === null ? 1 : 1.2
    const researchMultiplier =
      1 + getCatResearchBonusFromProgress(input.catKey, safeState.level, safeState.affection) +
      this.getResearchEquipmentBonus(
        input.equipmentKeys,
        input.equipmentLevels ?? sourceState?.equipmentLevels,
      )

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

  private getRewardEquipmentBonus(
    equipmentKeys: readonly EquipmentKey[],
    equipmentLevels?: Partial<Record<EquipmentKey, ProgressionLevel>>,
  ): number {
    const explicitLevels = equipmentLevels ?? {}
    return equipmentKeys.reduce((total, key) => {
      const level = explicitLevels[key] ?? 1
      return total + getEffectiveEquipmentRewardBonus(key, level)
    }, 0)
  }

  private getResearchEquipmentBonus(
    equipmentKeys: readonly EquipmentKey[],
    equipmentLevels?: Partial<Record<EquipmentKey, ProgressionLevel>>,
  ): number {
    const explicitLevels = equipmentLevels ?? {}
    return equipmentKeys.reduce((total, key) => {
      const level = explicitLevels[key] ?? this.state?.equipmentLevels[key] ?? 1
      return total + getEffectiveEquipmentResearchBonus(key, level)
    }, 0)
  }
}
