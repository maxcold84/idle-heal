import { z } from "zod"
import { isBiomeKey } from "../game/data/biomes"
import { isCatKey } from "../game/data/cats"
import { isMilestoneKey, type MilestoneKey } from "../game/data/collectionMilestones"
import { isCreatureKey, type CreatureKey } from "../game/data/creatures"
import {
  isDecorationKey,
  normalizeOwnedDecorationPlacements,
  type DecorationKey,
} from "../game/data/decorations"
import { isEquipmentKey } from "../game/data/equipment"
import {
  clampAffection,
  clampLocalEventProgress,
  clampProgressionLevel,
} from "../game/data/progressionEconomy"
import { DEFAULT_LANGUAGE, isLanguageCode } from "../game/i18n"
import {
  defaultCatProgress,
  defaultEquipmentLevels,
  defaultLocalEventProgress,
  type ActiveExpedition,
  type CatProgress,
  type LocalEventProgress,
  type PersistedGameState,
} from "../game/stores/gameStore"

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

const catProgressSchema = z.object({
  level: z.number().finite(),
  affection: z.number().finite(),
})

const equipmentLevelSchema = z.number().finite()

const placedDecorationSchema = z.object({
  slot: z.string(),
  decorationKey: z.string(),
})

const localEventProgressSchema = z.object({
  progress: z.number().finite(),
  claimed: z.boolean(),
})

const saveSchema = z.object({
  shellCoins: z.number().finite().nonnegative(),
  researchPoints: z.number().finite().nonnegative(),
  aquariumLevel: z.number().int().positive(),
  discoveredCreatureKeys: z.array(z.string()),
  ownedCatKeys: z.array(z.string()),
  catProgress: z.record(z.string(), catProgressSchema).optional().default({}),
  ownedEquipmentKeys: z.array(z.string()),
  equipmentLevels: z.record(z.string(), equipmentLevelSchema).optional().default({}),
  ownedDecorationKeys: z.array(z.string()).optional().default([]),
  placedDecorations: z.array(placedDecorationSchema).optional().default([]),
  claimedMilestoneKeys: z.array(z.string()).optional().default([]),
  localEventProgress: z.record(z.string(), localEventProgressSchema).optional().default({}),
  activeExpedition: expeditionSchema.nullable(),
  lastSavedAt: z.number().finite().nonnegative(),
  updatedAt: z.number().finite().nonnegative().optional(),
  lastCalculatedAt: z.number().finite().nonnegative().optional(),
  reducedMotion: z.boolean().optional().default(false),
  language: z.string().optional().default(DEFAULT_LANGUAGE),
})

type ExpeditionPayload = z.infer<typeof expeditionSchema>
type SavePayload = z.infer<typeof saveSchema>
type CatProgressPayload = z.infer<typeof catProgressSchema>
type LocalEventProgressPayload = z.infer<typeof localEventProgressSchema>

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
  const ownedDecorationKeys = uniqueDecorationKeys(payload.ownedDecorationKeys)
  return {
    shellCoins: Math.floor(payload.shellCoins),
    researchPoints: Math.floor(payload.researchPoints),
    aquariumLevel: payload.aquariumLevel,
    discoveredCreatureKeys: uniqueCreatureKeys(payload.discoveredCreatureKeys),
    ownedCatKeys: payload.ownedCatKeys.filter(isCatKey),
    catProgress: normalizeCatProgress(payload.catProgress),
    ownedEquipmentKeys: payload.ownedEquipmentKeys.filter(isEquipmentKey),
    equipmentLevels: normalizeEquipmentLevels(payload.equipmentLevels),
    ownedDecorationKeys,
    placedDecorations: normalizeOwnedDecorationPlacements(
      payload.placedDecorations,
      ownedDecorationKeys,
    ),
    claimedMilestoneKeys: uniqueMilestoneKeys(payload.claimedMilestoneKeys),
    localEventProgress: normalizeLocalEventProgress(payload.localEventProgress),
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

function uniqueDecorationKeys(values: readonly string[]): readonly DecorationKey[] {
  const unique = new Set(values.filter(isDecorationKey))
  return Array.from(unique)
}

function uniqueMilestoneKeys(values: readonly string[]): readonly MilestoneKey[] {
  const unique = new Set(values.filter(isMilestoneKey))
  return Array.from(unique)
}

function normalizeCatProgress(payload: Record<string, CatProgressPayload>): PersistedGameState["catProgress"] {
  return {
    naro: normalizeCatProgressEntry(payload["naro"], defaultCatProgress.naro),
    momo: normalizeCatProgressEntry(payload["momo"], defaultCatProgress.momo),
    bibi: normalizeCatProgressEntry(payload["bibi"], defaultCatProgress.bibi),
  }
}

function normalizeCatProgressEntry(
  payload: CatProgressPayload | undefined,
  fallback: CatProgress,
): CatProgress {
  if (payload === undefined) {
    return fallback
  }
  return {
    level: clampProgressionLevel(payload.level),
    affection: clampAffection(payload.affection),
  }
}

function normalizeEquipmentLevels(
  payload: Record<string, number>,
): PersistedGameState["equipmentLevels"] {
  return {
    "beginner-diving-suit": clampProgressionLevel(
      payload["beginner-diving-suit"] ?? defaultEquipmentLevels["beginner-diving-suit"],
    ),
    "small-oxygen-tank": clampProgressionLevel(
      payload["small-oxygen-tank"] ?? defaultEquipmentLevels["small-oxygen-tank"],
    ),
    "underwater-camera": clampProgressionLevel(
      payload["underwater-camera"] ?? defaultEquipmentLevels["underwater-camera"],
    ),
  }
}

function normalizeLocalEventProgress(
  payload: Record<string, LocalEventProgressPayload>,
): PersistedGameState["localEventProgress"] {
  return {
    "first-coral-patrol": normalizeLocalEventProgressEntry(
      payload["first-coral-patrol"],
      defaultLocalEventProgress["first-coral-patrol"],
      2,
    ),
    "curious-diver-training": normalizeLocalEventProgressEntry(
      payload["curious-diver-training"],
      defaultLocalEventProgress["curious-diver-training"],
      1,
    ),
    "cozy-tank-corner": normalizeLocalEventProgressEntry(
      payload["cozy-tank-corner"],
      defaultLocalEventProgress["cozy-tank-corner"],
      1,
    ),
    "first-milestone-claim": normalizeLocalEventProgressEntry(
      payload["first-milestone-claim"],
      defaultLocalEventProgress["first-milestone-claim"],
      1,
    ),
  }
}

function normalizeLocalEventProgressEntry(
  payload: LocalEventProgressPayload | undefined,
  fallback: LocalEventProgress,
  targetProgress: number,
): LocalEventProgress {
  if (payload === undefined) {
    return fallback
  }
  return {
    progress: Math.min(targetProgress, clampLocalEventProgress(payload.progress)),
    claimed: payload.claimed,
  }
}
