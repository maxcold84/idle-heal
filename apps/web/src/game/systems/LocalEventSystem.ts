import type { LocalEventActionKind, EventKey, LocalEventDefinition } from "../data/localEvents"
import { getLocalEventDefinitions, canClaimLocalEvent, applyLocalEventProgress } from "../data/progressionEconomy"
import type { GameStore, LocalEventProgress } from "../stores/gameStore"

export type LocalEventProgressRecord = Record<EventKey, LocalEventProgress>

export type LocalEventCard = {
  readonly key: EventKey
  readonly actionKind: LocalEventDefinition["actionKind"]
  readonly targetProgress: number
  readonly reward: LocalEventDefinition["reward"]
  readonly progress: number
  readonly claimed: boolean
  readonly ready: boolean
  readonly canClaim: boolean
}

export function recordLocalEventAction(
  current: LocalEventProgressRecord,
  actionKind: LocalEventActionKind,
): LocalEventProgressRecord {
  return applyLocalEventProgress(current, actionKind, 1)
}

export class LocalEventSystem {
  public constructor(private readonly store: GameStore) {}

  public getCards(): readonly LocalEventCard[] {
    const state = this.store.getState()
    return getLocalEventDefinitions().map((event) => {
      const progress = state.localEventProgress[event.key]
      return {
        ...event,
        progress: progress.progress,
        claimed: progress.claimed,
        ready: progress.progress >= event.targetProgress,
        canClaim: canClaimLocalEvent(progress.progress, progress.claimed, event.targetProgress),
      }
    })
  }

  public claim(eventKey: EventKey): boolean {
    const state = this.store.getState()
    const event = getLocalEventDefinitions().find((candidate) => candidate.key === eventKey)
    if (event === undefined) {
      return false
    }
    const progress = state.localEventProgress[event.key]
    if (!canClaimLocalEvent(progress.progress, progress.claimed, event.targetProgress)) {
      return false
    }
    this.store.setState((current) => ({
      ...current,
      shellCoins: current.shellCoins + event.reward.shellCoins,
      researchPoints: current.researchPoints + event.reward.researchPoints,
      localEventProgress: {
        ...current.localEventProgress,
        [event.key]: {
          ...current.localEventProgress[event.key],
          claimed: true,
        },
      },
    }))
    return true
  }
}
