import PocketBase, { ClientResponseError } from "pocketbase"
import { z } from "zod"
import type { PersistedGameState } from "../game/stores/gameStore"
import { parsePersistedGameState, withSaveMetadata } from "./localSave"
import { mergePersistedSaves, type SaveMergeSource } from "./saveMerge"

type RemoteSaveRecord = {
  readonly id: string
  readonly save: PersistedGameState
}

type EmailPasswordInput = {
  readonly email: string
  readonly password: string
}

export type PocketBaseAuthResult =
  | { readonly kind: "authenticated"; readonly email: string | null }
  | { readonly kind: "logged-out" }
  | { readonly kind: "failed"; readonly reason: string }

export type PocketBaseSyncResult =
  | { readonly kind: "skipped"; readonly reason: string }
  | { readonly kind: "failed"; readonly reason: string }
  | { readonly kind: "saved"; readonly save: PersistedGameState }
  | { readonly kind: "loaded"; readonly save: PersistedGameState }
  | {
      readonly kind: "synced"
      readonly save: PersistedGameState
      readonly source: SaveMergeSource
      readonly currencyMerged: boolean
    }

const playerSaveCollection = "player_save"
const pocketBaseUrl = import.meta.env["VITE_POCKETBASE_URL"] ?? "http://127.0.0.1:8090"

const authModelSchema = z
  .object({
    id: z.string().min(1),
    email: z.string().optional(),
  })
  .passthrough()

const remoteSaveRecordSchema = z
  .object({
    id: z.string().min(1),
    save_data: z.unknown(),
    updated_at: z.string().optional().nullable(),
    last_calculated_at: z.string().optional().nullable(),
    updated: z.string().optional().nullable(),
  })
  .passthrough()

export const pocketBaseClient = new PocketBase(pocketBaseUrl)

class RemoteSaveParseError extends Error {
  public constructor() {
    super("PocketBase returned an unreadable save record.")
    this.name = "RemoteSaveParseError"
  }
}

export function isPocketBaseAuthenticated(): boolean {
  return pocketBaseClient.authStore.isValid && getPocketBaseUserId() !== null
}

export function getPocketBaseAuthEmail(): string | null {
  const result = authModelSchema.safeParse(pocketBaseClient.authStore.model)
  if (!result.success) {
    return null
  }
  return result.data.email ?? null
}

export async function loginWithEmail(input: EmailPasswordInput): Promise<PocketBaseAuthResult> {
  try {
    await pocketBaseClient.collection("users").authWithPassword(input.email, input.password)
    return { kind: "authenticated", email: getPocketBaseAuthEmail() }
  } catch (error) {
    if (error instanceof ClientResponseError || error instanceof TypeError) {
      return authFailureFromError(error)
    }
    throw error
  }
}

export async function registerWithEmail(input: EmailPasswordInput): Promise<PocketBaseAuthResult> {
  try {
    await pocketBaseClient.collection("users").create({
      email: input.email,
      password: input.password,
      passwordConfirm: input.password,
    })
    return loginWithEmail(input)
  } catch (error) {
    if (error instanceof ClientResponseError || error instanceof TypeError) {
      return authFailureFromError(error)
    }
    throw error
  }
}

export function logoutPocketBase(): PocketBaseAuthResult {
  pocketBaseClient.authStore.clear()
  return { kind: "logged-out" }
}

export async function syncGame(
  localSave: PersistedGameState | null,
): Promise<PocketBaseSyncResult> {
  if (!isPocketBaseAuthenticated()) {
    return { kind: "skipped", reason: "No PocketBase login is active." }
  }

  try {
    const remote = await fetchRemoteSave()
    if (remote === null && localSave === null) {
      return { kind: "skipped", reason: "No local or remote save exists yet." }
    }
    if (remote === null) {
      const saved = await upsertRemoteSave(stampSyncedSave(localSave))
      return { kind: "saved", save: saved }
    }
    if (localSave === null) {
      return { kind: "loaded", save: remote.save }
    }

    const merged = mergePersistedSaves({ local: localSave, remote: remote.save })
    const saved = await upsertRemoteSave(stampSyncedSave(merged.save), remote.id)
    return {
      kind: "synced",
      save: saved,
      source: merged.source,
      currencyMerged: merged.currencyMerged,
    }
  } catch (error) {
    if (isExpectedSyncError(error)) {
      return syncFailureFromError(error)
    }
    throw error
  }
}

async function fetchRemoteSave(): Promise<RemoteSaveRecord | null> {
  const userId = getPocketBaseUserId()
  if (userId === null) {
    return null
  }

  try {
    const record = await pocketBaseClient
      .collection(playerSaveCollection)
      .getFirstListItem<unknown>(pocketBaseClient.filter("user = {:user}", { user: userId }))
    return parseRemoteSaveRecord(record)
  } catch (error) {
    if (error instanceof ClientResponseError && error.status === 404) {
      return null
    }
    throw error
  }
}

async function upsertRemoteSave(
  state: PersistedGameState,
  recordId?: string,
): Promise<PersistedGameState> {
  const userId = getPocketBaseUserId()
  if (userId === null) {
    return state
  }

  const payload = {
    user: userId,
    save_data: state,
    updated_at: formatPocketBaseDate(state.updatedAt),
    last_calculated_at: formatPocketBaseDate(state.lastCalculatedAt),
  }
  const savedRecord =
    recordId === undefined
      ? await pocketBaseClient.collection(playerSaveCollection).create<unknown>(payload)
      : await pocketBaseClient.collection(playerSaveCollection).update<unknown>(recordId, payload)
  return parseRemoteSaveRecord(savedRecord).save
}

function parseRemoteSaveRecord(input: unknown): RemoteSaveRecord {
  const record = remoteSaveRecordSchema.safeParse(input)
  if (!record.success) {
    throw new RemoteSaveParseError()
  }

  const saved = parsePersistedGameState(record.data.save_data)
  if (saved === null) {
    throw new RemoteSaveParseError()
  }

  return {
    id: record.data.id,
    save: withSaveMetadata(saved, {
      updatedAt: parsePocketBaseDate(record.data.updated_at ?? record.data.updated),
      lastCalculatedAt: parsePocketBaseDate(
        record.data.last_calculated_at ?? record.data.updated_at ?? record.data.updated,
      ),
    }),
  }
}

function stampSyncedSave(state: PersistedGameState | null): PersistedGameState {
  if (state === null) {
    throw new RemoteSaveParseError()
  }
  const now = Date.now()
  return {
    ...state,
    lastSavedAt: now,
    updatedAt: now,
  }
}

function getPocketBaseUserId(): string | null {
  const result = authModelSchema.safeParse(pocketBaseClient.authStore.model)
  if (!result.success) {
    return null
  }
  return result.data.id
}

function parsePocketBaseDate(value: string | null | undefined): number | null {
  if (value === null || value === undefined) {
    return null
  }
  const timestamp = Date.parse(value)
  return Number.isFinite(timestamp) ? timestamp : null
}

function formatPocketBaseDate(timestamp: number): string {
  return new Date(timestamp).toISOString()
}

function isExpectedSyncError(error: unknown): error is RemoteSaveParseError | ClientResponseError | TypeError {
  return (
    error instanceof RemoteSaveParseError ||
    error instanceof ClientResponseError ||
    error instanceof TypeError
  )
}

function authFailureFromError(error: unknown): PocketBaseAuthResult {
  if (error instanceof ClientResponseError) {
    return { kind: "failed", reason: error.message }
  }
  if (error instanceof TypeError) {
    return { kind: "failed", reason: "PocketBase is unreachable." }
  }
  throw error
}

function syncFailureFromError(error: unknown): PocketBaseSyncResult {
  if (error instanceof RemoteSaveParseError) {
    return { kind: "failed", reason: error.message }
  }
  if (error instanceof ClientResponseError) {
    return { kind: "failed", reason: error.message }
  }
  if (error instanceof TypeError) {
    return { kind: "failed", reason: "PocketBase is unreachable; local play continues." }
  }
  throw error
}
