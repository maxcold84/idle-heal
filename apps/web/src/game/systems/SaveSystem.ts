import { loadLocalSave, saveLocalGame } from "../../lib/localSave"
import {
  isPocketBaseAuthenticated,
  syncGame,
  type PocketBaseSyncResult,
} from "../../lib/pocketbase"
import { nowMs, secondsBetween } from "../../lib/time"
import type { AquariumSystem } from "./AquariumSystem"
import type { OfflineRewardSystem } from "./OfflineRewardSystem"
import {
  hydrateGameState,
  persistedFromState,
  type GameState,
  type GameStore,
  type PersistedGameState,
} from "../stores/gameStore"

export class SaveSystem {
  private cloudBootstrapComplete = false
  private cloudSyncInFlight = false
  private pendingCloudSave: PersistedGameState | null = null
  private lastSyncResult: PocketBaseSyncResult = {
    kind: "skipped",
    reason: "PocketBase sync has not run yet.",
  }

  public constructor(
    private readonly store: GameStore,
    private readonly aquariumSystem: AquariumSystem,
    private readonly offlineRewardSystem: OfflineRewardSystem,
  ) {}

  public loadGame(): void {
    const now = nowMs()
    const saved = loadLocalSave()
    const hydrated = hydrateGameState(saved)
    const resumed = this.markCompletedExpedition(hydrated, now)
    const reward = this.offlineRewardSystem.calculateOfflineReward(resumed, now)
    this.store.replaceState({
      ...resumed,
      shellCoins: resumed.shellCoins + reward.shellCoins,
      offlineReward: reward.shellCoins > 0 ? reward : null,
      lastSavedAt: now,
      lastCalculatedAt: now,
    })
    const snapshot = persistedFromState(this.store.getState())
    saveLocalGame(snapshot)
    this.startCloudBootstrap(saved)
  }

  public saveGame(
    options: { readonly queueCloud: boolean } = { queueCloud: true },
  ): PersistedGameState {
    const timestamp = nowMs()
    this.store.setState((state) => ({
      ...state,
      lastSavedAt: timestamp,
      updatedAt: timestamp,
    }))
    const snapshot = persistedFromState(this.store.getState())
    saveLocalGame(snapshot)
    if (options.queueCloud) {
      this.queueCloudSync(snapshot)
    }
    return snapshot
  }

  public async syncNow(): Promise<PocketBaseSyncResult> {
    const snapshot = this.saveGame({ queueCloud: false })
    const result = await syncGame(snapshot)
    this.lastSyncResult = result
    this.applySyncedSave(result, snapshot)
    return result
  }

  public getLastSyncResult(): PocketBaseSyncResult {
    return this.lastSyncResult
  }

  private markCompletedExpedition(state: GameState, now: number): GameState {
    const expedition = state.activeExpedition
    if (expedition === null || expedition.completed) {
      return state
    }
    const elapsedSeconds = secondsBetween(expedition.startedAt, now)
    if (elapsedSeconds < expedition.durationSeconds) {
      return state
    }
    return {
      ...state,
      activeExpedition: {
        ...expedition,
        completed: true,
      },
    }
  }

  public getAquariumPreviewShellsPerSecond(): number {
    return this.aquariumSystem.getAquariumShellsPerSecond()
  }

  private startCloudBootstrap(localSave: PersistedGameState | null): void {
    if (!isPocketBaseAuthenticated()) {
      this.cloudBootstrapComplete = true
      return
    }
    void this.bootstrapCloudSync(localSave)
  }

  private async bootstrapCloudSync(localSave: PersistedGameState | null): Promise<void> {
    const result = await syncGame(localSave)
    this.lastSyncResult = result
    this.applySyncedSave(result, localSave)
    this.cloudBootstrapComplete = true
    if (result.kind === "skipped" && isPocketBaseAuthenticated()) {
      this.queueCloudSync(persistedFromState(this.store.getState()))
    }
  }

  private queueCloudSync(snapshot: PersistedGameState): void {
    if (!this.cloudBootstrapComplete || !isPocketBaseAuthenticated()) {
      return
    }
    this.pendingCloudSave = snapshot
    if (this.cloudSyncInFlight) {
      return
    }
    void this.flushCloudSync()
  }

  private async flushCloudSync(): Promise<void> {
    this.cloudSyncInFlight = true
    while (this.pendingCloudSave !== null) {
      const snapshot = this.pendingCloudSave
      this.pendingCloudSave = null
      const result = await syncGame(snapshot)
      this.lastSyncResult = result
      this.applySyncedSave(result, snapshot)
    }
    this.cloudSyncInFlight = false
    if (this.pendingCloudSave !== null) {
      void this.flushCloudSync()
    }
  }

  private applySyncedSave(
    result: PocketBaseSyncResult,
    source: PersistedGameState | null,
  ): void {
    const save = getResultSave(result)
    if (save === null || !this.canApplySyncedSave(source)) {
      return
    }
    const current = this.store.getState()
    this.store.replaceState({
      ...hydrateGameState(save),
      selectedMenu: current.selectedMenu,
      offlineReward: current.offlineReward,
      discoveryModalCreatureKey: current.discoveryModalCreatureKey,
    })
    saveLocalGame(save)
  }

  private canApplySyncedSave(source: PersistedGameState | null): boolean {
    if (source === null) {
      return true
    }
    const current = persistedFromState(this.store.getState())
    return current.updatedAt === source.updatedAt && current.lastCalculatedAt === source.lastCalculatedAt
  }
}

function getResultSave(result: PocketBaseSyncResult): PersistedGameState | null {
  switch (result.kind) {
    case "saved":
    case "loaded":
    case "synced":
      return result.save
    case "skipped":
    case "failed":
      return null
  }
}
