import { describe, expect, it } from "vitest"
import { EconomySystem } from "./EconomySystem"

describe("EconomySystem", () => {
  it("calculates expedition rewards when equipment and a discovery bonus apply", () => {
    // Given: a shallow reef expedition with all current starter equipment.
    const system = new EconomySystem()

    // When: the expedition discovers a creature.
    const reward = system.calculateExpeditionReward({
      catKey: "naro",
      biomeKey: "shallow-coral-reef",
      equipmentKeys: ["beginner-diving-suit", "small-oxygen-tank", "underwater-camera"],
      discoveredCreatureKey: "tiny-stripe-fish",
    })

    // Then: shell and research rewards reflect current multiplier and flooring behavior.
    expect(reward).toEqual({
      shellCoins: 36,
      researchPoints: 5,
      discoveredCreatureKey: "tiny-stripe-fish",
    })
  })

  it("keeps a no-discovery reward nullable when no creature is found", () => {
    // Given: a base shallow reef expedition without equipment.
    const system = new EconomySystem()

    // When: the expedition returns without a discovery.
    const reward = system.calculateExpeditionReward({
      catKey: "bibi",
      biomeKey: "shallow-coral-reef",
      equipmentKeys: [],
      discoveredCreatureKey: null,
    })

    // Then: current rewards are floored and no discovery key is synthesized.
    expect(reward).toEqual({
      shellCoins: 26,
      researchPoints: 4,
      discoveredCreatureKey: null,
    })
  })
})
