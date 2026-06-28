// @vitest-environment happy-dom

import { describe, expect, it } from "vitest"
import { defaultGameState, GameStore } from "../stores/gameStore"
import { AudioSystem, type AudioCue, type SoundPlayer } from "../systems/AudioSystem"
import { EquipmentPanel } from "./EquipmentPanel"

describe("EquipmentPanel", () => {
  it("panel renders current level, next bonus, cost, and upgrade action", () => {
    // Given: an English equipment panel with enough shells for the first suit upgrade.
    const host = document.createElement("div")
    const store = new GameStore({ ...defaultGameState, language: "en", shellCoins: 30 })

    // When: the panel renders.
    new EquipmentPanel(host, store)

    // Then: the visible DOM exposes level, next bonus, cost, and action text.
    expect(host.textContent).toContain("Beginner Diving Suit / Lv. 1")
    expect(host.textContent).toContain("Next: Depth +14 / Oxygen +2")
    expect(host.textContent).toContain("Cost: 30 shells")
    expect(findButton(host, "Upgrade").disabled).toBe(false)
  })

  it("oxygen tank next bonus displays oxygen without non-matching depth scaling", () => {
    // Given: an English equipment panel with the small oxygen tank at level 1.
    const host = document.createElement("div")
    const store = new GameStore({ ...defaultGameState, language: "en", shellCoins: 28 })

    // When: the panel renders.
    new EquipmentPanel(host, store)

    // Then: the oxygen tank row shows only the matching upgraded oxygen stat.
    const oxygenTankRowText = findRow(host, "Small Oxygen Tank").textContent
    expect(oxygenTankRowText).toContain("Next: Oxygen +16")
    expect(oxygenTankRowText).not.toContain("Depth +2")
  })

  it("successful upgrade action spends shell coins and rerenders the next level", () => {
    // Given: an owned suit with exactly enough shells for the first upgrade.
    const host = document.createElement("div")
    const store = new GameStore({ ...defaultGameState, language: "en", shellCoins: 30 })
    const player = new FakeSoundPlayer()
    new EquipmentPanel(host, store, new AudioSystem(player))

    // When: the upgrade action is clicked.
    findButtonInRow(host, "Beginner Diving Suit", "Upgrade").click()

    // Then: the level and shell balance update through the real store.
    expect(store.getState().shellCoins).toBe(0)
    expect(store.getState().equipmentLevels["beginner-diving-suit"]).toBe(2)
    expect(host.textContent).toContain("Beginner Diving Suit / Lv. 2")
    expect(host.textContent).toContain("Cost: 48 shells")
    expect(player.calls).toEqual(["upgrade"])
  })

  it("non-owned block disables the panel action without mutating state", () => {
    // Given: a non-owned camera shown in the equipment panel.
    const host = document.createElement("div")
    const store = new GameStore({
      ...defaultGameState,
      language: "en",
      shellCoins: 999,
      ownedEquipmentKeys: ["beginner-diving-suit", "small-oxygen-tank"],
    })
    new EquipmentPanel(host, store)

    // When: the camera action is inspected and clicked.
    const cameraUpgrade = findButtonInRow(host, "Underwater Camera", "Not owned")
    cameraUpgrade.click()

    // Then: the disabled action keeps the save data unchanged.
    expect(cameraUpgrade.disabled).toBe(true)
    expect(store.getState().shellCoins).toBe(999)
    expect(store.getState().equipmentLevels["underwater-camera"]).toBe(1)
  })

  it("insufficient shells block disables the panel action without mutating state", () => {
    // Given: an owned suit with one shell less than the upgrade cost.
    const host = document.createElement("div")
    const store = new GameStore({ ...defaultGameState, language: "en", shellCoins: 29 })
    new EquipmentPanel(host, store)

    // When: the suit action is inspected and clicked.
    const suitUpgrade = findButtonInRow(host, "Beginner Diving Suit", "Not enough shells")
    suitUpgrade.click()

    // Then: the disabled action keeps the save data unchanged.
    expect(suitUpgrade.disabled).toBe(true)
    expect(store.getState().shellCoins).toBe(29)
    expect(store.getState().equipmentLevels["beginner-diving-suit"]).toBe(1)
  })

  it("level cap block disables the panel action without mutating state", () => {
    // Given: an owned camera at the level cap.
    const host = document.createElement("div")
    const store = new GameStore({
      ...defaultGameState,
      language: "en",
      shellCoins: 999,
      equipmentLevels: { ...defaultGameState.equipmentLevels, "underwater-camera": 10 },
    })
    new EquipmentPanel(host, store)

    // When: the capped camera action is inspected and clicked.
    const cameraUpgrade = findButtonInRow(host, "Underwater Camera", "Max level")
    cameraUpgrade.click()

    // Then: the disabled action keeps the save data unchanged.
    expect(cameraUpgrade.disabled).toBe(true)
    expect(store.getState().shellCoins).toBe(999)
    expect(store.getState().equipmentLevels["underwater-camera"]).toBe(10)
  })
})

class FakeSoundPlayer implements SoundPlayer {
  public readonly calls: AudioCue[] = []

  public play(cue: AudioCue): void {
    this.calls.push(cue)
  }

  public setMuted(_muted: boolean): void {}
}

function findButton(host: HTMLElement, ...textParts: readonly string[]): HTMLButtonElement {
  const buttons = Array.from(host.querySelectorAll("button"))
  const button = buttons.find((candidate) =>
    textParts.every((textPart) => candidate.textContent?.includes(textPart) === true),
  )
  if (button === undefined) {
    throw new Error(`Button not found: ${textParts.join(" ")}`)
  }
  return button
}

function findButtonInRow(
  host: HTMLElement,
  rowText: string,
  buttonText: string,
): HTMLButtonElement {
  const row = findRow(host, rowText)
  const buttons = Array.from(row.querySelectorAll<HTMLButtonElement>("button.action-button"))
  const button = buttons.find((candidate) => candidate.textContent?.includes(buttonText) === true)
  if (button === undefined) {
    throw new Error(`Button not found in ${rowText}: ${buttonText}`)
  }
  return button
}

function findRow(host: HTMLElement, rowText: string): Element {
  const rows = Array.from(host.querySelectorAll(".panel__stack"))
  const row = rows.find((candidate) => candidate.textContent?.includes(rowText) === true)
  if (row === undefined) {
    throw new Error(`Row not found: ${rowText}`)
  }
  return row
}
