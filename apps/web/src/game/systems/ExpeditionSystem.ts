import { nowMs, secondsBetween } from "../../lib/time"
import type { BiomeKey } from "../data/biomes"
import { getBiome } from "../data/biomes"
import type { CatKey } from "../data/cats"
import { getCat } from "../data/cats"
import type { CreatureKey } from "../data/creatures"
import type { EquipmentKey } from "../data/equipment"
import { getEquipment } from "../data/equipment"
import type { ExpeditionMessage, ExpeditionProgressLabelKey } from "../i18n"
import type { ActiveExpedition, GameStore } from "../stores/gameStore"
import type { DiscoverySystem } from "./DiscoverySystem"
import type { EconomySystem, ExpeditionReward } from "./EconomySystem"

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
  public constructor(
    private readonly store: GameStore,
    private readonly discoverySystem: DiscoverySystem,
    private readonly economySystem: EconomySystem,
  ) {}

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
    const requirement = this.checkRequirements(input.catKey, input.biomeKey, ownedEquipmentKeys)
    if (requirement.kind === "blocked") {
      return requirement
    }

    const expedition: ActiveExpedition = {
      id: crypto.randomUUID(),
      catKey: input.catKey,
      biomeKey: input.biomeKey,
      equipmentKeys: ownedEquipmentKeys,
      startedAt: nowMs(),
      durationSeconds: this.calculateDurationSeconds(input.biomeKey, ownedEquipmentKeys),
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
    this.store.setState((current) => ({
      ...current,
      shellCoins: current.shellCoins + reward.shellCoins,
      researchPoints: current.researchPoints + reward.researchPoints,
      discoveredCreatureKeys: appendUniqueCreature(
        current.discoveredCreatureKeys,
        reward.discoveredCreatureKey,
      ),
      activeExpedition: null,
    }))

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
    return this.economySystem.calculateExpeditionReward({
      catKey: expedition.catKey,
      biomeKey: expedition.biomeKey,
      equipmentKeys: expedition.equipmentKeys,
      discoveredCreatureKey,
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

  private checkRequirements(
    catKey: CatKey,
    biomeKey: BiomeKey,
    equipmentKeys: readonly EquipmentKey[],
  ): ExpeditionResult {
    const biome = getBiome(biomeKey)
    const cat = getCat(catKey)
    const depth = 10 + cat.depthBonus + sumEquipment(equipmentKeys, "depthBonus")
    const oxygen = 10 + sumEquipment(equipmentKeys, "oxygenBonus")

    if (depth < biome.depthRequired) {
      return {
        kind: "blocked",
        message: { kind: "needDepth", required: biome.depthRequired, current: depth },
      }
    }
    if (oxygen < biome.oxygenRequired) {
      return {
        kind: "blocked",
        message: { kind: "needOxygen", required: biome.oxygenRequired, current: oxygen },
      }
    }
    return { kind: "ok", message: { kind: "requirementsMet" } }
  }

  private calculateDurationSeconds(
    biomeKey: BiomeKey,
    equipmentKeys: readonly EquipmentKey[],
  ): number {
    const durationBonus = sumEquipment(equipmentKeys, "durationBonus")
    const duration = getBiome(biomeKey).baseDurationSeconds * Math.max(0.5, 1 - durationBonus)
    return Math.max(6, Math.floor(duration))
  }

  private createCompletionMessage(discoveredCreatureKey: CreatureKey | null): ExpeditionMessage {
    return discoveredCreatureKey === null
      ? { kind: "completeNoDiscovery" }
      : { kind: "completeWithDiscovery" }
  }
}

function sumEquipment(
  equipmentKeys: readonly EquipmentKey[],
  field: "depthBonus" | "oxygenBonus" | "durationBonus",
): number {
  return equipmentKeys.reduce((total, key) => total + getEquipment(key)[field], 0)
}

function appendUniqueCreature(
  currentKeys: readonly CreatureKey[],
  discoveredCreatureKey: CreatureKey | null,
): readonly CreatureKey[] {
  if (discoveredCreatureKey === null || currentKeys.includes(discoveredCreatureKey)) {
    return currentKeys
  }
  return [...currentKeys, discoveredCreatureKey]
}
