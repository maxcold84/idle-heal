import type { EquipmentKey } from "../data/equipment"
import {
  canUpgradeEquipment,
  clampProgressionLevel,
  getEquipmentUpgradeCost,
} from "../data/progressionEconomy"
import type { GameStore } from "../stores/gameStore"

export class EquipmentUpgradeSystem {
  public constructor(private readonly store: GameStore) {}

  public upgradeEquipment(key: EquipmentKey): boolean {
    const state = this.store.getState()
    if (!state.ownedEquipmentKeys.includes(key)) {
      return false
    }

    const currentLevel = clampProgressionLevel(state.equipmentLevels[key])
    if (!canUpgradeEquipment(currentLevel)) {
      return false
    }

    const cost = getEquipmentUpgradeCost(key, currentLevel)
    if (!Number.isFinite(cost) || state.shellCoins < cost) {
      return false
    }

    this.store.setState((currentState) => ({
      ...currentState,
      shellCoins: currentState.shellCoins - cost,
      equipmentLevels: {
        ...currentState.equipmentLevels,
        [key]: clampProgressionLevel(currentLevel + 1),
      },
    }))
    return true
  }
}
