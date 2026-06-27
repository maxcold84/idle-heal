import { describe, expect, it } from "vitest"
import type { CreatureKey } from "../data/creatures"
import { defaultGameState, GameStore } from "../stores/gameStore"
import { AquariumSystem } from "./AquariumSystem"

describe("AquariumSystem", () => {
  it("calculates passive shells from level, collection count, and rarity bonuses", () => {
    // Given: a level 2 aquarium with common, uncommon, and rare creatures.
    const store = new GameStore(defaultGameState)
    const system = new AquariumSystem(store)
    const state = {
      ...defaultGameState,
      aquariumLevel: 2,
      discoveredCreatureKeys: [
        "tiny-stripe-fish",
        "sleepy-seahorse",
        "lantern-guppy",
      ] satisfies readonly CreatureKey[],
    }

    // When: passive income is calculated.
    const shellsPerSecond = system.getAquariumShellsPerSecond(state)

    // Then: current rarity bonuses are included.
    expect(shellsPerSecond).toBeCloseTo(0.71)
  })

  it("spends shells and increases the aquarium level when the upgrade is affordable", () => {
    // Given: exactly enough shells for the first upgrade.
    const store = new GameStore({ ...defaultGameState, shellCoins: 100, aquariumLevel: 1 })
    const system = new AquariumSystem(store)

    // When: the aquarium is upgraded.
    const upgraded = system.upgradeAquarium()

    // Then: the level increases and the current cost is spent.
    expect(upgraded).toBe(true)
    expect(store.getState().aquariumLevel).toBe(2)
    expect(store.getState().shellCoins).toBe(0)
  })

  it("rejects an upgrade without mutating state when shells are insufficient", () => {
    // Given: one shell below the first upgrade cost.
    const store = new GameStore({ ...defaultGameState, shellCoins: 99, aquariumLevel: 1 })
    const system = new AquariumSystem(store)

    // When: the aquarium upgrade is attempted.
    const upgraded = system.upgradeAquarium()

    // Then: current state remains unchanged.
    expect(upgraded).toBe(false)
    expect(store.getState().aquariumLevel).toBe(1)
    expect(store.getState().shellCoins).toBe(99)
  })
})
