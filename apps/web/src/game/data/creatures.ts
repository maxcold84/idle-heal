import { DataLookupError } from "../errors"

export const CREATURE_RARITIES = ["common", "uncommon", "rare"] as const

export type CreatureRarity = (typeof CREATURE_RARITIES)[number]

export type CreatureDefinition = {
  readonly key: string
  readonly name: string
  readonly rarity: CreatureRarity
  readonly biomeKey: string
  readonly aquariumValue: number
  readonly researchValue: number
  readonly description: string
  readonly color: number
}

export const creatures = [
  {
    key: "tiny-stripe-fish",
    name: "Tiny Stripe Fish",
    rarity: "common",
    biomeKey: "shallow-coral-reef",
    aquariumValue: 2,
    researchValue: 3,
    description: "A quick little fish that follows coral shadows.",
    color: 0xffcc66,
  },
  {
    key: "blue-dot-shrimp",
    name: "Blue Dot Shrimp",
    rarity: "common",
    biomeKey: "shallow-coral-reef",
    aquariumValue: 2,
    researchValue: 3,
    description: "A tiny cleaner shrimp with bright blue freckles.",
    color: 0x79c7ff,
  },
  {
    key: "sleepy-seahorse",
    name: "Sleepy Seahorse",
    rarity: "uncommon",
    biomeKey: "shallow-coral-reef",
    aquariumValue: 4,
    researchValue: 6,
    description: "It naps while hugging the soft coral stems.",
    color: 0xe7b7c8,
  },
  {
    key: "moon-jelly",
    name: "Moon Jelly",
    rarity: "common",
    biomeKey: "seagrass-forest",
    aquariumValue: 3,
    researchValue: 4,
    description: "A round jelly that glows gently in moonlit water.",
    color: 0xd6f7ff,
  },
  {
    key: "bubble-snail",
    name: "Bubble Snail",
    rarity: "common",
    biomeKey: "seagrass-forest",
    aquariumValue: 3,
    researchValue: 4,
    description: "A patient snail that leaves a trail of tiny bubbles.",
    color: 0xb6d88f,
  },
  {
    key: "glass-minnow",
    name: "Glass Minnow",
    rarity: "uncommon",
    biomeKey: "seagrass-forest",
    aquariumValue: 5,
    researchValue: 7,
    description: "Almost transparent, except for a silver heartbeat.",
    color: 0xbcefff,
  },
  {
    key: "coral-crab",
    name: "Coral Crab",
    rarity: "common",
    biomeKey: "shallow-coral-reef",
    aquariumValue: 3,
    researchValue: 5,
    description: "A tidy crab that stacks pebbles around its den.",
    color: 0xf18a76,
  },
  {
    key: "lantern-guppy",
    name: "Lantern Guppy",
    rarity: "rare",
    biomeKey: "old-shipwreck",
    aquariumValue: 8,
    researchValue: 12,
    description: "Its tail shines like a small warm lantern.",
    color: 0xffdd7a,
  },
  {
    key: "velvet-starfish",
    name: "Velvet Starfish",
    rarity: "uncommon",
    biomeKey: "seagrass-forest",
    aquariumValue: 5,
    researchValue: 8,
    description: "A plush starfish that clings to quiet stones.",
    color: 0xe889a9,
  },
  {
    key: "waving-anemone",
    name: "Waving Anemone",
    rarity: "uncommon",
    biomeKey: "shallow-coral-reef",
    aquariumValue: 5,
    researchValue: 7,
    description: "A friendly anemone that waves in slow water.",
    color: 0x9be7cd,
  },
  {
    key: "rusty-anchor-clam",
    name: "Rusty Anchor Clam",
    rarity: "rare",
    biomeKey: "old-shipwreck",
    aquariumValue: 9,
    researchValue: 13,
    description: "A calm clam that lives beside a forgotten anchor.",
    color: 0xb98a66,
  },
  {
    key: "little-ghost-squid",
    name: "Little Ghost Squid",
    rarity: "rare",
    biomeKey: "old-shipwreck",
    aquariumValue: 10,
    researchValue: 15,
    description: "A pale squid that flickers like a shy lantern.",
    color: 0xd9efff,
  },
] as const satisfies readonly CreatureDefinition[]

export type CreatureKey = (typeof creatures)[number]["key"]

export function getCreature(key: CreatureKey): CreatureDefinition {
  const creature = creatures.find((candidate) => candidate.key === key)
  if (creature === undefined) {
    throw new DataLookupError("creature", key)
  }
  return creature
}

export function getCreaturesForBiome(biomeKey: string): readonly CreatureDefinition[] {
  return creatures.filter((creature) => creature.biomeKey === biomeKey)
}

export function isCreatureKey(value: string): value is CreatureKey {
  return creatures.some((creature) => creature.key === value)
}
