import { DataLookupError } from "../errors"
import type { DecorationKey } from "./decorations"

export type CollectionMilestoneReward = {
  readonly shellCoins: number
  readonly researchPoints: number
  readonly decorationKey: DecorationKey | null
}

export type CollectionMilestoneDefinition<Key extends string = string> = {
  readonly key: Key
  readonly requiredDiscoveries: number
  readonly reward: CollectionMilestoneReward
}

export const collectionMilestones = [
  {
    key: "discover-3-creatures",
    requiredDiscoveries: 3,
    reward: { shellCoins: 40, researchPoints: 2, decorationKey: "kelp-lantern" },
  },
  {
    key: "discover-6-creatures",
    requiredDiscoveries: 6,
    reward: { shellCoins: 70, researchPoints: 4, decorationKey: "shell-arch" },
  },
  {
    key: "discover-9-creatures",
    requiredDiscoveries: 9,
    reward: { shellCoins: 100, researchPoints: 6, decorationKey: "pearl-bubble" },
  },
  {
    key: "discover-12-creatures",
    requiredDiscoveries: 12,
    reward: { shellCoins: 150, researchPoints: 8, decorationKey: null },
  },
] as const satisfies readonly CollectionMilestoneDefinition[]

export type MilestoneKey = (typeof collectionMilestones)[number]["key"]

export function getCollectionMilestone(key: MilestoneKey): CollectionMilestoneDefinition<MilestoneKey> {
  const milestone = collectionMilestones.find((candidate) => candidate.key === key)
  if (milestone === undefined) {
    throw new DataLookupError("collection milestone", key)
  }
  return milestone
}

export function isMilestoneKey(value: string): value is MilestoneKey {
  return collectionMilestones.some((milestone) => milestone.key === value)
}
