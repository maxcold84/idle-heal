// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from "vitest"
import { DiscoverySystem } from "../systems/DiscoverySystem"
import { EconomySystem } from "../systems/EconomySystem"
import { ExpeditionSystem } from "../systems/ExpeditionSystem"
import { defaultGameState, GameStore } from "../stores/gameStore"
import { AquariumSystem } from "../systems/AquariumSystem"
import { AudioSystem, type AudioCue, type SoundPlayer } from "../systems/AudioSystem"
import { AquariumPanel } from "./AquariumPanel"

describe("AquariumPanel", () => {
  beforeEach(() => {
    document.body.replaceChildren()
  })

  it("renders owned and locked decorations in a compact subsection", () => {
    // Given: one owned decoration and enough shells to show locked purchase actions.
    const store = new GameStore({
      ...defaultGameState,
      language: "en",
      shellCoins: 80,
      ownedDecorationKeys: ["kelp-lantern"],
    })

    // When: the aquarium panel renders.
    new AquariumPanel(document.body, store, new AquariumSystem(store), createExpeditionSystem(store))

    // Then: owned and locked decorations are visible in the same subsection.
    expect(document.body.textContent).toContain("Decorations")
    expect(document.body.textContent).toContain("Kelp Lantern")
    expect(document.body.textContent).toContain("Owned")
    expect(document.body.textContent).toContain("Shell Arch")
    expect(document.body.textContent).toContain("Not owned")
    expect(document.body.querySelectorAll(".panel__grid").length).toBeGreaterThanOrEqual(1)
  })

  it("removes a placed decoration without losing ownership", () => {
    // Given: an owned decoration placed in the back-left slot.
    const store = new GameStore({
      ...defaultGameState,
      language: "en",
      ownedDecorationKeys: ["kelp-lantern"],
      placedDecorations: [{ slot: "backLeft", decorationKey: "kelp-lantern" }],
    })
    new AquariumPanel(document.body, store, new AquariumSystem(store), createExpeditionSystem(store))
    const removeButton = Array.from(document.querySelectorAll("button")).find((button) =>
      button.textContent?.includes("Remove: Back left") ?? false,
    )
    if (removeButton === undefined) {
      throw new Error("Expected remove button to render")
    }

    // When: the remove action is clicked.
    removeButton.click()

    // Then: placement is removed and the decoration remains owned.
    expect(store.getState().placedDecorations).toEqual([])
    expect(store.getState().ownedDecorationKeys).toEqual(["kelp-lantern"])
  })

  it("plays decoration placement feedback only after successful placement", () => {
    // Given: an owned decoration and fake audio.
    const player = new FakeSoundPlayer()
    const store = new GameStore({
      ...defaultGameState,
      language: "en",
      ownedDecorationKeys: ["kelp-lantern"],
    })
    new AquariumPanel(
      document.body,
      store,
      new AquariumSystem(store),
      createExpeditionSystem(store),
      new AudioSystem(player),
    )

    // When: a valid slot placement succeeds.
    findButton("Place: Back left").click()

    // Then: the fake player captures the decoration placement cue.
    expect(store.getState().placedDecorations).toEqual([
      { slot: "backLeft", decorationKey: "kelp-lantern" },
    ])
    expect(player.calls).toEqual(["decorationPlacement"])
  })

  it("renders local event progress reward claim and claimed states", () => {
    // Given: one incomplete event, one ready event, and one claimed event.
    const store = new GameStore({
      ...defaultGameState,
      language: "en",
      localEventProgress: {
        ...defaultGameState.localEventProgress,
        "first-coral-patrol": { progress: 1, claimed: false },
        "curious-diver-training": { progress: 1, claimed: false },
        "cozy-tank-corner": { progress: 1, claimed: true },
      },
    })

    // When: the aquarium panel renders and the ready event is claimed.
    const player = new FakeSoundPlayer()
    new AquariumPanel(
      document.body,
      store,
      new AquariumSystem(store),
      createExpeditionSystem(store),
      new AudioSystem(player),
    )
    const content = document.body.textContent ?? ""
    const readyClaimButton = Array.from(document.querySelectorAll("button")).find((button) =>
      button.textContent?.includes("Claim / shells 20 / research 3") ?? false,
    )
    if (readyClaimButton === undefined) {
      throw new Error("Expected ready event claim button to render")
    }
    readyClaimButton.click()

    // Then: event cards expose names, progress, rewards, disabled incomplete state, and claimed state.
    expect(content).toContain("Local Events")
    expect(content).toContain("First Coral Patrol")
    expect(content).toContain("1 / 2 Progressing")
    expect(content).toContain("Reward: shells 30 / research 2")
    expect(content).toContain("Curious Diver Training")
    expect(content).toContain("1 / 1 Ready")
    expect(content).toContain("Claim / shells 20 / research 3")
    expect(content).toContain("Cozy Tank Corner")
    expect(content).toContain("Reward: shells 25 / research 2")
    expect(content).toContain("Claimed")
    expect(store.getState().localEventProgress["curious-diver-training"].claimed).toBe(true)
    expect(player.calls).toEqual(["eventClaim"])
  })

  it("renders milestone progress status and mixed reward units", () => {
    // Given: one claimed milestone, one ready milestone, and later incomplete milestones.
    const store = new GameStore({
      ...defaultGameState,
      language: "en",
      discoveredCreatureKeys: [
        "tiny-stripe-fish",
        "blue-dot-shrimp",
        "sleepy-seahorse",
        "moon-jelly",
        "bubble-snail",
        "glass-minnow",
      ],
      claimedMilestoneKeys: ["discover-3-creatures"],
    })

    // When: the aquarium panel renders.
    new AquariumPanel(document.body, store, new AquariumSystem(store), createExpeditionSystem(store))

    // Then: each milestone shows capped progress, the correct state, and separated rewards.
    const content = document.body.textContent ?? ""
    expect(content).toContain("Discover 3 creatures")
    expect(content).toContain("3 / 3 Claimed / 40 shells / 2 research / Kelp Lantern")
    expect(content).toContain("Discover 6 creatures")
    expect(content).toContain("6 / 6 Ready / 70 shells / 4 research / Shell Arch")
    expect(content).toContain("Discover 9 creatures")
    expect(content).toContain("6 / 9 Progressing / 100 shells / 6 research / Pearl Bubble")
    expect(content).not.toContain("74 shells")
    expect(content).not.toContain("106 shells")
  })

  it("plays milestone claim feedback and respects muted no-op playback", () => {
    // Given: one ready milestone and disabled audio.
    const player = new FakeSoundPlayer()
    const audio = new AudioSystem(player)
    audio.setEnabled(false)
    const store = new GameStore({
      ...defaultGameState,
      language: "en",
      discoveredCreatureKeys: ["tiny-stripe-fish", "blue-dot-shrimp", "sleepy-seahorse"],
    })
    new AquariumPanel(
      document.body,
      store,
      new AquariumSystem(store),
      createExpeditionSystem(store),
      audio,
    )

    // When: the milestone claim succeeds while audio is disabled.
    findButton("Claim").click()

    // Then: gameplay succeeds and fake playback remains a no-op.
    expect(store.getState().claimedMilestoneKeys).toEqual(["discover-3-creatures"])
    expect(player.calls).toEqual([])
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

function createExpeditionSystem(store: GameStore): ExpeditionSystem {
  return new ExpeditionSystem(store, new DiscoverySystem(), new EconomySystem())
}
