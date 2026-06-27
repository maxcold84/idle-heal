import { describe, expect, it } from "vitest"
import { defaultGameState, GameStore } from "../stores/gameStore"
import { AquariumSystem } from "./AquariumSystem"
import { OfflineRewardSystem } from "./OfflineRewardSystem"

describe("OfflineRewardSystem", () => {
  it("calculates offline shells from aquarium income and elapsed seconds", () => {
    // Given: a base aquarium and a save from 10 seconds ago.
    const aquariumSystem = new AquariumSystem(new GameStore(defaultGameState))
    const system = new OfflineRewardSystem(aquariumSystem)
    const state = { ...defaultGameState, lastSavedAt: 1_000 }

    // When: the player returns after 10 seconds.
    const reward = system.calculateOfflineReward(state, 11_000)

    // Then: the reward uses the current 80% offline multiplier.
    expect(reward).toEqual({ shellCoins: 1, secondsAway: 10 })
  })

  it("caps elapsed offline time at two hours", () => {
    // Given: a base aquarium and a save from more than two hours ago.
    const aquariumSystem = new AquariumSystem(new GameStore(defaultGameState))
    const system = new OfflineRewardSystem(aquariumSystem)
    const state = { ...defaultGameState, lastSavedAt: 0 }

    // When: the player returns after three hours.
    const reward = system.calculateOfflineReward(state, 10_800_000)

    // Then: current reward calculation caps the away time at 7,200 seconds.
    expect(reward).toEqual({ shellCoins: 1152, secondsAway: 7200 })
  })
})
