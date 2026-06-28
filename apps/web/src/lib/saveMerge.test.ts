import { describe, expect, it } from "vitest"
import { defaultGameState, persistedFromState, type PersistedGameState } from "../game/stores/gameStore"
import { mergePersistedSaves } from "./saveMerge"

function runtimeSave(payload: unknown): PersistedGameState {
  return JSON.parse(JSON.stringify(payload))
}

describe("saveMerge", () => {
  it("merges progression conflicts with clamps unions event progress and newer placements", () => {
    // Given: two saves with conflicting progression state and the remote save is newer.
    const base = persistedFromState(defaultGameState)
    const local = runtimeSave({
      ...base,
      updatedAt: 100,
      lastCalculatedAt: 100,
      catProgress: {
        naro: { level: 9, affection: 60 },
        momo: { level: 11, affection: 130 },
        bibi: { level: 2, affection: 10 },
        "missing-cat": { level: 10, affection: 100 },
      },
      equipmentLevels: {
        "beginner-diving-suit": 3,
        "small-oxygen-tank": 14,
        "underwater-camera": 2,
        "missing-equipment": 8,
      },
	      ownedDecorationKeys: ["kelp-lantern", "missing-decoration"],
	      placedDecorations: [
	        { slot: "backLeft", decorationKey: "kelp-lantern" },
	      ],
      claimedMilestoneKeys: ["discover-3-creatures", "missing-milestone"],
      localEventProgress: {
        "first-coral-patrol": { progress: 4, claimed: false },
        "curious-diver-training": { progress: -8, claimed: true },
      },
    })
    const remote = runtimeSave({
      ...base,
      updatedAt: 200,
      lastCalculatedAt: 200,
      catProgress: {
        naro: { level: 99, affection: 25 },
        momo: { level: 1, affection: 40 },
        bibi: { level: 6, affection: 70 },
      },
      equipmentLevels: {
        "beginner-diving-suit": 1,
        "small-oxygen-tank": 4,
        "underwater-camera": 10,
      },
      ownedDecorationKeys: ["shell-arch", "pearl-bubble", "shell-arch"],
      placedDecorations: [
        { slot: "backLeft", decorationKey: "shell-arch" },
        { slot: "frontRight", decorationKey: "pearl-bubble" },
        { slot: "missing-slot", decorationKey: "kelp-lantern" },
      ],
      claimedMilestoneKeys: [
        "discover-3-creatures",
        "discover-6-creatures",
        "discover-6-creatures",
      ],
      localEventProgress: {
        "first-coral-patrol": { progress: 2, claimed: true },
        "curious-diver-training": { progress: 3, claimed: false },
        "cozy-tank-corner": { progress: 5, claimed: false },
        "missing-event": { progress: 99, claimed: true },
      },
    })

    // When: the saves are merged.
    const result = mergePersistedSaves({ local, remote })

    // Then: monotonic fields win while newer valid placements win each slot.
    expect(result.source).toBe("remote")
    expect(result.save.catProgress).toEqual({
      naro: { level: 10, affection: 60 },
      momo: { level: 10, affection: 100 },
      bibi: { level: 6, affection: 70 },
    })
    expect(result.save.equipmentLevels).toEqual({
      "beginner-diving-suit": 3,
      "small-oxygen-tank": 10,
      "underwater-camera": 10,
    })
    expect(result.save.ownedDecorationKeys).toEqual(["shell-arch", "pearl-bubble", "kelp-lantern"])
    expect(result.save.placedDecorations).toEqual([
      { slot: "backLeft", decorationKey: "shell-arch" },
      { slot: "frontRight", decorationKey: "pearl-bubble" },
    ])
    expect(result.save.claimedMilestoneKeys).toEqual(["discover-3-creatures", "discover-6-creatures"])
    expect(result.save.localEventProgress).toEqual({
      "first-coral-patrol": { progress: 2, claimed: true },
      "curious-diver-training": { progress: 1, claimed: true },
      "cozy-tank-corner": { progress: 1, claimed: false },
      "first-milestone-claim": { progress: 0, claimed: false },
    })
  })

  it("drops unowned placed decorations at the save merge boundary", () => {
    // Given: two saves whose placement lists include a valid decoration that neither save owns.
    const base = persistedFromState(defaultGameState)
    const local = runtimeSave({
      ...base,
      updatedAt: 300,
      lastCalculatedAt: 300,
      ownedDecorationKeys: ["kelp-lantern"],
      placedDecorations: [
        { slot: "backLeft", decorationKey: "shell-arch" },
        { slot: "backLeft", decorationKey: "kelp-lantern" },
      ],
    })
    const remote = runtimeSave({
      ...base,
      updatedAt: 200,
      lastCalculatedAt: 200,
      ownedDecorationKeys: ["pearl-bubble"],
      placedDecorations: [
        { slot: "frontLeft", decorationKey: "pearl-bubble" },
        { slot: "frontRight", decorationKey: "shell-arch" },
      ],
    })

    // When: the saves are merged after ownership is unioned.
    const result = mergePersistedSaves({ local, remote })

    // Then: placements survive only when backed by merged ownership.
    expect(result.save.ownedDecorationKeys).toEqual(["kelp-lantern", "pearl-bubble"])
    expect(result.save.placedDecorations).toEqual([
      { slot: "backLeft", decorationKey: "kelp-lantern" },
      { slot: "frontLeft", decorationKey: "pearl-bubble" },
    ])
  })

  it("drops disallowed-slot placed decorations at the save merge boundary", () => {
    // Given: merged ownership backs every decoration, but some placements violate allowed slots.
    const base = persistedFromState(defaultGameState)
    const local = runtimeSave({
      ...base,
      updatedAt: 300,
      lastCalculatedAt: 300,
      ownedDecorationKeys: ["kelp-lantern", "pearl-bubble"],
      placedDecorations: [
        { slot: "frontLeft", decorationKey: "kelp-lantern" },
        { slot: "frontRight", decorationKey: "pearl-bubble" },
      ],
    })
    const remote = runtimeSave({
      ...base,
      updatedAt: 200,
      lastCalculatedAt: 200,
      ownedDecorationKeys: ["shell-arch"],
      placedDecorations: [
        { slot: "backLeft", decorationKey: "pearl-bubble" },
        { slot: "backRight", decorationKey: "shell-arch" },
      ],
    })

    // When: the saves are merged after ownership is unioned.
    const result = mergePersistedSaves({ local, remote })

    // Then: placements survive only when backed by ownership and allowed by the definition.
    expect(result.save.ownedDecorationKeys).toEqual(["kelp-lantern", "pearl-bubble", "shell-arch"])
    expect(result.save.placedDecorations).toEqual([
      { slot: "frontRight", decorationKey: "pearl-bubble" },
      { slot: "backRight", decorationKey: "shell-arch" },
    ])
  })
})
