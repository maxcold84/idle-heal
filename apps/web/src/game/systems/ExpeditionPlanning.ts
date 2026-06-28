import { getBiome } from "../data/biomes"
import type { BiomeKey } from "../data/biomes"
import type { CatKey } from "../data/cats"
import type { EquipmentKey } from "../data/equipment"
import {
  getCatDepthBonusFromProgress,
  getCatDiscoveryBonusFromProgress,
  getEffectiveEquipmentDepthBonus,
  getEffectiveEquipmentDiscoveryBonus,
  getEffectiveEquipmentDurationBonus,
  getEffectiveEquipmentOxygenBonus,
  type ProgressionLevel,
} from "../data/progressionEconomy"
import type { ExpeditionMessage } from "../i18n"
import type { GameState } from "../stores/gameStore"
import { EconomySystem } from "./EconomySystem"

export type ExpeditionEffectiveStats = {
  readonly effectiveDepth: number
  readonly effectiveOxygen: number
}

export type ExpeditionPreview = ExpeditionEffectiveStats & {
  readonly discoveryChance: number
  readonly durationSeconds: number
  readonly shellReward: number
  readonly researchReward: number
}

type ExpeditionRequirementResult =
  | { readonly kind: "ok"; readonly message: ExpeditionMessage }
  | { readonly kind: "blocked"; readonly message: ExpeditionMessage }

export function checkExpeditionRequirements(input: {
  readonly state: GameState
  readonly catKey: CatKey
  readonly biomeKey: BiomeKey
  readonly equipmentKeys: readonly EquipmentKey[]
}): ExpeditionRequirementResult {
  const biome = getBiome(input.biomeKey)
  const stats = calculateEffectiveExpeditionStats(input)

  if (stats.effectiveDepth < biome.depthRequired) {
    return {
      kind: "blocked",
      message: { kind: "needDepth", required: biome.depthRequired, current: stats.effectiveDepth },
    }
  }
  if (stats.effectiveOxygen < biome.oxygenRequired) {
    return {
      kind: "blocked",
      message: { kind: "needOxygen", required: biome.oxygenRequired, current: stats.effectiveOxygen },
    }
  }
  return { kind: "ok", message: { kind: "requirementsMet" } }
}

export function calculateEffectiveExpeditionStats(input: {
  readonly state: GameState
  readonly catKey: CatKey
  readonly equipmentKeys: readonly EquipmentKey[]
}): ExpeditionEffectiveStats {
  const catProgress = input.state.catProgress[input.catKey]
  return {
    effectiveDepth: 10 +
      getCatDepthBonusFromProgress(input.catKey, catProgress.level, catProgress.affection) +
      sumEquipment(input.equipmentKeys, input.state.equipmentLevels, getEffectiveEquipmentDepthBonus),
    effectiveOxygen: 10 +
      sumEquipment(input.equipmentKeys, input.state.equipmentLevels, getEffectiveEquipmentOxygenBonus),
  }
}

export function calculateExpeditionDurationSeconds(input: {
  readonly biomeKey: BiomeKey
  readonly equipmentKeys: readonly EquipmentKey[]
  readonly equipmentLevels: Record<EquipmentKey, ProgressionLevel>
}): number {
  const durationBonus = sumEquipment(
    input.equipmentKeys,
    input.equipmentLevels,
    getEffectiveEquipmentDurationBonus,
  )
  const duration = getBiome(input.biomeKey).baseDurationSeconds * Math.max(0.5, 1 - durationBonus)
  return Math.max(6, Math.floor(duration))
}

export function calculateExpeditionDiscoveryChance(input: {
  readonly state: GameState
  readonly catKey: CatKey
  readonly biomeKey: BiomeKey
  readonly equipmentKeys: readonly EquipmentKey[]
}): number {
  const biome = getBiome(input.biomeKey)
  const catProgress = input.state.catProgress[input.catKey]
  const equipmentBonus = sumEquipment(
    input.equipmentKeys,
    input.state.equipmentLevels,
    getEffectiveEquipmentDiscoveryBonus,
  )
  const catDiscoveryBonus = getCatDiscoveryBonusFromProgress(
    input.catKey,
    catProgress.level,
    catProgress.affection,
  )
  return Math.min(0.95, biome.baseDiscoveryChance + catDiscoveryBonus + equipmentBonus)
}

export function calculateExpeditionPreview(input: {
  readonly state: GameState
  readonly catKey: CatKey
  readonly biomeKey: BiomeKey
  readonly equipmentKeys: readonly EquipmentKey[]
}): ExpeditionPreview {
  const catProgress = input.state.catProgress[input.catKey]
  const stats = calculateEffectiveExpeditionStats(input)
  const durationSeconds = calculateExpeditionDurationSeconds({
    biomeKey: input.biomeKey,
    equipmentKeys: input.equipmentKeys,
    equipmentLevels: input.state.equipmentLevels,
  })
  const reward = new EconomySystem().calculateExpeditionReward({
    catKey: input.catKey,
    biomeKey: input.biomeKey,
    equipmentKeys: input.equipmentKeys,
    discoveredCreatureKey: null,
    catLevel: catProgress.level,
    catAffection: catProgress.affection,
    equipmentLevels: input.state.equipmentLevels,
  })
  return {
    ...stats,
    discoveryChance: calculateExpeditionDiscoveryChance(input),
    durationSeconds,
    shellReward: reward.shellCoins,
    researchReward: reward.researchPoints,
  }
}

function sumEquipment(
  equipmentKeys: readonly EquipmentKey[],
  equipmentLevels: Record<EquipmentKey, ProgressionLevel>,
  getBonus: (key: EquipmentKey, level: ProgressionLevel) => number,
): number {
  return equipmentKeys.reduce((total, key) => total + getBonus(key, equipmentLevels[key]), 0)
}
