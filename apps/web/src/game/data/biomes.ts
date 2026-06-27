import type { CreatureKey } from "./creatures"
import { DataLookupError } from "../errors"

export type BiomeDefinition = {
  readonly key: string
  readonly name: string
  readonly depthRequired: number
  readonly oxygenRequired: number
  readonly baseDurationSeconds: number
  readonly baseShellReward: number
  readonly baseResearchReward: number
  readonly baseDiscoveryChance: number
  readonly possibleCreatureKeys: readonly CreatureKey[]
  readonly colorTop: number
  readonly colorBottom: number
}

export const biomes = [
  {
    key: "shallow-coral-reef",
    name: "Shallow Coral Reef",
    depthRequired: 8,
    oxygenRequired: 6,
    baseDurationSeconds: 12,
    baseShellReward: 26,
    baseResearchReward: 4,
    baseDiscoveryChance: 0.52,
    possibleCreatureKeys: [
      "tiny-stripe-fish",
      "blue-dot-shrimp",
      "sleepy-seahorse",
      "coral-crab",
      "waving-anemone",
    ],
    colorTop: 0x7bd5ee,
    colorBottom: 0x2e91b5,
  },
  {
    key: "seagrass-forest",
    name: "Seagrass Forest",
    depthRequired: 16,
    oxygenRequired: 14,
    baseDurationSeconds: 18,
    baseShellReward: 42,
    baseResearchReward: 8,
    baseDiscoveryChance: 0.42,
    possibleCreatureKeys: [
      "moon-jelly",
      "bubble-snail",
      "glass-minnow",
      "velvet-starfish",
    ],
    colorTop: 0x63c6df,
    colorBottom: 0x1f756f,
  },
  {
    key: "old-shipwreck",
    name: "Old Shipwreck",
    depthRequired: 24,
    oxygenRequired: 22,
    baseDurationSeconds: 25,
    baseShellReward: 70,
    baseResearchReward: 14,
    baseDiscoveryChance: 0.34,
    possibleCreatureKeys: [
      "lantern-guppy",
      "rusty-anchor-clam",
      "little-ghost-squid",
    ],
    colorTop: 0x3d9bbd,
    colorBottom: 0x17445a,
  },
] as const satisfies readonly BiomeDefinition[]

export type BiomeKey = (typeof biomes)[number]["key"]

export function getBiome(key: BiomeKey): BiomeDefinition {
  const biome = biomes.find((candidate) => candidate.key === key)
  if (biome === undefined) {
    throw new DataLookupError("biome", key)
  }
  return biome
}

export function isBiomeKey(value: string): value is BiomeKey {
  return biomes.some((biome) => biome.key === value)
}
