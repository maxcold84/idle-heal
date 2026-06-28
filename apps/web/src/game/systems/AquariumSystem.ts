import { getCreature } from "../data/creatures"
import type { CreatureKey } from "../data/creatures"
import { getPlacedDecorationBonus } from "../data/progressionEconomy"
import type { DecorationPlacement } from "../data/decorations"
import type { GameStore } from "../stores/gameStore"
import type { GameState } from "../stores/gameStore"
import { DecorationSystem } from "./DecorationSystem"
import { recordLocalEventAction } from "./LocalEventSystem"

export class AquariumSystem {
  private readonly decorations: DecorationSystem

  public constructor(private readonly store: GameStore) {
    this.decorations = new DecorationSystem(store)
  }

  public getAquariumShellsPerSecond(state: GameState = this.store.getState()): number {
    const rareCreatureBonus = state.discoveredCreatureKeys.reduce(
      (total, key) => total + this.getRareCreatureBonus(key),
      0,
    )
    return (
      state.aquariumLevel * 0.2 +
      state.discoveredCreatureKeys.length * 0.05 +
      getPlacedDecorationBonus(state.placedDecorations) +
      rareCreatureBonus
    )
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

  public getOwnedDecorationKeys(): readonly string[] {
    return this.decorations.getOwnedDecorationKeys()
  }

  public getPlacedDecorations(): readonly DecorationPlacement[] {
    return this.decorations.getPlacedDecorations()
  }

  public isSlotAllowed(slot: string, decorationKey: string): boolean {
    return this.decorations.isSlotAllowed(slot, decorationKey)
  }

  public placeDecoration(slot: string, decorationKey: string): boolean {
    const placed = this.decorations.placeDecoration(slot, decorationKey)
    if (!placed) {
      return false
    }

    this.store.setState((current) => ({
      ...current,
      localEventProgress: recordLocalEventAction(current.localEventProgress, "placeDecoration"),
    }))
    return true
  }

  public removeDecoration(slot: string): boolean {
    return this.decorations.removeDecoration(slot)
  }

  public purchaseDecoration(decorationKey: string): boolean {
    return this.decorations.purchaseDecoration(decorationKey)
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
