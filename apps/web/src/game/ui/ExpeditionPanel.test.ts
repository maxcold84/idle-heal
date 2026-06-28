// @vitest-environment happy-dom

import { describe, expect, it } from "vitest"
import { defaultGameState, GameStore } from "../stores/gameStore"
import { AudioSystem, type AudioCue, type SoundPlayer } from "../systems/AudioSystem"
import { DiscoverySystem } from "../systems/DiscoverySystem"
import { EconomySystem } from "../systems/EconomySystem"
import { ExpeditionSystem } from "../systems/ExpeditionSystem"
import { calculateExpeditionPreview } from "../systems/ExpeditionPlanning"
import { formatDuration, formatNumber } from "../i18n"
import type { BiomeKey } from "../data/biomes"
import type { CatKey } from "../data/cats"
import type { EquipmentKey } from "../data/equipment"
import { FloatingTextLayer } from "./FloatingTextLayer"
import { ExpeditionPanel } from "./ExpeditionPanel"

describe("ExpeditionPanel", () => {
  it("renders preview values that match system calculations for two loadouts", () => {
    // Given: a progressed English expedition panel with deterministic system dependencies.
    const host = document.createElement("div")
    const store = new GameStore({
      ...defaultGameState,
      language: "en",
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
    const system = new ExpeditionSystem(store, new DiscoverySystem(() => 1), new EconomySystem())

    // When: the panel first renders its default loadout.
    new ExpeditionPanel(
      host,
      store,
      system,
      new AudioSystem(),
      new FloatingTextLayer(document.createElement("div")),
    )

    // Then: the preview text matches the exact system calculation.
    expectPreviewText(host, store, {
      catKey: "naro",
      biomeKey: "shallow-coral-reef",
      equipmentKeys: ["beginner-diving-suit", "small-oxygen-tank"],
    })

    // When: the visible controls switch to a second progressed loadout.
    findButton(host, "Momo").click()
    findButton(host, "Seagrass Forest").click()
    findButton(host, "Underwater Camera").click()

    // Then: the rendered preview updates to the same system calculation.
    expectPreviewText(host, store, {
      catKey: "momo",
      biomeKey: "seagrass-forest",
      equipmentKeys: ["beginner-diving-suit", "small-oxygen-tank", "underwater-camera"],
    })
  })

  it("plays claim and discovery feedback only after successful completion", () => {
    // Given: a ready expedition panel with deterministic discovery and fake audio.
    const host = document.createElement("div")
    const activeExpedition = {
      id: "ready-expedition",
      catKey: "naro" as const,
      biomeKey: "shallow-coral-reef" as const,
      equipmentKeys: ["beginner-diving-suit", "small-oxygen-tank"] as const,
      startedAt: Date.now() - 10_000,
      durationSeconds: 1,
      completed: true,
    }
    const store = new GameStore({
      ...defaultGameState,
      language: "en",
      activeExpedition,
    })
    const system = new ExpeditionSystem(store, new DiscoverySystem(() => 0), new EconomySystem())
    const player = new FakeSoundPlayer()

    // When: the ready expedition reward is claimed.
    new ExpeditionPanel(host, store, system, new AudioSystem(player), new FloatingTextLayer(document.createElement("div")))
    findButton(host, "Complete Expedition").click()

    // Then: the fake player captures distinct claim and discovery cues.
    expect(player.calls).toEqual(["claim", "discovery"])
  })

  it("keeps successful completion silent while audio is disabled", () => {
    // Given: a ready expedition and a disabled injected audio system.
    const host = document.createElement("div")
    const store = new GameStore({
      ...defaultGameState,
      language: "en",
      activeExpedition: {
        id: "muted-expedition",
        catKey: "naro",
        biomeKey: "shallow-coral-reef",
        equipmentKeys: ["beginner-diving-suit", "small-oxygen-tank"],
        startedAt: Date.now() - 10_000,
        durationSeconds: 1,
        completed: true,
      },
    })
    const player = new FakeSoundPlayer()
    const audio = new AudioSystem(player)
    audio.setEnabled(false)

    // When: the reward claim succeeds.
    new ExpeditionPanel(
      host,
      store,
      new ExpeditionSystem(store, new DiscoverySystem(() => 1), new EconomySystem()),
      audio,
      new FloatingTextLayer(document.createElement("div")),
    )
    findButton(host, "Complete Expedition").click()

    // Then: gameplay state changes but no play attempt reaches the fake player.
    expect(store.getState().activeExpedition).toBeNull()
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

function expectPreviewText(
  host: HTMLElement,
  store: GameStore,
  input: {
    readonly catKey: CatKey
    readonly biomeKey: BiomeKey
    readonly equipmentKeys: readonly EquipmentKey[]
  },
): void {
  const state = store.getState()
  const preview = calculateExpeditionPreview({ state, ...input })
  const content = host.textContent ?? ""
  expect(content).toContain(`Depth ${preview.effectiveDepth} / Oxygen ${preview.effectiveOxygen}`)
  expect(content).toContain(`Discovery ${Math.round(preview.discoveryChance * 100)}%`)
  expect(content).toContain(`Duration ${formatDuration(state.language, preview.durationSeconds)}`)
  expect(content).toContain(`Shells ${formatNumber(state.language, preview.shellReward)}`)
  expect(content).toContain(`Research ${formatNumber(state.language, preview.researchReward)}`)
}

function findButton(parent: HTMLElement, label: string): HTMLButtonElement {
  const buttons = Array.from(parent.querySelectorAll("button"))
  const button = buttons.find((candidate) => candidate.textContent?.includes(label) === true)
  if (button === undefined) {
    throw new Error(`Missing button with label: ${label}`)
  }
  return button
}
