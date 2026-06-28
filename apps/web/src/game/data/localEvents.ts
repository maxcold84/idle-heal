import { DataLookupError } from "../errors"

export type LocalEventActionKind =
  | "completeCoralExpedition"
  | "trainCat"
  | "placeDecoration"
  | "claimMilestone"

export type LocalEventReward = {
  readonly shellCoins: number
  readonly researchPoints: number
}

export type LocalEventDefinition<Key extends string = string> = {
  readonly key: Key
  readonly actionKind: LocalEventActionKind
  readonly targetProgress: number
  readonly reward: LocalEventReward
}

export const localEvents = [
  {
    key: "first-coral-patrol",
    actionKind: "completeCoralExpedition",
    targetProgress: 2,
    reward: { shellCoins: 30, researchPoints: 2 },
  },
  {
    key: "curious-diver-training",
    actionKind: "trainCat",
    targetProgress: 1,
    reward: { shellCoins: 20, researchPoints: 3 },
  },
  {
    key: "cozy-tank-corner",
    actionKind: "placeDecoration",
    targetProgress: 1,
    reward: { shellCoins: 25, researchPoints: 2 },
  },
  {
    key: "first-milestone-claim",
    actionKind: "claimMilestone",
    targetProgress: 1,
    reward: { shellCoins: 35, researchPoints: 4 },
  },
] as const satisfies readonly LocalEventDefinition[]

export type EventKey = (typeof localEvents)[number]["key"]

export function getLocalEvent(key: EventKey): LocalEventDefinition<EventKey> {
  const event = localEvents.find((candidate) => candidate.key === key)
  if (event === undefined) {
    throw new DataLookupError("local event", key)
  }
  return event
}

export function isEventKey(value: string): value is EventKey {
  return localEvents.some((event) => event.key === value)
}
