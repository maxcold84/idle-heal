import { DataLookupError } from "../errors"

export const CAT_BONUS_TYPES = ["depth", "discovery", "research"] as const

export type CatBonusType = (typeof CAT_BONUS_TYPES)[number]

export type CatDefinition = {
  readonly key: string
  readonly name: string
  readonly title: string
  readonly job: string
  readonly level: number
  readonly bonusType: CatBonusType
  readonly depthBonus: number
  readonly discoveryBonus: number
  readonly researchBonus: number
  readonly color: number
  readonly accentColor: number
}

export const cats = [
  {
    key: "naro",
    name: "Naro",
    title: "Rookie Diver Cat",
    job: "Rookie Diver",
    level: 1,
    bonusType: "depth",
    depthBonus: 8,
    discoveryBonus: 0.02,
    researchBonus: 0,
    color: 0xf7d7a6,
    accentColor: 0x5ea8ca,
  },
  {
    key: "momo",
    name: "Momo",
    title: "Marine Biologist Cat",
    job: "Marine Biologist",
    level: 1,
    bonusType: "discovery",
    depthBonus: 0,
    discoveryBonus: 0.12,
    researchBonus: 0.04,
    color: 0xf4f0df,
    accentColor: 0x7ad7b5,
  },
  {
    key: "bibi",
    name: "Bibi",
    title: "Underwater Photographer Cat",
    job: "Underwater Photographer",
    level: 1,
    bonusType: "research",
    depthBonus: 2,
    discoveryBonus: 0.04,
    researchBonus: 0.18,
    color: 0xb9a17c,
    accentColor: 0xffb85c,
  },
] as const satisfies readonly CatDefinition[]

export type CatKey = (typeof cats)[number]["key"]

export const starterCatKeys = ["naro", "momo", "bibi"] as const satisfies readonly CatKey[]

export function getCat(key: CatKey): CatDefinition {
  const cat = cats.find((candidate) => candidate.key === key)
  if (cat === undefined) {
    throw new DataLookupError("cat", key)
  }
  return cat
}

export function isCatKey(value: string): value is CatKey {
  return cats.some((cat) => cat.key === value)
}
