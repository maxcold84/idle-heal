import { describe, expect, it } from "vitest"
import type { PersistedGameState } from "../game/stores/gameStore"
import { defaultGameState, persistedFromState } from "../game/stores/gameStore"
import { loadLocalSave, parsePersistedGameState, saveLocalGame } from "./localSave"

const saveKey = "cat-undersea-expedition-save-v1"

class MemoryStorage implements Storage {
  private readonly items = new Map<string, string>()

  public get length(): number {
    return this.items.size
  }

  public clear(): void {
    this.items.clear()
  }

  public getItem(key: string): string | null {
    return this.items.get(key) ?? null
  }

  public key(index: number): string | null {
    return Array.from(this.items.keys())[index] ?? null
  }

  public removeItem(key: string): void {
    this.items.delete(key)
  }

  public setItem(key: string, value: string): void {
    this.items.set(key, value)
  }
}

describe("localSave", () => {
  it("round-trips the current persisted game state", () => {
    // Given: a valid current persisted save.
    const storage = new MemoryStorage()
    const state = persistedFromState({
      ...defaultGameState,
      shellCoins: 123,
      researchPoints: 7,
      discoveredCreatureKeys: ["tiny-stripe-fish"],
    })

    // When: it is saved and loaded through the local save boundary.
    saveLocalGame(state, storage)
    const loaded = loadLocalSave(storage)

    // Then: the persisted state survives without app-only view fields.
    expect(loaded).toEqual(state)
  })

  it("normalizes duplicate and unknown keys without rejecting the save", () => {
    // Given: a save payload containing unknown IDs and duplicates.
    const payload = {
      ...persistedFromState(defaultGameState),
      discoveredCreatureKeys: ["tiny-stripe-fish", "missing-creature", "tiny-stripe-fish"],
      ownedCatKeys: ["naro", "missing-cat"],
      ownedEquipmentKeys: ["underwater-camera", "missing-equipment"],
      activeExpedition: {
        id: "expedition-1",
        catKey: "naro",
        biomeKey: "shallow-coral-reef",
        equipmentKeys: ["underwater-camera", "missing-equipment"],
        startedAt: 10,
        durationSeconds: 12,
        completed: false,
      },
      language: "missing-language",
    }

    // When: the raw payload crosses the parser boundary.
    const parsed = parsePersistedGameState(payload)
    if (parsed === null) {
      throw new Error("Expected current save payload to parse")
    }

    // Then: invalid IDs are filtered and duplicate discoveries are deduplicated.
    expect(parsed.discoveredCreatureKeys).toEqual(["tiny-stripe-fish"])
    expect(parsed.ownedCatKeys).toEqual(["naro"])
    expect(parsed.ownedEquipmentKeys).toEqual(["underwater-camera"])
    expect(parsed.activeExpedition?.equipmentKeys).toEqual(["underwater-camera"])
    expect(parsed.language).toBe(defaultGameState.language)
  })

  it("removes corrupt JSON from storage without throwing", () => {
    // Given: malformed JSON stored under the current local save key.
    const storage = new MemoryStorage()
    storage.setItem(saveKey, "{broken-json")

    // When: the save boundary loads it.
    const loaded = loadLocalSave(storage)

    // Then: the corrupt save is rejected and removed.
    expect(loaded).toBeNull()
    expect(storage.getItem(saveKey)).toBeNull()
  })

  it("removes schema-invalid saves from storage without throwing", () => {
    // Given: syntactically valid JSON that violates the current save schema.
    const storage = new MemoryStorage()
    storage.setItem(saveKey, JSON.stringify({ shellCoins: -1 }))

    // When: the save boundary loads it.
    const loaded = loadLocalSave(storage)

    // Then: the invalid save is rejected and removed.
    expect(loaded).toBeNull()
    expect(storage.getItem(saveKey)).toBeNull()
  })

  it("preserves save metadata defaults when optional timestamps are absent", () => {
    // Given: a payload with optional metadata omitted.
    const state: PersistedGameState = persistedFromState({
      ...defaultGameState,
      lastSavedAt: 50,
      updatedAt: 75,
      lastCalculatedAt: 90,
    })
    const { updatedAt, lastCalculatedAt, ...payload } = state

    // When: the payload is parsed.
    const parsed = parsePersistedGameState(payload)
    if (parsed === null) {
      throw new Error("Expected payload without optional metadata to parse")
    }

    // Then: current parser defaults both metadata timestamps to lastSavedAt.
    expect(parsed.updatedAt).toBe(50)
    expect(parsed.lastCalculatedAt).toBe(50)
  })

  it("migrates a true pre-Todo-2 legacy save missing every progression field to defaults", () => {
    // Given: a literal old-shape save containing only pre-Todo-2 persisted fields.
    const legacySave = {
      shellCoins: 80,
      researchPoints: 0,
      aquariumLevel: 1,
      discoveredCreatureKeys: [],
      ownedCatKeys: ["naro"],
      ownedEquipmentKeys: ["beginner-diving-suit", "small-oxygen-tank", "underwater-camera"],
      activeExpedition: null,
      lastSavedAt: 1_000,
      updatedAt: 1_100,
      lastCalculatedAt: 1_200,
      reducedMotion: false,
      language: "ko",
    }
    const storage = new MemoryStorage()
    storage.setItem(saveKey, JSON.stringify(legacySave))
    expect(
      ["catProgress", "equipmentLevels", "ownedDecorationKeys", "placedDecorations", "claimedMilestoneKeys", "localEventProgress"].some((field) => field in legacySave),
    ).toBe(false)

    // When: the save crosses both parser boundaries.
    const parsed = parsePersistedGameState(legacySave)
    const loaded = loadLocalSave(storage)
    if (parsed === null) {
      throw new Error("Expected legacy save payload to parse")
    }
    if (loaded === null) {
      throw new Error("Expected legacy save payload to load")
    }

    // Then: every Todo 2 progression field is filled with deterministic defaults.
    for (const save of [parsed, loaded]) {
      expect(save.catProgress).toEqual({
        naro: { level: 1, affection: 0 },
        momo: { level: 1, affection: 0 },
        bibi: { level: 1, affection: 0 },
      })
      expect(save.equipmentLevels).toEqual({
        "beginner-diving-suit": 1,
        "small-oxygen-tank": 1,
        "underwater-camera": 1,
      })
      expect(save.ownedDecorationKeys).toEqual([])
      expect(save.placedDecorations).toEqual([])
      expect(save.claimedMilestoneKeys).toEqual([])
      expect(save.localEventProgress).toEqual({
        "first-coral-patrol": { progress: 0, claimed: false },
        "curious-diver-training": { progress: 0, claimed: false },
        "cozy-tank-corner": { progress: 0, claimed: false },
        "first-milestone-claim": { progress: 0, claimed: false },
      })
    }
  })

  it("drops unowned and disallowed-slot placed decorations at the save parse boundary", () => {
    // Given: progression payloads containing known and unknown keys.
    const payload = {
      ...persistedFromState(defaultGameState),
      catProgress: {
        naro: { level: 3, affection: 20 },
        "missing-cat": { level: 9, affection: 99 },
      },
      equipmentLevels: {
        "small-oxygen-tank": 4,
        "missing-equipment": 8,
      },
      ownedDecorationKeys: ["kelp-lantern", "pearl-bubble", "missing-decoration"],
      placedDecorations: [
        { slot: "backLeft", decorationKey: "shell-arch" },
        { slot: "backLeft", decorationKey: "kelp-lantern" },
        { slot: "missing-slot", decorationKey: "kelp-lantern" },
        { slot: "backRight", decorationKey: "pearl-bubble" },
      ],
      claimedMilestoneKeys: ["discover-3-creatures", "missing-milestone"],
      localEventProgress: {
        "first-coral-patrol": { progress: 2, claimed: false },
        "missing-event": { progress: 9, claimed: true },
      },
    }

    // When: the raw payload crosses the parser boundary.
    const parsed = parsePersistedGameState(payload)
    if (parsed === null) {
      throw new Error("Expected save payload with unknown progression keys to parse")
    }

    // Then: unknown progression keys are filtered while known values survive.
    expect(parsed.catProgress).toEqual({
      naro: { level: 3, affection: 20 },
      momo: { level: 1, affection: 0 },
      bibi: { level: 1, affection: 0 },
    })
    expect(parsed.equipmentLevels).toEqual({
      "beginner-diving-suit": 1,
      "small-oxygen-tank": 4,
      "underwater-camera": 1,
    })
    expect(parsed.ownedDecorationKeys).toEqual(["kelp-lantern", "pearl-bubble"])
    expect(parsed.placedDecorations).toEqual([
      { slot: "backLeft", decorationKey: "kelp-lantern" },
    ])
    expect(parsed.claimedMilestoneKeys).toEqual(["discover-3-creatures"])
    expect(parsed.localEventProgress).toEqual({
      "first-coral-patrol": { progress: 2, claimed: false },
      "curious-diver-training": { progress: 0, claimed: false },
      "cozy-tank-corner": { progress: 0, claimed: false },
      "first-milestone-claim": { progress: 0, claimed: false },
    })
  })

  it("clamps level affection and negative local event progress", () => {
    // Given: progression values outside their persisted ranges.
    const payload = {
      ...persistedFromState(defaultGameState),
      catProgress: {
        naro: { level: 0, affection: -5 },
        momo: { level: 12, affection: 140 },
      },
      equipmentLevels: {
        "beginner-diving-suit": 0,
        "small-oxygen-tank": 99,
      },
      localEventProgress: {
        "first-coral-patrol": { progress: -4, claimed: true },
      },
    }

    // When: the raw payload crosses the parser boundary.
    const parsed = parsePersistedGameState(payload)
    if (parsed === null) {
      throw new Error("Expected out-of-range progression save payload to parse")
    }

    // Then: ranges are clamped to safe persisted values.
    expect(parsed.catProgress.naro).toEqual({ level: 1, affection: 0 })
    expect(parsed.catProgress.momo).toEqual({ level: 10, affection: 100 })
    expect(parsed.equipmentLevels["beginner-diving-suit"]).toBe(1)
    expect(parsed.equipmentLevels["small-oxygen-tank"]).toBe(10)
    expect(parsed.localEventProgress["first-coral-patrol"]).toEqual({
      progress: 0,
      claimed: true,
    })
  })

  it("deduplicates duplicate decorations duplicate placement and duplicate claimed keys", () => {
    // Given: duplicate decoration ownership, duplicate slot placement, and duplicate claims.
    const payload = {
      ...persistedFromState(defaultGameState),
      ownedDecorationKeys: ["kelp-lantern", "kelp-lantern", "shell-arch"],
      placedDecorations: [
        { slot: "backLeft", decorationKey: "kelp-lantern" },
        { slot: "backLeft", decorationKey: "shell-arch" },
        { slot: "frontRight", decorationKey: "kelp-lantern" },
        { slot: "frontRight", decorationKey: "pearl-bubble" },
      ],
      claimedMilestoneKeys: [
        "discover-3-creatures",
        "discover-3-creatures",
        "discover-6-creatures",
      ],
    }

    // When: the raw payload crosses the parser boundary.
    const parsed = parsePersistedGameState(payload)
    if (parsed === null) {
      throw new Error("Expected duplicate progression save payload to parse")
    }

    // Then: list fields are deduped and each slot/decoration appears at most once.
    expect(parsed.ownedDecorationKeys).toEqual(["kelp-lantern", "shell-arch"])
    expect(parsed.placedDecorations).toEqual([
      { slot: "backLeft", decorationKey: "kelp-lantern" },
    ])
    expect(parsed.claimedMilestoneKeys).toEqual(["discover-3-creatures", "discover-6-creatures"])
  })
})
