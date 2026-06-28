import { describe, expect, it } from "vitest"
import { parsePersistedGameState } from "../../lib/localSave"
import type { CreatureKey } from "../data/creatures"
import type { DecorationKey, DecorationPlacement } from "../data/decorations"
import { defaultGameState, GameStore, persistedFromState } from "../stores/gameStore"
import type { GameState } from "../stores/gameStore"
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

  it("adds shell income only from placed decorations, not from owned-only decoration state", () => {
    // Given: a tank with an owned decoration that is not placed, plus one placed decoration in a different run.
    const stateWithPlaced: GameState = {
      ...defaultGameState,
      aquariumLevel: 1,
      ownedDecorationKeys: ["kelp-lantern", "shell-arch"] satisfies readonly DecorationKey[],
      placedDecorations: [
        { slot: "backLeft", decorationKey: "kelp-lantern" },
      ] satisfies readonly DecorationPlacement[],
    }
    const store = new GameStore(stateWithPlaced)
    const system = new AquariumSystem(store)
    const withoutPlaced = system.getAquariumShellsPerSecond({
      ...stateWithPlaced,
      placedDecorations: [],
    })
    const withPlaced = system.getAquariumShellsPerSecond(store.getState())

    // Then: passive income only changes with placed decorations; owned-only inventory is ignored.
    expect(withoutPlaced).toBeCloseTo(0.2)
    expect(withPlaced).toBeCloseTo(0.22)
    expect(withPlaced - withoutPlaced).toBeCloseTo(0.02)
  })

  it("does not count unowned placements dropped by save parsing", () => {
    // Given: a persisted payload with a valid placement for a decoration that is not owned.
    const persisted = persistedFromState({
      ...defaultGameState,
      ownedDecorationKeys: [],
      placedDecorations: [
        { slot: "backLeft", decorationKey: "kelp-lantern" },
      ] satisfies readonly DecorationPlacement[],
    })
    const parsed = parsePersistedGameState(persisted)
    if (parsed === null) {
      throw new Error("Expected save payload with unowned placed decoration to parse")
    }
    const store = new GameStore({ ...defaultGameState, ...parsed })
    const system = new AquariumSystem(store)

    // When: passive income is calculated from the parsed save state.
    const shellsPerSecond = system.getAquariumShellsPerSecond(store.getState())

    // Then: the dropped placement contributes no decoration income.
    expect(parsed.placedDecorations).toEqual([])
    expect(shellsPerSecond).toBeCloseTo(0.2)
  })

  it("does not count disallowed-slot placements dropped by save parsing", () => {
    // Given: a persisted payload with an owned decoration in a slot its definition disallows.
    const persisted = persistedFromState({
      ...defaultGameState,
      ownedDecorationKeys: ["pearl-bubble"],
      placedDecorations: [
        { slot: "backLeft", decorationKey: "pearl-bubble" },
      ] satisfies readonly DecorationPlacement[],
    })
    const parsed = parsePersistedGameState(persisted)
    if (parsed === null) {
      throw new Error("Expected save payload with disallowed-slot decoration to parse")
    }
    const store = new GameStore({ ...defaultGameState, ...parsed })
    const system = new AquariumSystem(store)

    // When: passive income is calculated from the parsed save state.
    const shellsPerSecond = system.getAquariumShellsPerSecond(store.getState())

    // Then: the dropped placement contributes no decoration income.
    expect(parsed.placedDecorations).toEqual([])
    expect(shellsPerSecond).toBeCloseTo(0.2)
  })
})
