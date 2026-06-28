import {
  getDecoration,
  isDecorationKey,
  isDecorationSlotKey,
  type DecorationKey,
  type DecorationPlacement,
  type DecorationSlotKey,
} from "../data/decorations"
import { getPlacedDecorationBonus } from "../data/progressionEconomy"
import type { GameStore } from "../stores/gameStore"
import type { GameState } from "../stores/gameStore"

export class DecorationSystem {
  public constructor(private readonly store: GameStore) {}

  public getOwnedDecorationKeys(): readonly DecorationKey[] {
    return this.store.getState().ownedDecorationKeys
  }

  public getPlacedDecorations(): readonly DecorationPlacement[] {
    return this.store.getState().placedDecorations
  }

  public getPlacedDecorationShellsPerSecond(state: GameState = this.store.getState()): number {
    return getPlacedDecorationBonus(state.placedDecorations)
  }

  public purchaseDecoration(decorationKey: string): boolean {
    if (!isDecorationKey(decorationKey)) {
      return false
    }

    const state = this.store.getState()
    if (state.ownedDecorationKeys.includes(decorationKey)) {
      return false
    }

    const decoration = getDecoration(decorationKey)
    if (state.shellCoins < decoration.costShells) {
      return false
    }

    this.store.setState((current) => ({
      ...current,
      shellCoins: current.shellCoins - decoration.costShells,
      ownedDecorationKeys: [...current.ownedDecorationKeys, decorationKey],
    }))
    return true
  }

  public placeDecoration(slot: string, decorationKey: string): boolean {
    if (!isDecorationSlotKey(slot) || !isDecorationKey(decorationKey)) {
      return false
    }

    const state = this.store.getState()
    if (!this.canPlaceDecoration(state, slot, decorationKey)) {
      return false
    }

    const nextPlacements = state.placedDecorations
      .filter((placement) => placement.slot !== slot)
      .concat({ slot, decorationKey })

    this.store.setState((current) => ({
      ...current,
      placedDecorations: nextPlacements,
    }))
    return true
  }

  public removeDecoration(slot: string): boolean {
    if (!isDecorationSlotKey(slot)) {
      return false
    }

    const state = this.store.getState()
    if (!state.placedDecorations.some((placement) => placement.slot === slot)) {
      return false
    }

    this.store.setState((current) => ({
      ...current,
      placedDecorations: current.placedDecorations.filter((placement) => placement.slot !== slot),
    }))
    return true
  }

  public isSlotAllowed(slot: string, decorationKey: string): boolean {
    if (!isDecorationSlotKey(slot) || !isDecorationKey(decorationKey)) {
      return false
    }

    return getDecoration(decorationKey).allowedSlots.includes(slot)
  }

  private canPlaceDecoration(
    state: GameState,
    slot: DecorationSlotKey,
    decorationKey: DecorationKey,
  ): boolean {
    if (!state.ownedDecorationKeys.includes(decorationKey)) {
      return false
    }
    if (!getDecoration(decorationKey).allowedSlots.includes(slot)) {
      return false
    }
    return !state.placedDecorations.some((placement) => placement.decorationKey === decorationKey)
  }
}
