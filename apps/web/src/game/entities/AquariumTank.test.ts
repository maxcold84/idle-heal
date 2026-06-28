import { Container, Graphics } from "pixi.js"
import { describe, expect, it } from "vitest"
import { parsePersistedGameState } from "../../lib/localSave"
import { decorations } from "../data/decorations"
import { defaultGameState, persistedFromState } from "../stores/gameStore"
import { AquariumTank } from "./AquariumTank"

describe("AquariumTank", () => {
  it("defines vector render metadata for every decoration", () => {
    // Given: the static decoration catalog.
    const expectedSlots = ["backLeft", "backRight", "frontLeft", "frontRight"]

    // When: each definition is inspected.
    const metadata = decorations.map((decoration) => ({
      key: decoration.key,
      allowedSlots: decoration.allowedSlots,
      render: decoration.render,
      theme: decoration.theme,
    }))

    // Then: all decorations declare allowed four-slot placement and Pixi vector metadata.
    metadata.forEach((decoration) => {
      expect(decoration.allowedSlots.every((slot) => expectedSlots.includes(slot))).toBe(true)
      expect(decoration.theme.length).toBeGreaterThan(0)
      expect(decoration.render.shape).toMatch(/^(kelp|arch|bubble)$/)
      expect(decoration.render.primaryColor).toBeGreaterThan(0)
      expect(decoration.render.width).toBeGreaterThan(0)
      expect(decoration.render.height).toBeGreaterThan(0)
    })
  })

  it("renders placed decorations as vector graphics behind creatures", () => {
    // Given: a tank with one decoration and one creature.
    const tank = new AquariumTank()
    tank.resize(800, 600)
    tank.setPlacedDecorations([{ slot: "backLeft", decorationKey: "kelp-lantern" }])
    tank.setCreatures(["tiny-stripe-fish"])

    // When: the display tree is inspected.
    const decorationLayer = tank.view.children.find(
      (child): child is Container => child instanceof Container && child.label === "decorations",
    )
    const creatureLayerIndex = tank.view.children.findIndex(
      (child): child is Container => child instanceof Container && child.label === "creatures",
    )
    const decorationLayerIndex = tank.view.children.indexOf(decorationLayer ?? new Container())

    // Then: the decoration is a Pixi vector object and the layer is behind creatures.
    expect(decorationLayer).toBeInstanceOf(Container)
    expect(decorationLayer?.children[0]).toBeInstanceOf(Graphics)
    expect(decorationLayerIndex).toBeGreaterThanOrEqual(0)
    expect(creatureLayerIndex).toBeGreaterThan(decorationLayerIndex)
  })

  it("does not render unowned decorations dropped by save parsing", () => {
    // Given: a persisted payload with a valid unowned placement.
    const parsed = parsePersistedGameState(
      persistedFromState({
        ...defaultGameState,
        ownedDecorationKeys: [],
        placedDecorations: [{ slot: "backLeft", decorationKey: "kelp-lantern" }],
      }),
    )
    if (parsed === null) {
      throw new Error("Expected save payload with unowned placed decoration to parse")
    }
    const tank = new AquariumTank()
    tank.resize(800, 600)

    // When: parsed placements are rendered.
    tank.setPlacedDecorations(parsed.placedDecorations)

    // Then: the parse boundary removed the unowned placement before rendering.
    const decorationLayer = tank.view.children.find(
      (child): child is Container => child instanceof Container && child.label === "decorations",
    )
    expect(parsed.placedDecorations).toEqual([])
    expect(decorationLayer?.children).toHaveLength(0)
  })

  it("does not render disallowed-slot decorations dropped by save parsing", () => {
    // Given: a persisted payload with an owned placement in a slot its definition disallows.
    const parsed = parsePersistedGameState(
      persistedFromState({
        ...defaultGameState,
        ownedDecorationKeys: ["pearl-bubble"],
        placedDecorations: [{ slot: "backLeft", decorationKey: "pearl-bubble" }],
      }),
    )
    if (parsed === null) {
      throw new Error("Expected save payload with disallowed-slot decoration to parse")
    }
    const tank = new AquariumTank()
    tank.resize(800, 600)

    // When: parsed placements are rendered.
    tank.setPlacedDecorations(parsed.placedDecorations)

    // Then: the parse boundary removed the disallowed-slot placement before rendering.
    const decorationLayer = tank.view.children.find(
      (child): child is Container => child instanceof Container && child.label === "decorations",
    )
    expect(parsed.placedDecorations).toEqual([])
    expect(decorationLayer?.children).toHaveLength(0)
  })
})
