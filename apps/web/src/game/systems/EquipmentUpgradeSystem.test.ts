import { describe, expect, it } from "vitest"
import {
  getEffectiveEquipmentDepthBonus,
  getEffectiveEquipmentDiscoveryBonus,
  getEffectiveEquipmentOxygenBonus,
  getEquipmentUpgradeCost,
} from "../data/progressionEconomy"
import { defaultGameState, GameStore } from "../stores/gameStore"
import { EquipmentUpgradeSystem } from "./EquipmentUpgradeSystem"

describe("EquipmentUpgradeSystem", () => {
  it("successful upgrade spends shell coins, increases level, and improves depth stats", () => {
    // Given: an owned beginner diving suit with exactly enough shells for level 2.
    const store = new GameStore({ ...defaultGameState, shellCoins: 30 })
    const system = new EquipmentUpgradeSystem(store)

    // When: the suit is upgraded.
    const upgraded = system.upgradeEquipment("beginner-diving-suit")

    // Then: shells are spent, the level increases, and depth uses the upgraded stat.
    expect(upgraded).toBe(true)
    expect(store.getState().shellCoins).toBe(0)
    expect(store.getState().equipmentLevels["beginner-diving-suit"]).toBe(2)
    expect(
      getEffectiveEquipmentDepthBonus(
        "beginner-diving-suit",
        store.getState().equipmentLevels["beginner-diving-suit"],
      ),
    ).toBe(14)
  })

  it("non-owned block leaves shell coins and equipment levels unchanged", () => {
    // Given: a camera level exists in save data but the camera is not owned.
    const store = new GameStore({
      ...defaultGameState,
      shellCoins: 999,
      ownedEquipmentKeys: ["beginner-diving-suit", "small-oxygen-tank"],
    })
    const system = new EquipmentUpgradeSystem(store)

    // When: the non-owned camera upgrade is attempted.
    const upgraded = system.upgradeEquipment("underwater-camera")

    // Then: no currency or level is mutated.
    expect(upgraded).toBe(false)
    expect(store.getState().shellCoins).toBe(999)
    expect(store.getState().equipmentLevels["underwater-camera"]).toBe(1)
  })

  it("insufficient shells block leaves shell coins and equipment levels unchanged", () => {
    // Given: one shell less than the level 2 suit upgrade cost.
    const store = new GameStore({ ...defaultGameState, shellCoins: 29 })
    const system = new EquipmentUpgradeSystem(store)

    // When: the suit upgrade is attempted.
    const upgraded = system.upgradeEquipment("beginner-diving-suit")

    // Then: no currency or level is mutated.
    expect(upgraded).toBe(false)
    expect(store.getState().shellCoins).toBe(29)
    expect(store.getState().equipmentLevels["beginner-diving-suit"]).toBe(1)
  })

  it("level cap block leaves shell coins and equipment levels unchanged", () => {
    // Given: an owned camera already at the equipment level cap.
    const store = new GameStore({
      ...defaultGameState,
      shellCoins: 999,
      equipmentLevels: { ...defaultGameState.equipmentLevels, "underwater-camera": 10 },
    })
    const system = new EquipmentUpgradeSystem(store)

    // When: the capped camera upgrade is attempted.
    const upgraded = system.upgradeEquipment("underwater-camera")

    // Then: no currency or level is mutated.
    expect(upgraded).toBe(false)
    expect(store.getState().shellCoins).toBe(999)
    expect(store.getState().equipmentLevels["underwater-camera"]).toBe(10)
  })

  it("uses level costs and upgraded oxygen and camera discovery bonuses", () => {
    // Given: current upgrade levels for each equipment type.
    const suitLevel = 3
    const oxygenLevel = 4
    const cameraLevel = 5

    // When: costs and effective bonuses are calculated.
    const suitCost = getEquipmentUpgradeCost("beginner-diving-suit", suitLevel)
    const oxygenBonus = getEffectiveEquipmentOxygenBonus("small-oxygen-tank", oxygenLevel)
    const cameraDiscoveryBonus = getEffectiveEquipmentDiscoveryBonus("underwater-camera", cameraLevel)

    // Then: costs use shell coins and level bonuses apply before discovery chance caps.
    expect(suitCost).toBe(66)
    expect(oxygenBonus).toBe(20)
    expect(cameraDiscoveryBonus).toBeCloseTo(0.16)
  })

  it("camera no depth/oxygen scaling when upgraded", () => {
    // Given: an underwater camera upgraded beyond its base level.
    const cameraLevel = 5

    // When: the non-camera stats are calculated for that upgraded camera.
    const depthBonus = getEffectiveEquipmentDepthBonus("underwater-camera", cameraLevel)
    const oxygenBonus = getEffectiveEquipmentOxygenBonus("underwater-camera", cameraLevel)

    // Then: the camera's level does not grant depth or oxygen.
    expect(depthBonus).toBe(0)
    expect(oxygenBonus).toBe(0)
  })

  it("oxygen tank no depth scaling when upgraded", () => {
    // Given: a small oxygen tank upgraded beyond its base level.
    const oxygenTankLevel = 4

    // When: the depth stat is calculated for that upgraded tank.
    const depthBonus = getEffectiveEquipmentDepthBonus("small-oxygen-tank", oxygenTankLevel)

    // Then: the tank's level does not grant depth.
    expect(depthBonus).toBe(0)
  })

  it("diving suit preserves base oxygen without level scaling", () => {
    // Given: the beginner diving suit has a base oxygen bonus in equipment data.
    const suitLevel = 3

    // When: the oxygen stat is calculated for the upgraded suit.
    const oxygenBonus = getEffectiveEquipmentOxygenBonus("beginner-diving-suit", suitLevel)

    // Then: only the base oxygen bonus applies.
    expect(oxygenBonus).toBe(2)
  })
})
