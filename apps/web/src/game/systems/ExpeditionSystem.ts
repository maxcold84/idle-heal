import { nowMs, secondsBetween } from "../../lib/time"
import type { BiomeKey } from "../data/biomes"
import type { CatKey } from "../data/cats"
import type { CreatureKey } from "../data/creatures"
import type { EquipmentKey } from "../data/equipment"
import type { MilestoneKey } from "../data/collectionMilestones"
import type { EventKey } from "../data/localEvents"
import { getExpeditionAffectionGain } from "../data/progressionEconomy"
import type { ExpeditionMessage, ExpeditionProgressLabelKey } from "../i18n"
import type { ActiveExpedition, GameStore } from "../stores/gameStore"
import { CollectionMilestoneSystem } from "./CollectionMilestoneSystem"
import type { MilestoneCard } from "./CollectionMilestoneSystem"
import type { DiscoverySystem } from "./DiscoverySystem"
import type { EconomySystem, ExpeditionReward } from "./EconomySystem"
import { appendUniqueCreature, getExpeditionAffectionReward } from "./ExpeditionCompletionRewards"
import { LocalEventSystem, recordLocalEventAction, type LocalEventCard } from "./LocalEventSystem"
import { calculateExpeditionDurationSeconds, checkExpeditionRequirements } from "./ExpeditionPlanning"

export type { MilestoneCard } from "./CollectionMilestoneSystem"
export type { LocalEventCard } from "./LocalEventSystem"

export type ExpeditionProgress = {
  readonly progress: number
  readonly remainingSeconds: number
  readonly ready: boolean
  readonly labelKey: ExpeditionProgressLabelKey
}

export type ExpeditionResult =
  | { readonly kind: "ok"; readonly message: ExpeditionMessage }
  | { readonly kind: "blocked"; readonly message: ExpeditionMessage }

export type ExpeditionCompleteResult =
  | { readonly kind: "completed"; readonly reward: ExpeditionReward; readonly message: ExpeditionMessage }
  | { readonly kind: "blocked"; readonly message: ExpeditionMessage }

export class ExpeditionSystem {
  private readonly localEvents: LocalEventSystem
  private readonly milestones: CollectionMilestoneSystem

  public constructor(
    private readonly store: GameStore,
    private readonly discoverySystem: DiscoverySystem,
    private readonly economySystem: EconomySystem,
  ) {
    this.localEvents = new LocalEventSystem(store)
    this.milestones = new CollectionMilestoneSystem(store)
  }

  public startExpedition(input: {
    readonly catKey: CatKey
    readonly biomeKey: BiomeKey
    readonly equipmentKeys: readonly EquipmentKey[]
  }): ExpeditionResult {
    const state = this.store.getState()
    if (state.activeExpedition !== null) {
      return { kind: "blocked", message: { kind: "completeCurrentFirst" } }
    }
    if (!state.ownedCatKeys.includes(input.catKey)) {
      return { kind: "blocked", message: { kind: "catNotRecruited" } }
    }

    const ownedEquipmentKeys = input.equipmentKeys.filter((key) =>
      state.ownedEquipmentKeys.includes(key),
    )
    const requirement = checkExpeditionRequirements({
      state,
      catKey: input.catKey,
      biomeKey: input.biomeKey,
      equipmentKeys: ownedEquipmentKeys,
    })
    if (requirement.kind === "blocked") {
      return requirement
    }
    const expedition: ActiveExpedition = {
      id: crypto.randomUUID(),
      catKey: input.catKey,
      biomeKey: input.biomeKey,
      equipmentKeys: ownedEquipmentKeys,
      startedAt: nowMs(),
      durationSeconds: calculateExpeditionDurationSeconds({
        biomeKey: input.biomeKey,
        equipmentKeys: ownedEquipmentKeys,
        equipmentLevels: state.equipmentLevels,
      }),
      completed: false,
    }
    this.store.setState((current) => ({ ...current, activeExpedition: expedition }))
    return { kind: "ok", message: { kind: "catStarted", catKey: input.catKey } }
  }

  public completeExpedition(): ExpeditionCompleteResult {
    this.updateExpeditionCompletion(nowMs())
    const expedition = this.store.getState().activeExpedition
    if (expedition === null) {
      return { kind: "blocked", message: { kind: "noActiveExpedition" } }
    }
    if (!expedition.completed) {
      return { kind: "blocked", message: { kind: "expeditionInProgress" } }
    }

    const discoveredCreatureKey = this.rollCreatureDiscovery(expedition)
    const reward = this.calculateExpeditionReward(expedition, discoveredCreatureKey)
    this.store.setState((current) => {
      const cat = current.catProgress[expedition.catKey]
      const nextEventProgress =
        expedition.biomeKey === "shallow-coral-reef"
          ? recordLocalEventAction(current.localEventProgress, "completeCoralExpedition")
          : current.localEventProgress
      const nextCatProgress = getExpeditionAffectionReward(cat, getExpeditionAffectionGain())

      return {
        ...current,
        shellCoins: current.shellCoins + reward.shellCoins,
        researchPoints: current.researchPoints + reward.researchPoints,
        catProgress: {
          ...current.catProgress,
          [expedition.catKey]: nextCatProgress,
        },
        localEventProgress: nextEventProgress,
        discoveredCreatureKeys: appendUniqueCreature(
          current.discoveredCreatureKeys,
          reward.discoveredCreatureKey,
        ),
        activeExpedition: null,
      }
    })

    return {
      kind: "completed",
      reward,
      message: this.createCompletionMessage(reward.discoveredCreatureKey),
    }
  }

  public calculateExpeditionReward(
    expedition: ActiveExpedition,
    discoveredCreatureKey: CreatureKey | null,
  ): ExpeditionReward {
    const state = this.store.getState()
    const catProgress = state.catProgress[expedition.catKey]
    return this.economySystem.calculateExpeditionReward({
      catKey: expedition.catKey,
      biomeKey: expedition.biomeKey,
      equipmentKeys: expedition.equipmentKeys,
      discoveredCreatureKey,
      catLevel: catProgress.level,
      catAffection: catProgress.affection,
      equipmentLevels: state.equipmentLevels,
    })
  }

  public rollCreatureDiscovery(expedition: ActiveExpedition): CreatureKey | null {
    return this.discoverySystem.rollCreatureDiscovery({
      state: this.store.getState(),
      catKey: expedition.catKey,
      biomeKey: expedition.biomeKey,
      equipmentKeys: expedition.equipmentKeys,
    })
  }

  public getActiveExpeditionProgress(now: number = nowMs()): ExpeditionProgress | null {
    const expedition = this.store.getState().activeExpedition
    if (expedition === null) {
      return null
    }
    const elapsedSeconds = secondsBetween(expedition.startedAt, now)
    const progress = Math.min(1, elapsedSeconds / expedition.durationSeconds)
    const remainingSeconds = Math.max(0, expedition.durationSeconds - elapsedSeconds)
    return {
      progress,
      remainingSeconds,
      ready: expedition.completed || progress >= 1,
      labelKey: expedition.completed || progress >= 1 ? "readyToClaim" : "exploring",
    }
  }

  public updateExpeditionCompletion(now: number): void {
    const expedition = this.store.getState().activeExpedition
    if (expedition === null || expedition.completed) {
      return
    }
    const elapsedSeconds = secondsBetween(expedition.startedAt, now)
    if (elapsedSeconds < expedition.durationSeconds) {
      return
    }
    this.store.setState((current) => {
      const activeExpedition = current.activeExpedition
      if (activeExpedition === null || activeExpedition.completed) {
        return current
      }
      return {
        ...current,
        activeExpedition: {
          ...activeExpedition,
          completed: true,
        },
      }
    })
  }

  public getLocalEventCards(): readonly LocalEventCard[] {
    return this.localEvents.getCards()
  }

  public claimLocalEvent(eventKey: EventKey): boolean {
    return this.localEvents.claim(eventKey)
  }

  public getMilestoneCards(): readonly MilestoneCard[] {
    return this.milestones.getCards()
  }

  public claimMilestone(key: MilestoneKey): boolean {
    return this.milestones.claim(key)
  }

  private createCompletionMessage(discoveredCreatureKey: CreatureKey | null): ExpeditionMessage {
    return discoveredCreatureKey === null
      ? { kind: "completeNoDiscovery" }
      : { kind: "completeWithDiscovery" }
  }
}
