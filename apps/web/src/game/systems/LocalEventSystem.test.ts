import { describe, expect, it } from "vitest"
import { parsePersistedGameState } from "../../lib/localSave"
import { localEvents } from "../data/localEvents"
import { defaultGameState, defaultLocalEventProgress, GameStore, persistedFromState } from "../stores/gameStore"
import { LocalEventSystem, recordLocalEventAction } from "./LocalEventSystem"

describe("LocalEventSystem", () => {
  it("progresses only events matching the local action kind", () => {
    // Given: default event progress.
    const current = { ...defaultLocalEventProgress }

    // When: a cat-training action is recorded.
    const next = recordLocalEventAction(current, "trainCat")

    // Then: only the training event progresses.
    expect(next["first-coral-patrol"].progress).toBe(0)
    expect(next["curious-diver-training"].progress).toBe(1)
    expect(next["cozy-tank-corner"].progress).toBe(0)
    expect(next["first-milestone-claim"].progress).toBe(0)
  })

  it("keeps progress monotonic clamped to target and frozen after claim", () => {
    // Given: a nearly complete coral event and a claimed decoration event.
    const current = {
      ...defaultLocalEventProgress,
      "first-coral-patrol": { progress: 1, claimed: false },
      "cozy-tank-corner": { progress: 1, claimed: true },
    }

    // When: matching local actions are recorded more times than needed.
    const coralComplete = recordLocalEventAction(
      recordLocalEventAction(current, "completeCoralExpedition"),
      "completeCoralExpedition",
    )
    const decorationAfterClaim = recordLocalEventAction(coralComplete, "placeDecoration")

    // Then: progress never exceeds each event target and claimed progress is not repeated.
    expect(decorationAfterClaim["first-coral-patrol"].progress).toBe(2)
    expect(decorationAfterClaim["cozy-tank-corner"]).toEqual({ progress: 1, claimed: true })
  })

  it("blocks incomplete claims and pays completed events exactly once", () => {
    // Given: one incomplete event and one ready event.
    const store = new GameStore({
      ...defaultGameState,
      shellCoins: 5,
      researchPoints: 1,
      localEventProgress: {
        ...defaultLocalEventProgress,
        "first-coral-patrol": { progress: 2, claimed: false },
      },
    })
    const system = new LocalEventSystem(store)

    // When: the incomplete and ready events are claimed, with a duplicate ready claim.
    const incomplete = system.claim("curious-diver-training")
    const firstClaim = system.claim("first-coral-patrol")
    const duplicateClaim = system.claim("first-coral-patrol")

    // Then: only the ready event pays, and it pays once.
    expect(incomplete).toBe(false)
    expect(firstClaim).toBe(true)
    expect(duplicateClaim).toBe(false)
    expect(store.getState().shellCoins).toBe(35)
    expect(store.getState().researchPoints).toBe(3)
    expect(store.getState().localEventProgress["first-coral-patrol"].claimed).toBe(true)
  })

  it("persists progress and claimed state through the save parser boundary", () => {
    // Given: a saved game with completed and claimed local event state.
    const saved = persistedFromState({
      ...defaultGameState,
      localEventProgress: {
        ...defaultLocalEventProgress,
        "first-coral-patrol": { progress: 2, claimed: true },
        "first-milestone-claim": { progress: 1, claimed: false },
      },
    })

    // When: the saved payload crosses the local-save parser boundary.
    const parsed = parsePersistedGameState(saved)
    if (parsed === null) {
      throw new Error("Expected local event progress save to parse")
    }

    // Then: valid progress and claim flags survive.
    expect(parsed.localEventProgress["first-coral-patrol"]).toEqual({ progress: 2, claimed: true })
    expect(parsed.localEventProgress["first-milestone-claim"]).toEqual({ progress: 1, claimed: false })
  })

  it("defines static non-expiring local events without date or network fields", () => {
    // Given: the static local event definitions.
    const forbiddenFields = ["startsAt", "endsAt", "expiresAt", "date", "url", "endpoint"]

    // When: definitions are inspected.
    const keys = localEvents.map((event) => event.key)
    const fields = localEvents.flatMap((event) => Object.keys(event))

    // Then: events are stable one-shot local goals with no remote or real-time contract.
    expect(keys).toEqual([
      "first-coral-patrol",
      "curious-diver-training",
      "cozy-tank-corner",
      "first-milestone-claim",
    ])
    expect(fields.some((field) => forbiddenFields.includes(field))).toBe(false)
  })

  it("records coral expedition completion without training or unrelated progress", () => {
    // Given: default event progress.
    const current = { ...defaultLocalEventProgress }

    // When: the authoritative expedition action is recorded.
    const next = recordLocalEventAction(current, "completeCoralExpedition")

    // Then: only the matching coral event progresses.
    expect(next["first-coral-patrol"].progress).toBe(1)
    expect(next["curious-diver-training"].progress).toBe(0)
    expect(next["cozy-tank-corner"].progress).toBe(0)
    expect(next["first-milestone-claim"].progress).toBe(0)
  })
})
