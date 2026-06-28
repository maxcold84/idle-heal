import { getCat, type CatBonusType, type CatKey } from "../data/cats"
import {
  getCatDepthBonusFromProgress,
  getCatDiscoveryBonusFromProgress,
  getCatGrowthPoints,
  getCatResearchBonusFromProgress,
  getCatTrainingCost,
  getCatTrainingResult,
} from "../data/progressionEconomy"
import type { CatProgress, GameStore } from "../stores/gameStore"
import { recordLocalEventAction } from "./LocalEventSystem"

export type CatEffectiveBonus = {
  readonly bonusType: CatBonusType
  readonly baseBonus: number
  readonly growthBonus: number
  readonly totalBonus: number
}

export type CatTrainingBlockReason = "insufficientResearch" | "levelCap" | "notOwned"

export type CatTrainingResult =
  | {
      readonly kind: "trained"
      readonly cost: number
      readonly progress: CatProgress
      readonly bonus: CatEffectiveBonus
    }
  | {
      readonly kind: "blocked"
      readonly reason: CatTrainingBlockReason
      readonly cost: number
      readonly progress: CatProgress
    }

export class CatProgressSystem {
  public constructor(private readonly store: GameStore) {}

  public getProgress(catKey: CatKey): CatProgress {
    return this.store.getState().catProgress[catKey]
  }

  public getTrainingCost(catKey: CatKey): number {
    const progress = this.getProgress(catKey)
    if (progress.level >= 10) {
      return Number.POSITIVE_INFINITY
    }
    return getCatTrainingCost(progress.level)
  }

  public getEffectiveBonus(catKey: CatKey): CatEffectiveBonus {
    const progress = this.getProgress(catKey)
    return calculateEffectiveCatBonus(catKey, progress)
  }

  public trainCat(catKey: CatKey): CatTrainingResult {
    const state = this.store.getState()
    const progress = state.catProgress[catKey]
    const cost = this.getTrainingCost(catKey)
    if (!state.ownedCatKeys.includes(catKey)) {
      return { kind: "blocked", reason: "notOwned", cost, progress }
    }
    if (progress.level >= 10) {
      return { kind: "blocked", reason: "levelCap", cost, progress }
    }
    if (state.researchPoints < cost) {
      return { kind: "blocked", reason: "insufficientResearch", cost, progress }
    }

    const nextProgress = getCatTrainingResult(progress.level, progress.affection)
    this.store.setState((current) => ({
      ...current,
      researchPoints: current.researchPoints - cost,
      catProgress: {
        ...current.catProgress,
        [catKey]: nextProgress,
      },
      localEventProgress: recordLocalEventAction(current.localEventProgress, "trainCat"),
    }))

    return {
      kind: "trained",
      cost,
      progress: nextProgress,
      bonus: calculateEffectiveCatBonus(catKey, nextProgress),
    }
  }
}

function calculateEffectiveCatBonus(
  catKey: CatKey,
  progress: CatProgress,
): CatEffectiveBonus {
  const cat = getCat(catKey)
  const baseBonus = getSpecialtyBaseBonus(cat.bonusType, catKey)
  const totalBonus = getSpecialtyTotalBonus(cat.bonusType, catKey, progress)
  return {
    bonusType: cat.bonusType,
    baseBonus,
    growthBonus: getCatGrowthPoints(progress.level, progress.affection),
    totalBonus,
  }
}

function getSpecialtyBaseBonus(bonusType: CatBonusType, catKey: CatKey): number {
  const cat = getCat(catKey)
  switch (bonusType) {
    case "depth":
      return cat.depthBonus
    case "discovery":
      return cat.discoveryBonus
    case "research":
      return cat.researchBonus
  }
  const exhausted: never = bonusType
  return exhausted
}

function getSpecialtyTotalBonus(
  bonusType: CatBonusType,
  catKey: CatKey,
  progress: CatProgress,
): number {
  switch (bonusType) {
    case "depth":
      return getCatDepthBonusFromProgress(catKey, progress.level, progress.affection)
    case "discovery":
      return getCatDiscoveryBonusFromProgress(catKey, progress.level, progress.affection)
    case "research":
      return getCatResearchBonusFromProgress(catKey, progress.level, progress.affection)
  }
  const exhausted: never = bonusType
  return exhausted
}
