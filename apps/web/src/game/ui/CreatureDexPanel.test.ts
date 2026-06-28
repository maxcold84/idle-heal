// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from "vitest"
import { defaultGameState, GameStore } from "../stores/gameStore"
import { AudioSystem, type AudioCue, type SoundPlayer } from "../systems/AudioSystem"
import { CreatureDexPanel } from "./CreatureDexPanel"
import { CreatureDiscoveryModal } from "./CreatureDiscoveryModal"

describe("CreatureDexPanel", () => {
  beforeEach(() => {
    document.body.replaceChildren()
  })

  it("shows collection milestone progress and claim state in the dex", () => {
    // Given: three unique discoveries make the first milestone ready.
    const store = new GameStore({
      ...defaultGameState,
      language: "en",
      shellCoins: 10,
      researchPoints: 1,
      discoveredCreatureKeys: ["tiny-stripe-fish", "blue-dot-shrimp", "sleepy-seahorse"],
    })
    const player = new FakeSoundPlayer()
    new CreatureDexPanel(document.body, store, new AudioSystem(player))

    // When: the first milestone claim button is clicked twice.
    const claimButton = findButton("Claim")
    claimButton.click()
    const stateAfterClaim = store.getState()
    findButton("Claimed").click()

    // Then: the milestone UI shows progress and duplicate clicks change no reward state.
    expect(document.body.textContent).toContain("Milestones")
    expect(document.body.textContent).toContain("3 / 3")
    expect(document.body.textContent).toContain("Claimed")
    expect(stateAfterClaim.shellCoins).toBe(50)
    expect(stateAfterClaim.researchPoints).toBe(3)
    expect(stateAfterClaim.ownedDecorationKeys).toEqual(["kelp-lantern"])
    expect(store.getState().shellCoins).toBe(stateAfterClaim.shellCoins)
    expect(store.getState().researchPoints).toBe(stateAfterClaim.researchPoints)
    expect(store.getState().ownedDecorationKeys).toEqual(stateAfterClaim.ownedDecorationKeys)
    expect(player.calls).toEqual(["milestoneClaim"])
  })

  it("does not show duplicate discoveries as claimable milestone progress", () => {
    // Given: duplicated creature keys produce only two unique discoveries.
    const store = new GameStore({
      ...defaultGameState,
      language: "en",
      discoveredCreatureKeys: ["tiny-stripe-fish", "tiny-stripe-fish", "blue-dot-shrimp"],
    })
    new CreatureDexPanel(document.body, store)

    // When: the milestone section renders.
    const lockedButton = findButton("Locked")

    // Then: the first milestone remains locked at 2 / 3 progress.
    expect(document.body.textContent).toContain("2 / 3")
    expect(lockedButton.disabled).toBe(true)
    expect(store.getState().claimedMilestoneKeys).toEqual([])
  })
})

describe("CreatureDiscoveryModal", () => {
  beforeEach(() => {
    document.body.replaceChildren()
  })

  it("surfaces milestone progress after a new creature discovery", () => {
    // Given: the modal is open for the third unique discovered creature.
    const store = new GameStore({
      ...defaultGameState,
      language: "en",
      shellCoins: 0,
      researchPoints: 0,
      discoveredCreatureKeys: ["tiny-stripe-fish", "blue-dot-shrimp", "sleepy-seahorse"],
      discoveryModalCreatureKey: "sleepy-seahorse",
    })
    const player = new FakeSoundPlayer()
    new CreatureDiscoveryModal(document.body, store, new AudioSystem(player))

    // When: the visible modal claim button is clicked.
    const claimButton = findButton("Claim")
    claimButton.click()

    // Then: milestone progress and the claimed reward are visible on the discovery surface.
    expect(document.body.textContent).toContain("Milestones")
    expect(document.body.textContent).toContain("3 / 3")
    expect(document.body.textContent).toContain("Claimed")
    expect(store.getState().shellCoins).toBe(40)
    expect(store.getState().researchPoints).toBe(2)
    expect(store.getState().ownedDecorationKeys).toEqual(["kelp-lantern"])
    expect(player.calls).toEqual(["milestoneClaim"])
  })
})

class FakeSoundPlayer implements SoundPlayer {
  public readonly calls: AudioCue[] = []

  public play(cue: AudioCue): void {
    this.calls.push(cue)
  }

  public setMuted(_muted: boolean): void {}
}

function findButton(label: string): HTMLButtonElement {
  const button = Array.from(document.querySelectorAll("button")).find((candidate) =>
    candidate.textContent?.includes(label) ?? false,
  )
  if (button === undefined) {
    throw new Error(`Expected button containing ${label}`)
  }
  return button
}
