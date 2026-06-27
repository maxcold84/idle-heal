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
})
