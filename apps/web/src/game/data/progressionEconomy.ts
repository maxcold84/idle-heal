import { getCat } from "./cats"
import type { CatKey } from "./cats"
import { getDecoration, isDecorationKey, type DecorationPlacement } from "./decorations"
import { localEvents, type LocalEventActionKind } from "./localEvents"
import type { EventKey } from "./localEvents"
import { collectionMilestones, type CollectionMilestoneReward } from "./collectionMilestones"
import type { MilestoneKey } from "./collectionMilestones"
import { getEquipment } from "./equipment"
import type { EquipmentKey } from "./equipment"

export const PROGRESSION_LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const

export type ProgressionLevel = (typeof PROGRESSION_LEVELS)[number]

export const MIN_AFFECTION = 0
export const MAX_AFFECTION = 100

export const CAT_TRAINING_BASE_COST = 8
export const CAT_TRAINING_COST_PER_LEVEL = 4
export const CAT_TRAINING_AFFECTION_GAIN = 5
export const EXPEDITION_AFFECTION_GAIN = 3
export const CAT_REWARD_BONUS_PER_PROGRESS = 0.08
export const CAT_STAT_BONUS_PER_PROGRESS = 0.02
export const EQUIPMENT_DEPTH_OXYGEN_SCALING = 2
export const EQUIPMENT_CAMERA_DISCOVERY_SCALING = 0.015

export const EQUIPMENT_UPGRADE_BASE_COST = {
  "beginner-diving-suit": 30,
  "small-oxygen-tank": 28,
  "underwater-camera": 24,
} as const

export const EQUIPMENT_UPGRADE_PER_LEVEL_COST = {
  "beginner-diving-suit": 18,
  "small-oxygen-tank": 16,
  "underwater-camera": 14,
} as const

export function clampProgressionLevel(value: number): ProgressionLevel {
  if (!Number.isFinite(value)) {
    return 1
  }

  const level = Math.floor(value)
  if (level <= 1) {
    return 1
  }
  if (level >= 10) {
    return 10
  }

  switch (level) {
    case 2:
      return 2
    case 3:
      return 3
    case 4:
      return 4
    case 5:
      return 5
    case 6:
      return 6
    case 7:
      return 7
    case 8:
      return 8
    case 9:
      return 9
    default:
      return 1
  }
}

export function clampAffection(value: number): number {
  if (!Number.isFinite(value)) {
    return MIN_AFFECTION
  }
  return Math.min(MAX_AFFECTION, Math.max(MIN_AFFECTION, Math.floor(value)))
}

export function clampLocalEventProgress(value: number): number {
  if (!Number.isFinite(value)) {
    return 0
  }
  return Math.max(0, Math.floor(value))
}

export function getCatGrowthPoints(level: number, affection: number): number {
  const safeLevel = clampProgressionLevel(level)
  const safeAffection = clampAffection(affection)
  return safeLevel - 1 + Math.floor(safeAffection / 20)
}

export function getCatRewardMultiplierFromProgress(level: number, affection: number): number {
  return 1 + getCatGrowthPoints(level, affection) * CAT_REWARD_BONUS_PER_PROGRESS
}

export function getCatDepthBonusFromProgress(
  key: CatKey,
  level: number,
  affection: number,
): number {
  const cat = getCat(key)
  return cat.depthBonus + (cat.bonusType === "depth" ? getCatGrowthPoints(level, affection) : 0)
}

export function getCatDiscoveryBonusFromProgress(
  key: CatKey,
  level: number,
  affection: number,
): number {
  const cat = getCat(key)
  return cat.discoveryBonus + (cat.bonusType === "discovery" ? getCatGrowthPoints(level, affection) : 0)
}

export function getCatResearchBonusFromProgress(
  key: CatKey,
  level: number,
  affection: number,
): number {
  const cat = getCat(key)
  return cat.researchBonus + (cat.bonusType === "research" ? getCatGrowthPoints(level, affection) : 0)
}

export function getCatTrainingCost(level: number): number {
  return CAT_TRAINING_BASE_COST + CAT_TRAINING_COST_PER_LEVEL * clampProgressionLevel(level)
}

export function getCatTrainingResult(
  level: number,
  affection: number,
): { readonly level: ProgressionLevel; readonly affection: number } {
  return {
    level: clampProgressionLevel(level + 1),
    affection: Math.min(MAX_AFFECTION, clampAffection(affection) + CAT_TRAINING_AFFECTION_GAIN),
  }
}

export function getExpeditionAffectionGain(): number {
  return EXPEDITION_AFFECTION_GAIN
}

export function getEffectiveEquipmentRewardBonus(key: EquipmentKey, level: number): number {
  return getEquipment(key).rewardBonus * clampProgressionLevel(level)
}

export function getEffectiveEquipmentResearchBonus(key: EquipmentKey, level: number): number {
  return getEquipment(key).researchBonus * clampProgressionLevel(level)
}

export function getEffectiveEquipmentDepthBonus(key: EquipmentKey, level: number): number {
  const equipment = getEquipment(key)
  if (key === "beginner-diving-suit") {
    return equipment.depthBonus + (clampProgressionLevel(level) - 1) * EQUIPMENT_DEPTH_OXYGEN_SCALING
  }
  return equipment.depthBonus
}

export function getEffectiveEquipmentOxygenBonus(key: EquipmentKey, level: number): number {
  const equipment = getEquipment(key)
  if (key === "small-oxygen-tank") {
    return equipment.oxygenBonus + (clampProgressionLevel(level) - 1) * EQUIPMENT_DEPTH_OXYGEN_SCALING
  }
  return equipment.oxygenBonus
}

export function getEffectiveEquipmentDurationBonus(key: EquipmentKey, level: number): number {
  return getEquipment(key).durationBonus * clampProgressionLevel(level)
}

export function getEffectiveEquipmentDiscoveryBonus(key: EquipmentKey, level: number): number {
  const equipment = getEquipment(key)
  if (key === "underwater-camera") {
    return equipment.discoveryBonus + (clampProgressionLevel(level) - 1) * EQUIPMENT_CAMERA_DISCOVERY_SCALING
  }
  return equipment.discoveryBonus
}

export function getEquipmentUpgradeCost(key: EquipmentKey, currentLevel: number): number {
  const level = clampProgressionLevel(currentLevel)
  if (level >= 10) {
    return Number.POSITIVE_INFINITY
  }
  return (
    EQUIPMENT_UPGRADE_BASE_COST[key] +
    EQUIPMENT_UPGRADE_PER_LEVEL_COST[key] * (level - 1)
  )
}

export function canUpgradeEquipment(level: number): boolean {
  return clampProgressionLevel(level) < 10
}

export function getPlacedDecorationBonus(placements: readonly DecorationPlacement[]): number {
  return placements.reduce((total, placement) => {
    if (!isDecorationKey(placement.decorationKey)) {
      return total
    }
    return total + getDecoration(placement.decorationKey).passiveShellsPerSecond
  }, 0)
}

export type LocalEventProgressRecord = Record<
  EventKey,
  { readonly progress: number; readonly claimed: boolean }
>

export function getLocalEventDefinitions(): typeof localEvents {
  return localEvents
}

export function isLocalEventReady(progress: number, targetProgress: number): boolean {
  return clampLocalEventProgress(progress) >= targetProgress
}

export function canClaimLocalEvent(
  progress: number,
  claimed: boolean,
  targetProgress: number,
): boolean {
  return isLocalEventReady(progress, targetProgress) && !claimed
}

export function applyLocalEventProgress(
  current: LocalEventProgressRecord,
  actionKind: LocalEventActionKind,
  delta: number,
): LocalEventProgressRecord {
  const updates: LocalEventProgressRecord = {
    ...current,
  }
  localEvents.forEach((event) => {
    if (event.actionKind !== actionKind || updates[event.key] === undefined) {
      return
    }
    if (updates[event.key].claimed) {
      return
    }
    updates[event.key] = {
      ...updates[event.key],
      progress: Math.min(
        event.targetProgress,
        clampLocalEventProgress(updates[event.key].progress + Math.max(0, Math.floor(delta))),
      ),
    }
  })
  return updates
}

export function getMilestoneReward(key: MilestoneKey): CollectionMilestoneReward {
  const definition = collectionMilestones.find((candidate) => candidate.key === key)
  if (definition === undefined) {
    return { shellCoins: 0, researchPoints: 0, decorationKey: null }
  }
  return definition.reward
}
