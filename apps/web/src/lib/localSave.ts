import { z } from "zod"
import { isBiomeKey } from "../game/data/biomes"
import { isCatKey } from "../game/data/cats"
import { isCreatureKey, type CreatureKey } from "../game/data/creatures"
import { isEquipmentKey } from "../game/data/equipment"
import { DEFAULT_LANGUAGE, isLanguageCode } from "../game/i18n"
import type { ActiveExpedition, PersistedGameState } from "../game/stores/gameStore"

const saveKey = "cat-undersea-expedition-save-v1"

const expeditionSchema = z.object({
  id: z.string().min(1),
  catKey: z.string().min(1),
  biomeKey: z.string().min(1),
  equipmentKeys: z.array(z.string()),
  startedAt: z.number().finite().nonnegative(),
  durationSeconds: z.number().finite().positive(),
  completed: z.boolean(),
})

const saveSchema = z.object({
  shellCoins: z.number().finite().nonnegative(),
  researchPoints: z.number().finite().nonnegative(),
  aquariumLevel: z.number().int().positive(),
  discoveredCreatureKeys: z.array(z.string()),
  ownedCatKeys: z.array(z.string()),
  ownedEquipmentKeys: z.array(z.string()),
  activeExpedition: expeditionSchema.nullable(),
  lastSavedAt: z.number().finite().nonnegative(),
  updatedAt: z.number().finite().nonnegative().optional(),
  lastCalculatedAt: z.number().finite().nonnegative().optional(),
  reducedMotion: z.boolean().optional().default(false),
  language: z.string().optional().default(DEFAULT_LANGUAGE),
})

type ExpeditionPayload = z.infer<typeof expeditionSchema>
type SavePayload = z.infer<typeof saveSchema>

export function loadLocalSave(storage: Storage = localStorage): PersistedGameState | null {
  const raw = storage.getItem(saveKey)
  if (raw === null) {
    return null
  }

  const parsed = parseJson(raw)
  if (parsed === null) {
    storage.removeItem(saveKey)
    return null
  }

  const saved = parsePersistedGameState(parsed)
  if (saved === null) {
    storage.removeItem(saveKey)
    return null
  }

  return saved
}

export function saveLocalGame(state: PersistedGameState, storage: Storage = localStorage): void {
  storage.setItem(saveKey, JSON.stringify(state))
}

export function parsePersistedGameState(input: unknown): PersistedGameState | null {
  const result = saveSchema.safeParse(input)
  if (!result.success) {
    return null
  }
  return normalizeSave(result.data)
}

export function withSaveMetadata(
  state: PersistedGameState,
  metadata: {
    readonly updatedAt: number | null
    readonly lastCalculatedAt: number | null
  },
): PersistedGameState {
  return {
    ...state,
    updatedAt: metadata.updatedAt ?? state.updatedAt,
    lastCalculatedAt: metadata.lastCalculatedAt ?? state.lastCalculatedAt,
  }
}

function parseJson(raw: string): unknown | null {
  try {
    const parsed: unknown = JSON.parse(raw)
    return parsed
  } catch (error) {
    if (error instanceof SyntaxError) {
      return null
    }
    throw error
  }
}

function normalizeSave(payload: SavePayload): PersistedGameState {
  return {
    shellCoins: Math.floor(payload.shellCoins),
    researchPoints: Math.floor(payload.researchPoints),
    aquariumLevel: payload.aquariumLevel,
    discoveredCreatureKeys: uniqueCreatureKeys(payload.discoveredCreatureKeys),
    ownedCatKeys: payload.ownedCatKeys.filter(isCatKey),
    ownedEquipmentKeys: payload.ownedEquipmentKeys.filter(isEquipmentKey),
    activeExpedition: normalizeExpedition(payload.activeExpedition),
    lastSavedAt: payload.lastSavedAt,
    updatedAt: payload.updatedAt ?? payload.lastSavedAt,
    lastCalculatedAt: payload.lastCalculatedAt ?? payload.lastSavedAt,
    reducedMotion: payload.reducedMotion,
    language: isLanguageCode(payload.language) ? payload.language : DEFAULT_LANGUAGE,
  }
}

function normalizeExpedition(payload: ExpeditionPayload | null): ActiveExpedition | null {
  if (payload === null || !isCatKey(payload.catKey) || !isBiomeKey(payload.biomeKey)) {
    return null
  }

  return {
    id: payload.id,
    catKey: payload.catKey,
    biomeKey: payload.biomeKey,
    equipmentKeys: payload.equipmentKeys.filter(isEquipmentKey),
    startedAt: payload.startedAt,
    durationSeconds: payload.durationSeconds,
    completed: payload.completed,
  }
}

function uniqueCreatureKeys(values: readonly string[]): readonly CreatureKey[] {
  const unique = new Set(values.filter(isCreatureKey))
  return Array.from(unique)
}
