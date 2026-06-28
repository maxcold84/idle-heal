// @vitest-environment happy-dom

import { describe, expect, it } from "vitest"
import { defaultGameState, GameStore } from "../stores/gameStore"
import { CatCollectionPanel } from "./CatCollectionPanel"

describe("CatCollectionPanel", () => {
  it("panel renders level affection bonus preview and training action behavior", () => {
    // Given: the English cat panel has enough research for one Naro training.
    const host = document.createElement("div")
    const store = new GameStore({
      ...defaultGameState,
      language: "en",
      researchPoints: 12,
      catProgress: {
        ...defaultGameState.catProgress,
        naro: { level: 1, affection: 0 },
      },
    })

    // When: the panel renders and the Naro training action is clicked.
    new CatCollectionPanel(host, store)
    const trainButton = findButton(host, "Train Naro")
    trainButton.click()

    // Then: the visible panel and store both reflect the trained cat.
    expect(host.textContent).toContain("Level 2")
    expect(host.textContent).toContain("Affection 5/100")
    expect(host.textContent).toContain("depth bonus 9")
    expect(store.getState().researchPoints).toBe(0)
    expect(store.getState().catProgress.naro).toEqual({ level: 2, affection: 5 })
  })

  it("panel disables training when research is insufficient", () => {
    // Given: the panel has less research than Momo's training cost.
    const host = document.createElement("div")
    const store = new GameStore({
      ...defaultGameState,
      language: "en",
      researchPoints: 11,
    })

    // When: the panel renders.
    new CatCollectionPanel(host, store)
    const trainButton = findButton(host, "Train Momo")

    // Then: the action communicates the cost and cannot mutate state.
    expect(trainButton.disabled).toBe(true)
    expect(trainButton.textContent).toContain("12 research")
    trainButton.click()
    expect(store.getState().researchPoints).toBe(11)
    expect(store.getState().catProgress.momo).toEqual({ level: 1, affection: 0 })
  })

  it("panel disables training at the level cap", () => {
    // Given: Bibi is already capped.
    const host = document.createElement("div")
    const store = new GameStore({
      ...defaultGameState,
      language: "en",
      researchPoints: 10_000,
      catProgress: {
        ...defaultGameState.catProgress,
        bibi: { level: 10, affection: 100 },
      },
    })

    // When: the panel renders.
    new CatCollectionPanel(host, store)
    const trainButton = findButton(host, "Train Bibi")

    // Then: the capped action is disabled and leaves currency untouched.
    expect(trainButton.disabled).toBe(true)
    expect(trainButton.textContent).toContain("Max level")
    trainButton.click()
    expect(store.getState().researchPoints).toBe(10_000)
    expect(store.getState().catProgress.bibi).toEqual({ level: 10, affection: 100 })
  })
})

function findButton(parent: HTMLElement, label: string): HTMLButtonElement {
  const buttons = Array.from(parent.querySelectorAll("button"))
  const button = buttons.find((candidate) => candidate.textContent?.includes(label) === true)
  if (button === undefined) {
    throw new Error(`Missing button with label: ${label}`)
  }
  return button
}
