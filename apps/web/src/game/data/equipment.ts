import { DataLookupError } from "../errors"

export type EquipmentDefinition = {
  readonly key: string
  readonly name: string
  readonly description: string
  readonly depthBonus: number
  readonly oxygenBonus: number
  readonly durationBonus: number
  readonly discoveryBonus: number
  readonly researchBonus: number
  readonly rewardBonus: number
  readonly color: number
}

export const equipment = [
  {
    key: "beginner-diving-suit",
    name: "Beginner Diving Suit",
    description: "A soft starter suit that lets cats explore a little deeper.",
    depthBonus: 12,
    oxygenBonus: 2,
    durationBonus: 0,
    discoveryBonus: 0,
    researchBonus: 0,
    rewardBonus: 0.06,
    color: 0x5ea8ca,
  },
  {
    key: "small-oxygen-tank",
    name: "Small Oxygen Tank",
    description: "A compact tank that shortens safe expedition time.",
    depthBonus: 0,
    oxygenBonus: 14,
    durationBonus: 0.18,
    discoveryBonus: 0,
    researchBonus: 0,
    rewardBonus: 0.04,
    color: 0x9bd8ee,
  },
  {
    key: "underwater-camera",
    name: "Underwater Camera",
    description: "A cheerful camera for documenting new marine friends.",
    depthBonus: 0,
    oxygenBonus: 0,
    durationBonus: 0,
    discoveryBonus: 0.1,
    researchBonus: 0.16,
    rewardBonus: 0.08,
    color: 0xffb85c,
  },
] as const satisfies readonly EquipmentDefinition[]

export type EquipmentKey = (typeof equipment)[number]["key"]

export const starterEquipmentKeys = [
  "beginner-diving-suit",
  "small-oxygen-tank",
  "underwater-camera",
] as const satisfies readonly EquipmentKey[]

export function getEquipment(key: EquipmentKey): EquipmentDefinition {
  const item = equipment.find((candidate) => candidate.key === key)
  if (item === undefined) {
    throw new DataLookupError("equipment", key)
  }
  return item
}

export function isEquipmentKey(value: string): value is EquipmentKey {
  return equipment.some((item) => item.key === value)
}
