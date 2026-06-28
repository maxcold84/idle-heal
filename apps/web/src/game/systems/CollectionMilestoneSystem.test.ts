import { describe, expect, it } from "vitest"
import { parsePersistedGameState } from "../../lib/localSave"
import { defaultGameState, GameStore, persistedFromState } from "../stores/gameStore"
import { collectionMilestones } from "../data/collectionMilestones"
import { CollectionMilestoneSystem } from "./CollectionMilestoneSystem"

describe("CollectionMilestoneSystem", () => {
  it("defines collection milestones at discovered creature counts 3 6 9 and 12", () => {
    // Given: the static collection milestone table.
    const thresholds = collectionMilestones.map((milestone) => milestone.requiredDiscoveries)

    // When: the thresholds are read by the milestone system.
    // Then: every planned count has exactly one local reward milestone.
    expect(thresholds).toEqual([3, 6, 9, 12])
    expect(collectionMilestones.map((milestone) => milestone.reward.shellCoins)).toEqual([
      40, 70, 100, 150,
    ])
    expect(collectionMilestones.map((milestone) => milestone.reward.researchPoints)).toEqual([
      2, 4, 6, 8,
    ])
    expect(collectionMilestones.map((milestone) => milestone.reward.decorationKey)).toEqual([
      "kelp-lantern",
      "shell-arch",
      "pearl-bubble",
      null,
    ])
  })

  it("makes milestones claimable from unique discovered creature count", () => {
    // Given: duplicate discovery entries for only two unique creatures.
    const store = new GameStore({
      ...defaultGameState,
      discoveredCreatureKeys: ["tiny-stripe-fish", "tiny-stripe-fish", "blue-dot-shrimp"],
    })
    const system = new CollectionMilestoneSystem(store)

    // When: milestone cards are derived.
    const firstMilestone = system
      .getCards()
      .find((milestone) => milestone.key === "discover-3-creatures")

    // Then: duplicate discoveries do not make the first milestone ready.
    expect(firstMilestone?.currentDiscoveries).toBe(2)
    expect(firstMilestone?.ready).toBe(false)
    expect(system.claim("discover-3-creatures")).toBe(false)
  })

  it("grants shells research and decoration ownership exactly once", () => {
    // Given: three unique discoveries make the first milestone ready.
    const store = new GameStore({
      ...defaultGameState,
      shellCoins: 10,
      researchPoints: 1,
      discoveredCreatureKeys: ["tiny-stripe-fish", "blue-dot-shrimp", "sleepy-seahorse"],
    })
    const system = new CollectionMilestoneSystem(store)

    // When: the same milestone is claimed twice.
    const firstClaim = system.claim("discover-3-creatures")
    const secondClaim = system.claim("discover-3-creatures")

    // Then: the local reward is applied once and the claimed key is stored once.
    expect(firstClaim).toBe(true)
    expect(secondClaim).toBe(false)
    expect(store.getState().shellCoins).toBe(50)
    expect(store.getState().researchPoints).toBe(3)
    expect(store.getState().ownedDecorationKeys).toEqual(["kelp-lantern"])
    expect(store.getState().claimedMilestoneKeys).toEqual(["discover-3-creatures"])
    expect(store.getState().localEventProgress["first-milestone-claim"]).toEqual({
      progress: 1,
      claimed: false,
    })
  })

  it("does not duplicate decoration ownership when the unlock was already owned", () => {
    // Given: the milestone decoration is already owned through another local path.
    const store = new GameStore({
      ...defaultGameState,
      discoveredCreatureKeys: ["tiny-stripe-fish", "blue-dot-shrimp", "sleepy-seahorse"],
      ownedDecorationKeys: ["kelp-lantern"],
    })
    const system = new CollectionMilestoneSystem(store)

    // When: the first milestone is claimed.
    const claimed = system.claim("discover-3-creatures")

    // Then: ownership remains deduplicated.
    expect(claimed).toBe(true)
    expect(store.getState().ownedDecorationKeys).toEqual(["kelp-lantern"])
  })

  it("persists claimed milestone state through the save parser boundary", () => {
    // Given: a persisted save with duplicate and unknown milestone keys.
    const persisted = {
      ...persistedFromState({
        ...defaultGameState,
        claimedMilestoneKeys: ["discover-3-creatures", "discover-3-creatures"],
      }),
      claimedMilestoneKeys: [
        "discover-3-creatures",
        "missing-milestone",
        "discover-3-creatures",
      ],
    }

    // When: the save crosses the parser boundary.
    const parsed = parsePersistedGameState(persisted)
    if (parsed === null) {
      throw new Error("Expected milestone save to parse")
    }

    // Then: the valid claimed key survives once and unknown keys are dropped.
    expect(parsed.claimedMilestoneKeys).toEqual(["discover-3-creatures"])
  })
})
