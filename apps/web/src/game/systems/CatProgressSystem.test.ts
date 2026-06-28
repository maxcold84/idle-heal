import { describe, expect, it } from "vitest"
import { parsePersistedGameState } from "../../lib/localSave"
import { getCatTrainingCost, getCatTrainingResult } from "../data/progressionEconomy"
import { defaultGameState, GameStore, persistedFromState } from "../stores/gameStore"
import { CatProgressSystem } from "./CatProgressSystem"

describe("CatProgressSystem", () => {
  it("successful training spends research raises level grants affection and updates the effective bonus", () => {
    // Given: Naro has enough research for level-one training.
    const store = new GameStore({
      ...defaultGameState,
      researchPoints: 12,
      catProgress: {
        ...defaultGameState.catProgress,
        naro: { level: 1, affection: 0 },
      },
    })
    const system = new CatProgressSystem(store)

    // When: Naro trains once.
    const result = system.trainCat("naro")

    // Then: research is spent once, progress advances, and depth bonus preview changes.
    expect(result.kind).toBe("trained")
    expect(store.getState().researchPoints).toBe(0)
    expect(store.getState().catProgress.naro).toEqual({ level: 2, affection: 5 })
    expect(store.getState().localEventProgress["curious-diver-training"]).toEqual({
      progress: 1,
      claimed: false,
    })
    expect(system.getEffectiveBonus("naro")).toEqual({
      bonusType: "depth",
      baseBonus: 8,
      growthBonus: 1,
      totalBonus: 9,
    })
  })

  it("insufficient research training is a no-op", () => {
    // Given: Momo has less research than the current training cost.
    const store = new GameStore({
      ...defaultGameState,
      researchPoints: 11,
      catProgress: {
        ...defaultGameState.catProgress,
        momo: { level: 1, affection: 0 },
      },
    })
    const system = new CatProgressSystem(store)

    // When: training is attempted.
    const result = system.trainCat("momo")

    // Then: the action is refused without mutating currency or cat progress.
    expect(result).toEqual({
      kind: "blocked",
      reason: "insufficientResearch",
      cost: 12,
      progress: { level: 1, affection: 0 },
    })
    expect(store.getState().researchPoints).toBe(11)
    expect(store.getState().catProgress.momo).toEqual({ level: 1, affection: 0 })
  })

  it("level cap training is a no-op", () => {
    // Given: Bibi is already at the level cap.
    const store = new GameStore({
      ...defaultGameState,
      researchPoints: 10_000,
      catProgress: {
        ...defaultGameState.catProgress,
        bibi: { level: 10, affection: 95 },
      },
    })
    const system = new CatProgressSystem(store)

    // When: training is attempted at the cap.
    const result = system.trainCat("bibi")

    // Then: no research is spent and progress remains unchanged.
    expect(result).toEqual({
      kind: "blocked",
      reason: "levelCap",
      cost: Number.POSITIVE_INFINITY,
      progress: { level: 10, affection: 95 },
    })
    expect(store.getState().researchPoints).toBe(10_000)
    expect(store.getState().catProgress.bibi).toEqual({ level: 10, affection: 95 })
  })

  it("training cost and result follow the shared progression economy source of truth", () => {
    // Given: Momo has existing progress and enough research for the shared cost formula.
    const progress = { level: 3, affection: 98 } as const
    const expectedCost = getCatTrainingCost(progress.level)
    const expectedProgress = getCatTrainingResult(progress.level, progress.affection)
    const store = new GameStore({
      ...defaultGameState,
      researchPoints: expectedCost,
      catProgress: {
        ...defaultGameState.catProgress,
        momo: progress,
      },
    })
    const system = new CatProgressSystem(store)

    // When: the cat progress system reports and applies training.
    const cost = system.getTrainingCost("momo")
    const result = system.trainCat("momo")

    // Then: cost and resulting progress match the economy helper contract.
    expect(cost).toBe(expectedCost)
    expect(result.kind).toBe("trained")
    expect(store.getState().catProgress.momo).toEqual(expectedProgress)
  })

  it("computed bonus adds level and affection growth only to the cat specialty", () => {
    // Given: Momo has level and affection growth.
    const store = new GameStore({
      ...defaultGameState,
      catProgress: {
        ...defaultGameState.catProgress,
        momo: { level: 3, affection: 40 },
      },
    })
    const system = new CatProgressSystem(store)

    // When: Momo's effective bonus is requested.
    const bonus = system.getEffectiveBonus("momo")

    // Then: the discovery bonus includes level growth and affection thresholds.
    expect(bonus).toEqual({
      bonusType: "discovery",
      baseBonus: 0.12,
      growthBonus: 4,
      totalBonus: 4.12,
    })
  })

  it("persistence parse keeps trained cat progress after reload", () => {
    // Given: a saved state with trained cat progress.
    const saved = persistedFromState({
      ...defaultGameState,
      catProgress: {
        ...defaultGameState.catProgress,
        bibi: { level: 6, affection: 42 },
      },
    })

    // When: the saved payload crosses the local-save parser boundary.
    const parsed = parsePersistedGameState(saved)
    if (parsed === null) {
      throw new Error("Expected trained cat progress save to parse")
    }

    // Then: the persisted cat progress is preserved.
    expect(parsed.catProgress.bibi).toEqual({ level: 6, affection: 42 })
  })
})
