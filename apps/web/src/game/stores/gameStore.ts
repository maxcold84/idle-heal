import type { BiomeKey } from "../data/biomes"
import { starterCatKeys, type CatKey } from "../data/cats"
import type { MilestoneKey } from "../data/collectionMilestones"
import type { DecorationKey, DecorationPlacement } from "../data/decorations"
import { starterEquipmentKeys, type EquipmentKey } from "../data/equipment"
import type { EventKey } from "../data/localEvents"
import type { ProgressionLevel } from "../data/progressionEconomy"
import type { CreatureKey } from "../data/creatures"
import { DEFAULT_LANGUAGE, type LanguageCode } from "../i18n"

export const GAME_MENU_KEYS = ["expedition", "cats", "equipment", "aquarium", "dex"] as const

export type GameMenuKey = (typeof GAME_MENU_KEYS)[number]

export type ActiveExpedition = {
  readonly id: string
  readonly catKey: CatKey
  readonly biomeKey: BiomeKey
  readonly equipmentKeys: readonly EquipmentKey[]
  readonly startedAt: number
  readonly durationSeconds: number
  readonly completed: boolean
}

export type OfflineReward = {
  readonly shellCoins: number
  readonly secondsAway: number
}

export type CatProgress = {
  readonly level: ProgressionLevel
  readonly affection: number
}

export type LocalEventProgress = {
  readonly progress: number
  readonly claimed: boolean
}

export type GameState = {
  readonly shellCoins: number
  readonly researchPoints: number
  readonly aquariumLevel: number
  readonly discoveredCreatureKeys: readonly CreatureKey[]
  readonly ownedCatKeys: readonly CatKey[]
  readonly catProgress: Record<CatKey, CatProgress>
  readonly ownedEquipmentKeys: readonly EquipmentKey[]
  readonly equipmentLevels: Record<EquipmentKey, ProgressionLevel>
  readonly ownedDecorationKeys: readonly DecorationKey[]
  readonly placedDecorations: readonly DecorationPlacement[]
  readonly claimedMilestoneKeys: readonly MilestoneKey[]
  readonly localEventProgress: Record<EventKey, LocalEventProgress>
  readonly activeExpedition: ActiveExpedition | null
  readonly lastSavedAt: number
  readonly updatedAt: number
  readonly lastCalculatedAt: number
  readonly selectedMenu: GameMenuKey
  readonly offlineReward: OfflineReward | null
  readonly discoveryModalCreatureKey: CreatureKey | null
  readonly reducedMotion: boolean
  readonly language: LanguageCode
}

export type PersistedGameState = Pick<
  GameState,
  | "shellCoins"
  | "researchPoints"
  | "aquariumLevel"
  | "discoveredCreatureKeys"
  | "ownedCatKeys"
  | "catProgress"
  | "ownedEquipmentKeys"
  | "equipmentLevels"
  | "ownedDecorationKeys"
  | "placedDecorations"
  | "claimedMilestoneKeys"
  | "localEventProgress"
  | "activeExpedition"
  | "lastSavedAt"
  | "updatedAt"
  | "lastCalculatedAt"
  | "reducedMotion"
  | "language"
>

type GameListener = (state: GameState) => void
type GameStateUpdater = (state: GameState) => GameState

const initialTimestamp = Date.now()

export const defaultCatProgress = {
  naro: { level: 1, affection: 0 },
  momo: { level: 1, affection: 0 },
  bibi: { level: 1, affection: 0 },
} as const satisfies Record<CatKey, CatProgress>

export const defaultEquipmentLevels = {
  "beginner-diving-suit": 1,
  "small-oxygen-tank": 1,
  "underwater-camera": 1,
} as const satisfies Record<EquipmentKey, ProgressionLevel>

export const defaultLocalEventProgress = {
  "first-coral-patrol": { progress: 0, claimed: false },
  "curious-diver-training": { progress: 0, claimed: false },
  "cozy-tank-corner": { progress: 0, claimed: false },
  "first-milestone-claim": { progress: 0, claimed: false },
} as const satisfies Record<EventKey, LocalEventProgress>

export const defaultGameState: GameState = {
  shellCoins: 80,
  researchPoints: 0,
  aquariumLevel: 1,
  discoveredCreatureKeys: [],
  ownedCatKeys: starterCatKeys,
  catProgress: defaultCatProgress,
  ownedEquipmentKeys: starterEquipmentKeys,
  equipmentLevels: defaultEquipmentLevels,
  ownedDecorationKeys: [],
  placedDecorations: [],
  claimedMilestoneKeys: [],
  localEventProgress: defaultLocalEventProgress,
  activeExpedition: null,
  lastSavedAt: initialTimestamp,
  updatedAt: initialTimestamp,
  lastCalculatedAt: initialTimestamp,
  selectedMenu: "expedition",
  offlineReward: null,
  discoveryModalCreatureKey: null,
  reducedMotion: false,
  language: DEFAULT_LANGUAGE,
}

export function persistedFromState(state: GameState): PersistedGameState {
  return {
    shellCoins: state.shellCoins,
    researchPoints: state.researchPoints,
    aquariumLevel: state.aquariumLevel,
    discoveredCreatureKeys: state.discoveredCreatureKeys,
    ownedCatKeys: state.ownedCatKeys,
    catProgress: state.catProgress,
    ownedEquipmentKeys: state.ownedEquipmentKeys,
    equipmentLevels: state.equipmentLevels,
    ownedDecorationKeys: state.ownedDecorationKeys,
    placedDecorations: state.placedDecorations,
    claimedMilestoneKeys: state.claimedMilestoneKeys,
    localEventProgress: state.localEventProgress,
    activeExpedition: state.activeExpedition,
    lastSavedAt: state.lastSavedAt,
    updatedAt: state.updatedAt,
    lastCalculatedAt: state.lastCalculatedAt,
    reducedMotion: state.reducedMotion,
    language: state.language,
  }
}

export function hydrateGameState(saved: PersistedGameState | null): GameState {
  if (saved === null) {
    return defaultGameState
  }
  return {
    ...defaultGameState,
    ...saved,
    selectedMenu: "expedition",
    offlineReward: null,
    discoveryModalCreatureKey: null,
  }
}

export class GameStore {
  private state: GameState
  private readonly listeners = new Set<GameListener>()

  public constructor(initialState: GameState) {
    this.state = initialState
  }

  public getState(): GameState {
    return this.state
  }

  public setState(updater: GameStateUpdater): void {
    this.state = updater(this.state)
    this.listeners.forEach((listener) => listener(this.state))
  }

  public replaceState(state: GameState): void {
    this.state = state
    this.listeners.forEach((listener) => listener(this.state))
  }

  public subscribe(listener: GameListener): () => void {
    this.listeners.add(listener)
    listener(this.state)
    return () => {
      this.listeners.delete(listener)
    }
  }
}

export const gameStore = new GameStore(defaultGameState)
