import type { ActiveExpedition, PersistedGameState } from "../game/stores/gameStore"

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
      ownedEquipmentKeys: mergeUnique(base.ownedEquipmentKeys, secondary.ownedEquipmentKeys),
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
