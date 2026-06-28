import { isMilestoneKey } from "../game/data/collectionMilestones"
import {
  isDecorationKey,
  normalizeOwnedDecorationPlacements,
  type DecorationKey,
  type DecorationPlacement,
} from "../game/data/decorations"
import {
  clampAffection,
  clampLocalEventProgress,
  clampProgressionLevel,
  type ProgressionLevel,
} from "../game/data/progressionEconomy"
import {
  defaultCatProgress,
  defaultEquipmentLevels,
  defaultLocalEventProgress,
  type ActiveExpedition,
  type PersistedGameState,
} from "../game/stores/gameStore"

export const closeTimestampWindowMs = 5 * 60 * 1_000

export type SaveMergeSource = "local" | "remote"

export type SaveMergeResult = {
  readonly save: PersistedGameState
  readonly source: SaveMergeSource
  readonly currencyMerged: boolean
}

export function mergePersistedSaves(input: {
  readonly local: PersistedGameState
  readonly remote: PersistedGameState
}): SaveMergeResult {
  const source = compareSaveFreshness(input.local, input.remote) >= 0 ? "local" : "remote"
  const base = source === "local" ? input.local : input.remote
  const secondary = source === "local" ? input.remote : input.local
  const currencyMerged = areCurrencyTimestampsClose(input.local, input.remote)
  const ownedDecorationKeys = mergeFilteredUnique(
    base.ownedDecorationKeys,
    secondary.ownedDecorationKeys,
    isDecorationKey,
  )

  return {
    source,
    currencyMerged,
    save: {
      ...base,
      shellCoins: currencyMerged ? Math.max(input.local.shellCoins, input.remote.shellCoins) : base.shellCoins,
      researchPoints: currencyMerged
        ? Math.max(input.local.researchPoints, input.remote.researchPoints)
        : base.researchPoints,
      discoveredCreatureKeys: mergeUnique(base.discoveredCreatureKeys, secondary.discoveredCreatureKeys),
      ownedCatKeys: mergeUnique(base.ownedCatKeys, secondary.ownedCatKeys),
      catProgress: mergeCatProgress(input.local.catProgress, input.remote.catProgress),
      ownedEquipmentKeys: mergeUnique(base.ownedEquipmentKeys, secondary.ownedEquipmentKeys),
      equipmentLevels: mergeEquipmentLevels(input.local.equipmentLevels, input.remote.equipmentLevels),
      ownedDecorationKeys,
      placedDecorations: mergeDecorationPlacements(
        base.placedDecorations,
        secondary.placedDecorations,
        ownedDecorationKeys,
      ),
      claimedMilestoneKeys: mergeFilteredUnique(
        base.claimedMilestoneKeys,
        secondary.claimedMilestoneKeys,
        isMilestoneKey,
      ),
      localEventProgress: mergeLocalEventProgress(
        input.local.localEventProgress,
        input.remote.localEventProgress,
      ),
      aquariumLevel: Math.max(input.local.aquariumLevel, input.remote.aquariumLevel),
      activeExpedition: chooseLatestExpedition(input.local.activeExpedition, input.remote.activeExpedition),
      lastSavedAt: Math.max(input.local.lastSavedAt, input.remote.lastSavedAt),
      updatedAt: Math.max(input.local.updatedAt, input.remote.updatedAt),
      lastCalculatedAt: Math.max(input.local.lastCalculatedAt, input.remote.lastCalculatedAt),
    },
  }
}

function compareSaveFreshness(local: PersistedGameState, remote: PersistedGameState): number {
  if (local.updatedAt !== remote.updatedAt) {
    return local.updatedAt - remote.updatedAt
  }
  return local.lastCalculatedAt - remote.lastCalculatedAt
}

function areCurrencyTimestampsClose(
  local: PersistedGameState,
  remote: PersistedGameState,
): boolean {
  return Math.abs(currencyTimestamp(local) - currencyTimestamp(remote)) <= closeTimestampWindowMs
}

function currencyTimestamp(save: PersistedGameState): number {
  return Math.max(save.updatedAt, save.lastCalculatedAt)
}

function mergeUnique<Value extends string>(
  base: readonly Value[],
  secondary: readonly Value[],
): readonly Value[] {
  const values = new Set(base)
  secondary.forEach((value) => values.add(value))
  return Array.from(values)
}

function mergeFilteredUnique<Value extends string>(
  base: readonly string[],
  secondary: readonly string[],
  isValue: (value: string) => value is Value,
): readonly Value[] {
  const values = new Set<Value>()
  base.forEach((value) => {
    if (isValue(value)) {
      values.add(value)
    }
  })
  secondary.forEach((value) => {
    if (isValue(value)) {
      values.add(value)
    }
  })
  return Array.from(values)
}

function mergeCatProgress(
  local: PersistedGameState["catProgress"] | undefined,
  remote: PersistedGameState["catProgress"] | undefined,
): PersistedGameState["catProgress"] {
  return {
    naro: mergeCatProgressEntry(
      local?.naro ?? defaultCatProgress.naro,
      remote?.naro ?? defaultCatProgress.naro,
    ),
    momo: mergeCatProgressEntry(
      local?.momo ?? defaultCatProgress.momo,
      remote?.momo ?? defaultCatProgress.momo,
    ),
    bibi: mergeCatProgressEntry(
      local?.bibi ?? defaultCatProgress.bibi,
      remote?.bibi ?? defaultCatProgress.bibi,
    ),
  }
}

function mergeCatProgressEntry(
  local: PersistedGameState["catProgress"]["naro"],
  remote: PersistedGameState["catProgress"]["naro"],
): PersistedGameState["catProgress"]["naro"] {
  return {
    level: maxProgressionLevel(local.level, remote.level),
    affection: Math.max(clampAffection(local.affection), clampAffection(remote.affection)),
  }
}

function mergeEquipmentLevels(
  local: PersistedGameState["equipmentLevels"] | undefined,
  remote: PersistedGameState["equipmentLevels"] | undefined,
): PersistedGameState["equipmentLevels"] {
  return {
    "beginner-diving-suit": maxProgressionLevel(
      local?.["beginner-diving-suit"] ?? defaultEquipmentLevels["beginner-diving-suit"],
      remote?.["beginner-diving-suit"] ?? defaultEquipmentLevels["beginner-diving-suit"],
    ),
    "small-oxygen-tank": maxProgressionLevel(
      local?.["small-oxygen-tank"] ?? defaultEquipmentLevels["small-oxygen-tank"],
      remote?.["small-oxygen-tank"] ?? defaultEquipmentLevels["small-oxygen-tank"],
    ),
    "underwater-camera": maxProgressionLevel(
      local?.["underwater-camera"] ?? defaultEquipmentLevels["underwater-camera"],
      remote?.["underwater-camera"] ?? defaultEquipmentLevels["underwater-camera"],
    ),
  }
}

function maxProgressionLevel(left: number, right: number): ProgressionLevel {
  return clampProgressionLevel(Math.max(clampProgressionLevel(left), clampProgressionLevel(right)))
}

function mergeLocalEventProgress(
  local: PersistedGameState["localEventProgress"] | undefined,
  remote: PersistedGameState["localEventProgress"] | undefined,
): PersistedGameState["localEventProgress"] {
  return {
    "first-coral-patrol": mergeLocalEventProgressEntry(
      local?.["first-coral-patrol"] ?? defaultLocalEventProgress["first-coral-patrol"],
      remote?.["first-coral-patrol"] ?? defaultLocalEventProgress["first-coral-patrol"],
      2,
    ),
    "curious-diver-training": mergeLocalEventProgressEntry(
      local?.["curious-diver-training"] ?? defaultLocalEventProgress["curious-diver-training"],
      remote?.["curious-diver-training"] ?? defaultLocalEventProgress["curious-diver-training"],
      1,
    ),
    "cozy-tank-corner": mergeLocalEventProgressEntry(
      local?.["cozy-tank-corner"] ?? defaultLocalEventProgress["cozy-tank-corner"],
      remote?.["cozy-tank-corner"] ?? defaultLocalEventProgress["cozy-tank-corner"],
      1,
    ),
    "first-milestone-claim": mergeLocalEventProgressEntry(
      local?.["first-milestone-claim"] ?? defaultLocalEventProgress["first-milestone-claim"],
      remote?.["first-milestone-claim"] ?? defaultLocalEventProgress["first-milestone-claim"],
      1,
    ),
  }
}

function mergeLocalEventProgressEntry(
  local: PersistedGameState["localEventProgress"]["first-coral-patrol"],
  remote: PersistedGameState["localEventProgress"]["first-coral-patrol"],
  targetProgress: number,
): PersistedGameState["localEventProgress"]["first-coral-patrol"] {
  return {
    progress: Math.min(
      targetProgress,
      Math.max(
        clampLocalEventProgress(local.progress),
        clampLocalEventProgress(remote.progress),
      ),
    ),
    claimed: local.claimed || remote.claimed,
  }
}

function mergeDecorationPlacements(
  base: readonly DecorationPlacement[],
  secondary: readonly DecorationPlacement[],
  ownedDecorationKeys: readonly DecorationKey[],
): readonly DecorationPlacement[] {
  return normalizeOwnedDecorationPlacements([...base, ...secondary], ownedDecorationKeys)
}

function chooseLatestExpedition(
  local: ActiveExpedition | null,
  remote: ActiveExpedition | null,
): ActiveExpedition | null {
  if (local === null) {
    return remote
  }
  if (remote === null) {
    return local
  }
  return local.startedAt >= remote.startedAt ? local : remote
}
