import { getCreature, type CreatureKey } from "../data/creatures"
import type { GameStore } from "../stores/gameStore"
import type { GameState } from "../stores/gameStore"

export class AquariumSystem {
  public constructor(private readonly store: GameStore) {}

  public getAquariumShellsPerSecond(state: GameState = this.store.getState()): number {
    const rareCreatureBonus = state.discoveredCreatureKeys.reduce(
      (total, key) => total + this.getRareCreatureBonus(key),
      0,
    )
    return state.aquariumLevel * 0.2 + state.discoveredCreatureKeys.length * 0.05 + rareCreatureBonus
  }

  public calculateUpgradeCost(aquariumLevel: number): number {
    return Math.floor(100 * Math.pow(1.25, aquariumLevel - 1))
  }

  public upgradeAquarium(): boolean {
    const state = this.store.getState()
    const cost = this.calculateUpgradeCost(state.aquariumLevel)
    if (state.shellCoins < cost) {
      return false
    }

    this.store.setState((current) => ({
      ...current,
      shellCoins: current.shellCoins - cost,
      aquariumLevel: current.aquariumLevel + 1,
    }))
    return true
  }

  private getRareCreatureBonus(key: CreatureKey): number {
    const creature = getCreature(key)
    switch (creature.rarity) {
      case "common":
        return 0
      case "uncommon":
        return 0.04
      case "rare":
        return 0.12
      default:
        return 0
    }
  }
}
