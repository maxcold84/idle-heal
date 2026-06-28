import type { BiomeKey } from "./data/biomes"
import type { CatBonusType, CatKey } from "./data/cats"
import type { MilestoneKey } from "./data/collectionMilestones"
import type { CreatureKey, CreatureRarity } from "./data/creatures"
import type { DecorationKey, DecorationSlotKey } from "./data/decorations"
import type { EquipmentKey } from "./data/equipment"
import type { EventKey } from "./data/localEvents"
import type { GameMenuKey } from "./stores/gameStore"

export const SUPPORTED_LANGUAGES = ["ko", "en"] as const
export type LanguageCode = (typeof SUPPORTED_LANGUAGES)[number]
export const DEFAULT_LANGUAGE: LanguageCode = "ko"

export type ExpeditionProgressLabelKey = "exploring" | "readyToClaim"

export type ExpeditionMessage =
  | { readonly kind: "chooseLoadout" }
  | { readonly kind: "completeCurrentFirst" }
  | { readonly kind: "catNotRecruited" }
  | { readonly kind: "catStarted"; readonly catKey: CatKey }
  | { readonly kind: "noActiveExpedition" }
  | { readonly kind: "expeditionInProgress" }
  | { readonly kind: "requirementsMet" }
  | { readonly kind: "needDepth"; readonly required: number; readonly current: number }
  | { readonly kind: "needOxygen"; readonly required: number; readonly current: number }
  | { readonly kind: "completeNoDiscovery" }
  | { readonly kind: "completeWithDiscovery" }

export type AquariumMessageKey = "passiveIncome" | "upgraded" | "notEnoughShells"

export type SyncDebugStatus =
  | { readonly kind: "localReady" }
  | { readonly kind: "working" }
  | { readonly kind: "accountReady" }
  | { readonly kind: "loggedOut" }
  | { readonly kind: "savedToCloud" }
  | { readonly kind: "loadedCloudSave" }
  | { readonly kind: "mergedCloseSaves" }
  | { readonly kind: "syncedFrom"; readonly source: "local" | "remote" }
  | { readonly kind: "raw"; readonly message: string }

export type NamedText = {
  readonly name: string
}

export type DescribedText = NamedText & {
  readonly description: string
}

export type CatText = NamedText & {
  readonly title: string
  readonly job: string
}

export type TranslationSet = {
  readonly locale: string
  readonly language: {
    readonly label: string
    readonly ariaLabel: string
    readonly options: { readonly [Key in LanguageCode]: string }
  }
  readonly document: {
    readonly title: string
    readonly description: string
    readonly canvasLabel: string
    readonly startErrorPrefix: string
  }
  readonly hud: {
    readonly shells: string
    readonly research: string
    readonly aquarium: string
    readonly expedition: string
    readonly idle: string
    readonly levelPrefix: string
  }
  readonly controls: {
    readonly motionGentle: string
    readonly motionCalm: string
    readonly useGentleMotion: string
    readonly useReducedMotion: string
  }
  readonly menu: { readonly [Key in GameMenuKey]: string }
  readonly menuShort: { readonly [Key in GameMenuKey]: string }
  readonly menuAriaLabel: string
  readonly units: {
    readonly secondShort: string
    readonly minuteShort: string
    readonly shells: string
    readonly research: string
    readonly shellsPerSecond: string
  }
  readonly stats: {
    readonly level: string
    readonly depth: string
    readonly oxygen: string
    readonly bonus: string
  }
  readonly expedition: {
    readonly title: string
    readonly activeReady: string
    readonly activeUnderway: string
    readonly startAction: string
    readonly completeAction: string
    readonly sections: {
      readonly catsTitle: string
      readonly catsDetail: string
      readonly biomesTitle: string
      readonly biomesDetail: string
      readonly equipmentTitle: string
      readonly equipmentDetail: string
    }
    readonly preview: {
      readonly title: string
      readonly depthOxygen: string
      readonly discovery: string
      readonly duration: string
      readonly shells: string
      readonly research: string
    }
    readonly messages: { readonly [Key in ExpeditionMessage["kind"]]: string }
    readonly progress: { readonly [Key in ExpeditionProgressLabelKey]: string }
  }
  readonly aquarium: {
    readonly title: string
    readonly tankGrowth: string
    readonly upgradeAction: string
    readonly decorationTitle: string
    readonly decorationDetail: string
    readonly decorationsPassive: string
    readonly localEventsTitle: string
    readonly localEventsDetail: string
    readonly milestonesTitle: string
    readonly milestonesDetail: string
    readonly owned: string
    readonly notOwned: string
    readonly placeSlot: string
    readonly removeSlot: string
    readonly purchase: string
    readonly reward: string
    readonly claim: string
    readonly claimed: string
    readonly ready: string
    readonly progressing: string
    readonly locked: string
    readonly messages: { readonly [Key in AquariumMessageKey]: string }
  }
  readonly catsPanel: {
    readonly title: string
    readonly explorersTitle: string
    readonly explorersDetail: string
    readonly notRecruited: string
    readonly levelLabel: string
    readonly affectionLabel: string
    readonly trainAction: string
    readonly maxLevel: string
  }
  readonly equipmentPanel: {
    readonly title: string
    readonly gearTitle: string
    readonly gearDetail: string
    readonly notOwned: string
    readonly nextBonus: string
    readonly costLabel: string
    readonly upgradeLabel: string
    readonly notEnoughShells: string
    readonly maxLevel: string
  }
  readonly dex: {
    readonly title: string
    readonly marineFriendsTitle: string
    readonly discoveredSuffix: string
    readonly undiscovered: string
    readonly revealHint: string
  }
  readonly modal: {
    readonly offlineTitle: string
    readonly offlineCopyPrefix: string
    readonly offlineCopyMiddle: string
    readonly offlineCopySuffix: string
    readonly collect: string
    readonly keepExploring: string
    readonly openDex: string
  }
  readonly floating: {
    readonly newCreature: string
  }
  readonly scenes: {
    readonly bootTitle: string
    readonly preload: string
    readonly chooseBiome: string
    readonly expeditionChart: string
    readonly aquariumLevelPrefix: string
    readonly oceanAt: string
    readonly oceanSeparator: string
  }
  readonly sync: {
    readonly summary: string
    readonly emailPlaceholder: string
    readonly passwordPlaceholder: string
    readonly login: string
    readonly register: string
    readonly logout: string
    readonly sync: string
    readonly offline: string
    readonly loggedInPrefix: string
    readonly source: { readonly local: string; readonly remote: string }
    readonly statuses: { readonly [Key in Exclude<SyncDebugStatus["kind"], "raw" | "syncedFrom">]: string }
  }
  readonly catBonusTypes: { readonly [Key in CatBonusType]: string }
  readonly creatureRarities: { readonly [Key in CreatureRarity]: string }
  readonly cats: { readonly [Key in CatKey]: CatText }
  readonly equipment: { readonly [Key in EquipmentKey]: DescribedText }
  readonly biomes: { readonly [Key in BiomeKey]: NamedText }
  readonly creatures: { readonly [Key in CreatureKey]: DescribedText }
  readonly decorations: { readonly [Key in DecorationKey]: NamedText }
  readonly decorationSlots: { readonly [Key in DecorationSlotKey]: string }
  readonly milestones: { readonly [Key in MilestoneKey]: NamedText }
  readonly localEvents: { readonly [Key in EventKey]: NamedText }
}
