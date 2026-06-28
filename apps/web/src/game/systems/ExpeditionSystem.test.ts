import { describe, expect, it } from "vitest"
import {
  defaultCatProgress,
  defaultGameState,
  defaultLocalEventProgress,
  type LocalEventProgress,
} from "../stores/gameStore"
import { DiscoverySystem } from "./DiscoverySystem"
import { EconomySystem } from "./EconomySystem"
import { ExpeditionSystem } from "./ExpeditionSystem"
import { calculateExpeditionPreview } from "./ExpeditionPlanning"
import { GameStore } from "../stores/gameStore"

describe("ExpeditionSystem", () => {
  it("does not change local event progress when starting an expedition", () => {
    const store = new GameStore(defaultGameState)
    const system = new ExpeditionSystem(store, new DiscoverySystem(() => 1), new EconomySystem())

    const start = system.startExpedition({
      catKey: "naro",
      biomeKey: "shallow-coral-reef",
      equipmentKeys: ["beginner-diving-suit"],
    })
    expect(start).toEqual({ kind: "ok", message: { kind: "catStarted", catKey: "naro" } })
    expect(store.getState().localEventProgress).toEqual(defaultLocalEventProgress)
  })

  it("increases affection and coral local event progress when a coral expedition is completed", () => {
    const store = new GameStore({
      ...defaultGameState,
      localEventProgress: { ...defaultLocalEventProgress },
    })
    const system = new ExpeditionSystem(store, new DiscoverySystem(() => 1), new EconomySystem())

    const start = system.startExpedition({
      catKey: "naro",
      biomeKey: "shallow-coral-reef",
      equipmentKeys: ["beginner-diving-suit"],
    })
    expect(start.kind).toBe("ok")

    makeActiveExpeditionReady(store)

    const completion = system.completeExpedition()
    expect(completion.kind).toBe("completed")
    if (completion.kind !== "completed") {
      throw new Error("Expected completed expedition")
    }
    expect(completion.reward.discoveredCreatureKey).toBeNull()
    const state = store.getState()
    expect(state.catProgress.naro.affection).toBe(defaultCatProgress.naro.affection + 3)
    expect(state.localEventProgress["first-coral-patrol"].progress).toBe(1)
    expect(state.localEventProgress["curious-diver-training"].progress).toBe(0)
  })

  it("does not change coral local event progress from unrelated expedition biomes", () => {
    // Given: a non-coral expedition that can complete.
    const store = new GameStore({
      ...defaultGameState,
      localEventProgress: { ...defaultLocalEventProgress },
    })
    const system = new ExpeditionSystem(store, new DiscoverySystem(() => 1), new EconomySystem())
    const start = system.startExpedition({
      catKey: "naro",
      biomeKey: "seagrass-forest",
      equipmentKeys: ["beginner-diving-suit", "small-oxygen-tank"],
    })
    expect(start.kind).toBe("ok")
    makeActiveExpeditionReady(store)

    // When: the non-coral expedition is completed.
    const completion = system.completeExpedition()

    // Then: the coral event remains unchanged.
    expect(completion.kind).toBe("completed")
    expect(store.getState().localEventProgress["first-coral-patrol"].progress).toBe(0)
  })

  it("completeExpedition caps affection at one hundred when production completion grants affection", () => {
    // Given: a real active expedition for a cat one point below the affection cap.
    const store = new GameStore({
      ...defaultGameState,
      catProgress: {
        ...defaultGameState.catProgress,
        naro: { level: 4, affection: 99 },
      },
      localEventProgress: { ...defaultLocalEventProgress },
    })
    const system = new ExpeditionSystem(store, new DiscoverySystem(() => 1), new EconomySystem())

    const start = system.startExpedition({
      catKey: "naro",
      biomeKey: "shallow-coral-reef",
      equipmentKeys: ["beginner-diving-suit"],
    })
    expect(start.kind).toBe("ok")
    makeActiveExpeditionReady(store)

    // When: the production completion method claims the expedition.
    const completion = system.completeExpedition()

    // Then: the completed expedition rewards affection without exceeding the cap.
    expect(completion.kind).toBe("completed")
    expect(store.getState().catProgress.naro).toEqual({ level: 4, affection: 100 })
  })

  it("grants bonus local progress and milestone readiness when a discovery completes", () => {
    const store = new GameStore({
      ...defaultGameState,
      discoveredCreatureKeys: ["blue-dot-shrimp", "sleepy-seahorse"],
      localEventProgress: {
        ...defaultLocalEventProgress,
      },
    })
    const system = new ExpeditionSystem(store, new DiscoverySystem(() => 0), new EconomySystem())

    const start = system.startExpedition({
      catKey: "naro",
      biomeKey: "shallow-coral-reef",
      equipmentKeys: ["beginner-diving-suit"],
    })
    expect(start.kind).toBe("ok")

    makeActiveExpeditionReady(store)

    const completion = system.completeExpedition()
    expect(completion.kind).toBe("completed")
    if (completion.kind !== "completed") {
      throw new Error("Expected completed expedition")
    }
    expect(completion.reward.discoveredCreatureKey).not.toBeNull()
    const state = store.getState()
    expect(state.discoveredCreatureKeys.length).toBe(3)
    expect(state.localEventProgress["first-coral-patrol"].progress).toBe(1)
    expect(system.getMilestoneCards().find((milestone) => milestone.key === "discover-3-creatures")?.ready).toBe(
      true,
    )
    expect(system.claimMilestone("discover-3-creatures")).toBe(true)
    expect(system.claimMilestone("discover-3-creatures")).toBe(false)
  })

  it("prevents local event reward claim duplication", () => {
    const duplicatedProgress = {
      ...defaultLocalEventProgress,
      "first-coral-patrol": { progress: 2, claimed: false },
    } satisfies Record<keyof typeof defaultLocalEventProgress, LocalEventProgress>
    const store = new GameStore({
      ...defaultGameState,
      localEventProgress: duplicatedProgress,
    })
    const system = new ExpeditionSystem(store, new DiscoverySystem(), new EconomySystem())

    expect(system.claimLocalEvent("first-coral-patrol")).toBe(true)
    expect(system.claimLocalEvent("first-coral-patrol")).toBe(false)
    expect(store.getState().localEventProgress["first-coral-patrol"].claimed).toBe(true)
  })

  it("keeps a low-depth loadout blocked until the tested cat progression path is applied", () => {
    // Given: Naro has enough oxygen for the shipwreck, but not enough effective depth.
    const store = new GameStore({
      ...defaultGameState,
      catProgress: {
        ...defaultGameState.catProgress,
        naro: { level: 3, affection: 40 },
      },
      equipmentLevels: {
        ...defaultGameState.equipmentLevels,
        "small-oxygen-tank": 5,
      },
    })
    const system = new ExpeditionSystem(store, new DiscoverySystem(() => 1), new EconomySystem())

    // When: the low-depth loadout tries to enter the old shipwreck before cat progression catches up.
    const blocked = system.startExpedition({
      catKey: "naro",
      biomeKey: "old-shipwreck",
      equipmentKeys: ["small-oxygen-tank"],
    })

    // Then: it is blocked at the exact effective depth before the tested progression path.
    expect(blocked).toEqual({
      kind: "blocked",
      message: { kind: "needDepth", required: 24, current: 22 },
    })

    // When: the tested cat progression path raises the effective depth.
    store.setState((current) => ({
      ...current,
      catProgress: {
        ...current.catProgress,
        naro: { level: 5, affection: 80 },
      },
    }))
    const allowed = system.startExpedition({
      catKey: "naro",
      biomeKey: "old-shipwreck",
      equipmentKeys: ["small-oxygen-tank"],
    })

    // Then: the same loadout becomes eligible without wall-clock reward changes.
    expect(allowed).toEqual({ kind: "ok", message: { kind: "catStarted", catKey: "naro" } })
  })

  it("keeps the one-active-expedition guard after progression unlocks a route", () => {
    // Given: progressed gear makes the old shipwreck available.
    const store = new GameStore({
      ...defaultGameState,
      equipmentLevels: {
        ...defaultGameState.equipmentLevels,
        "beginner-diving-suit": 2,
      },
    })
    const system = new ExpeditionSystem(store, new DiscoverySystem(() => 1), new EconomySystem())
    const first = system.startExpedition({
      catKey: "momo",
      biomeKey: "old-shipwreck",
      equipmentKeys: ["beginner-diving-suit", "small-oxygen-tank"],
    })

    // When: another expedition is requested while the first one is active.
    const second = system.startExpedition({
      catKey: "naro",
      biomeKey: "shallow-coral-reef",
      equipmentKeys: ["beginner-diving-suit"],
    })

    // Then: only one active expedition is allowed.
    expect(first.kind).toBe("ok")
    expect(second).toEqual({ kind: "blocked", message: { kind: "completeCurrentFirst" } })
  })

  it("uses progression-aware helpers for preview duration discovery and rewards", () => {
    // Given: cat progress and matching equipment levels are both above starter values.
    const store = new GameStore({
      ...defaultGameState,
      catProgress: {
        ...defaultGameState.catProgress,
        momo: { level: 3, affection: 40 },
      },
      equipmentLevels: {
        ...defaultGameState.equipmentLevels,
        "small-oxygen-tank": 3,
        "underwater-camera": 4,
      },
    })

    // When: expedition planning previews a seagrass loadout with all starter gear.
    const preview = calculateExpeditionPreview({
      state: store.getState(),
      catKey: "momo",
      biomeKey: "seagrass-forest",
      equipmentKeys: ["beginner-diving-suit", "small-oxygen-tank", "underwater-camera"],
    })

    // Then: effective stats, duration, discovery chance, and rewards all include progression.
    expect(preview).toEqual({
      effectiveDepth: 22,
      effectiveOxygen: 30,
      discoveryChance: 0.95,
      durationSeconds: 9,
      shellReward: 83,
      researchReward: 17,
    })
  })
})

function makeActiveExpeditionReady(store: GameStore): void {
  store.setState((current) => {
    const activeExpedition = current.activeExpedition
    if (activeExpedition === null) {
      return current
    }
    return {
      ...current,
      activeExpedition: {
        ...activeExpedition,
        startedAt: Date.now() - 30_000,
        durationSeconds: 1,
      },
    }
  })
}
