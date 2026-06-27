import { maxOfflineSeconds, secondsBetween } from "../../lib/time"
import type { AquariumSystem } from "./AquariumSystem"
import type { GameState } from "../stores/gameStore"

export class OfflineRewardSystem {
  public constructor(private readonly aquariumSystem: AquariumSystem) {}

  public calculateOfflineReward(state: GameState, now: number): {
    readonly shellCoins: number
    readonly secondsAway: number
  } {
    const offlineSeconds = Math.min(secondsBetween(state.lastSavedAt, now), maxOfflineSeconds)
    const shellsPerSecond = this.aquariumSystem.getAquariumShellsPerSecond(state)
    return {
      shellCoins: Math.floor(shellsPerSecond * offlineSeconds * 0.8),
      secondsAway: offlineSeconds,
    }
  }
}
