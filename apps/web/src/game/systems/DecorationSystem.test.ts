import { describe, expect, it } from "vitest"
import { parsePersistedGameState } from "../../lib/localSave"
import { defaultGameState, GameStore, persistedFromState } from "../stores/gameStore"
import { DecorationSystem } from "./DecorationSystem"

describe("DecorationSystem", () => {
  it("purchases a decoration once when shells are sufficient", () => {
    // Given: a fresh store with enough shells for a kelp lantern.
    const store = new GameStore({ ...defaultGameState, shellCoins: 35 })
    const system = new DecorationSystem(store)

    // When: the same decoration is purchased twice.
    const firstPurchase = system.purchaseDecoration("kelp-lantern")
    const secondPurchase = system.purchaseDecoration("kelp-lantern")

    // Then: ownership is stored once and only the first cost is paid.
    expect(firstPurchase).toBe(true)
    expect(secondPurchase).toBe(false)
    expect(store.getState().ownedDecorationKeys).toEqual(["kelp-lantern"])
    expect(store.getState().shellCoins).toBe(0)
  })

  it("blocks placement for unowned decorations", () => {
    // Given: a store that has not purchased any decoration.
    const store = new GameStore(defaultGameState)
    const system = new DecorationSystem(store)

    // When: an unowned decoration placement is attempted.
    const placed = system.placeDecoration("backLeft", "kelp-lantern")

    // Then: no placement is recorded.
    expect(placed).toBe(false)
    expect(store.getState().placedDecorations).toEqual([])
  })

  it("places owned decorations and applies passive income only while placed", () => {
    // Given: an owned kelp lantern in an otherwise empty aquarium.
    const store = new GameStore({
      ...defaultGameState,
      ownedDecorationKeys: ["kelp-lantern"],
    })
    const system = new DecorationSystem(store)

    // When: the decoration is placed and then removed.
    const placed = system.placeDecoration("backLeft", "kelp-lantern")
    const placedBonus = system.getPlacedDecorationShellsPerSecond()
    const removed = system.removeDecoration("backLeft")
    const removedBonus = system.getPlacedDecorationShellsPerSecond()

    // Then: passive income exists only during placement and ownership remains.
    expect(placed).toBe(true)
    expect(placedBonus).toBeCloseTo(0.02)
    expect(removed).toBe(true)
    expect(removedBonus).toBe(0)
    expect(store.getState().ownedDecorationKeys).toEqual(["kelp-lantern"])
    expect(store.getState().placedDecorations).toEqual([])
  })

  it("rejects duplicate placement of the same decoration", () => {
    // Given: a kelp lantern already placed in one slot.
    const store = new GameStore({
      ...defaultGameState,
      ownedDecorationKeys: ["kelp-lantern"],
      placedDecorations: [{ slot: "backLeft", decorationKey: "kelp-lantern" }],
    })
    const system = new DecorationSystem(store)

    // When: the same decoration is placed again.
    const sameSlot = system.placeDecoration("backLeft", "kelp-lantern")
    const differentSlot = system.placeDecoration("backRight", "kelp-lantern")

    // Then: duplicate placement is rejected and the original slot is unchanged.
    expect(sameSlot).toBe(false)
    expect(differentSlot).toBe(false)
    expect(store.getState().placedDecorations).toEqual([
      { slot: "backLeft", decorationKey: "kelp-lantern" },
    ])
  })

  it("replaces an occupied slot without refunding the removed decoration", () => {
    // Given: two owned back-slot decorations and one occupied slot.
    const store = new GameStore({
      ...defaultGameState,
      shellCoins: 0,
      ownedDecorationKeys: ["kelp-lantern", "shell-arch"],
      placedDecorations: [{ slot: "backLeft", decorationKey: "kelp-lantern" }],
    })
    const system = new DecorationSystem(store)

    // When: another decoration is placed into the occupied slot.
    const placed = system.placeDecoration("backLeft", "shell-arch")

    // Then: the slot is replaced, both decorations remain owned, and shells are unchanged.
    expect(placed).toBe(true)
    expect(store.getState().placedDecorations).toEqual([
      { slot: "backLeft", decorationKey: "shell-arch" },
    ])
    expect(store.getState().ownedDecorationKeys).toEqual(["kelp-lantern", "shell-arch"])
    expect(store.getState().shellCoins).toBe(0)
  })

  it("preserves decoration ownership and placement through save parsing", () => {
    // Given: a persisted state with an owned and placed decoration.
    const persisted = persistedFromState({
      ...defaultGameState,
      ownedDecorationKeys: ["kelp-lantern"],
      placedDecorations: [{ slot: "backLeft", decorationKey: "kelp-lantern" }],
    })

    // When: the persisted state crosses the save parser boundary.
    const parsed = parsePersistedGameState(persisted)
    if (parsed === null) {
      throw new Error("Expected decoration save to parse")
    }

    // Then: ownership and placement reload unchanged.
    expect(parsed.ownedDecorationKeys).toEqual(["kelp-lantern"])
    expect(parsed.placedDecorations).toEqual([
      { slot: "backLeft", decorationKey: "kelp-lantern" },
    ])
  })
})
