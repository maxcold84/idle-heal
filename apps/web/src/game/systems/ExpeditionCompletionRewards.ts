import type { CreatureKey } from "../data/creatures"
import { clampAffection, type ProgressionLevel } from "../data/progressionEconomy"
import type { CatProgress } from "../stores/gameStore"

export function appendUniqueCreature(
  currentKeys: readonly CreatureKey[],
  discoveredCreatureKey: CreatureKey | null,
): readonly CreatureKey[] {
  if (discoveredCreatureKey === null || currentKeys.includes(discoveredCreatureKey)) {
    return currentKeys
  }
  return [...currentKeys, discoveredCreatureKey]
}

export function getExpeditionAffectionReward(
  catProgress: CatProgress,
  extraAffection: number,
): { readonly level: ProgressionLevel; readonly affection: number } {
  if (extraAffection <= 0) {
    return catProgress
  }
  return {
    level: catProgress.level,
    affection: Math.min(100, clampAffection(catProgress.affection) + extraAffection),
  }
}
