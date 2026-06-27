import { describe, expect, it } from "vitest"
import type { CreatureKey } from "../data/creatures"
import { defaultGameState } from "../stores/gameStore"
import { DiscoverySystem } from "./DiscoverySystem"

describe("DiscoverySystem", () => {
  it("rolls an undiscovered creature when the chance roll succeeds", () => {
    // Given: deterministic rolls that pass discovery and choose the first weighted creature.
    const rolls = [0, 0]
    let callCount = 0
    const system = new DiscoverySystem(() => {
      const value = rolls[callCount] ?? 0
      callCount += 1
      return value
    })

    // When: a shallow reef discovery is rolled.
    const creatureKey = system.rollCreatureDiscovery({
      state: defaultGameState,
      catKey: "naro",
      biomeKey: "shallow-coral-reef",
      equipmentKeys: [],
    })

    // Then: the first current common creature is returned.
    expect(creatureKey).toBe("tiny-stripe-fish")
  })

  it("returns null when every possible creature is already discovered", () => {
    // Given: the shallow reef collection is complete.
    const system = new DiscoverySystem(() => 0)
    const state = {
      ...defaultGameState,
      discoveredCreatureKeys: [
        "tiny-stripe-fish",
        "blue-dot-shrimp",
        "sleepy-seahorse",
        "coral-crab",
        "waving-anemone",
      ] satisfies readonly CreatureKey[],
    }

    // When: discovery succeeds but no undiscovered options remain.
    const creatureKey = system.rollCreatureDiscovery({
      state,
      catKey: "naro",
      biomeKey: "shallow-coral-reef",
      equipmentKeys: [],
    })

    // Then: no duplicate creature is returned.
    expect(creatureKey).toBeNull()
  })

  it("caps discovery chance at the current maximum", () => {
    // Given: repeated camera bonuses that exceed the cap.
    const system = new DiscoverySystem()

    // When: the chance is calculated.
    const chance = system.calculateDiscoveryChance({
      state: defaultGameState,
      catKey: "momo",
      biomeKey: "shallow-coral-reef",
      equipmentKeys: [
        "underwater-camera",
        "underwater-camera",
        "underwater-camera",
        "underwater-camera",
        "underwater-camera",
      ],
    })

    // Then: the public 95% cap is applied.
    expect(chance).toBe(0.95)
  })
})
