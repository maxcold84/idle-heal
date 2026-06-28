import { collectionMilestones, getCollectionMilestone, type MilestoneKey } from "../data/collectionMilestones"
import type { DecorationKey } from "../data/decorations"
import type { GameStore } from "../stores/gameStore"
import type { CreatureKey } from "../data/creatures"
import { recordLocalEventAction } from "./LocalEventSystem"

export type MilestoneCard = {
  readonly key: MilestoneKey
  readonly requiredDiscoveries: number
  readonly currentDiscoveries: number
  readonly ready: boolean
  readonly canClaim: boolean
  readonly claimed: boolean
  readonly reward: {
    readonly shellCoins: number
    readonly researchPoints: number
    readonly decorationKey: DecorationKey | null
  }
}

export class CollectionMilestoneSystem {
  public constructor(private readonly store: GameStore) {}

  public getCards(): readonly MilestoneCard[] {
    const state = this.store.getState()
    const discovered = countUniqueDiscoveries(state.discoveredCreatureKeys)
    return collectionMilestones.map((milestone) => ({
      key: milestone.key,
      requiredDiscoveries: milestone.requiredDiscoveries,
      currentDiscoveries: Math.min(discovered, milestone.requiredDiscoveries),
      ready: discovered >= milestone.requiredDiscoveries,
      claimed: state.claimedMilestoneKeys.includes(milestone.key),
      canClaim: discovered >= milestone.requiredDiscoveries && !state.claimedMilestoneKeys.includes(milestone.key),
      reward: milestone.reward,
    }))
  }

  public claim(key: MilestoneKey): boolean {
    const state = this.store.getState()
    const milestone = getCollectionMilestone(key)
    if (state.claimedMilestoneKeys.includes(key)) {
      return false
    }
    if (countUniqueDiscoveries(state.discoveredCreatureKeys) < milestone.requiredDiscoveries) {
      return false
    }

    this.store.setState((current) => ({
      ...current,
      shellCoins: current.shellCoins + milestone.reward.shellCoins,
      researchPoints: current.researchPoints + milestone.reward.researchPoints,
      claimedMilestoneKeys: [...current.claimedMilestoneKeys, key],
      ownedDecorationKeys: applyOwnedDecoration(current.ownedDecorationKeys, milestone.reward.decorationKey),
      localEventProgress: recordLocalEventAction(current.localEventProgress, "claimMilestone"),
    }))
    return true
  }
}

function countUniqueDiscoveries(keys: readonly CreatureKey[]): number {
  return new Set(keys).size
}

function applyOwnedDecoration(
  current: readonly DecorationKey[],
  addition: DecorationKey | null,
): readonly DecorationKey[] {
  if (addition === null) {
    return current
  }
  return current.includes(addition) ? current : [...current, addition]
}
