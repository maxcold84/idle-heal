import type { BiomeKey } from "./data/biomes"
import type { CatKey } from "./data/cats"
import type { MilestoneKey } from "./data/collectionMilestones"
import type { CreatureKey } from "./data/creatures"
import type { DecorationKey, DecorationSlotKey } from "./data/decorations"
import type { EquipmentKey } from "./data/equipment"
import type { EventKey } from "./data/localEvents"
import { translations } from "./i18nCatalog"
import type {
  CatText,
  DescribedText,
  ExpeditionMessage,
  LanguageCode,
  NamedText,
  SyncDebugStatus,
  TranslationSet,
} from "./i18nTypes"

export { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from "./i18nTypes"
export type {
  AquariumMessageKey,
  CatText,
  DescribedText,
  ExpeditionMessage,
  ExpeditionProgressLabelKey,
  LanguageCode,
  NamedText,
  SyncDebugStatus,
  TranslationSet,
} from "./i18nTypes"

export function isLanguageCode(value: string): value is LanguageCode {
  return value === "ko" || value === "en"
}

export function getTranslations(language: LanguageCode): TranslationSet {
  return translations[language]
}

export function formatNumber(language: LanguageCode, value: number): string {
  return new Intl.NumberFormat(getTranslations(language).locale).format(value)
}

export function formatDuration(language: LanguageCode, totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.ceil(totalSeconds))
  const minutes = Math.floor(safeSeconds / 60)
  const seconds = safeSeconds % 60
  const units = getTranslations(language).units
  if (minutes === 0) {
    return `${seconds}${units.secondShort}`
  }
  return `${minutes}${units.minuteShort} ${seconds.toString().padStart(2, "0")}${units.secondShort}`
}

export function formatOfflineRewardCopy(
  language: LanguageCode,
  shellCoins: number,
  secondsAway: number,
): string {
  const text = getTranslations(language)
  const shellText = formatNumber(language, shellCoins)
  const durationText = formatDuration(language, secondsAway)
  if (language === "ko") {
    return `수족관이 ${durationText} 동안 조개 ${shellText}개를 만들었어요.`
  }
  return `Your aquarium produced ${shellText} ${text.units.shells} over ${durationText}.`
}

export function formatExpeditionMessage(
  language: LanguageCode,
  message: ExpeditionMessage,
): string {
  const text = getTranslations(language).expedition.messages
  switch (message.kind) {
    case "catStarted":
      return `${getCatText(language, message.catKey).name} ${text.catStarted}`
    case "needDepth":
      return `${text.needDepth} ${message.required}. ${getCurrentLabel(language)} ${message.current}.`
    case "needOxygen":
      return `${text.needOxygen} ${message.required}. ${getCurrentLabel(language)} ${message.current}.`
    case "chooseLoadout":
    case "completeCurrentFirst":
    case "catNotRecruited":
    case "noActiveExpedition":
    case "expeditionInProgress":
    case "requirementsMet":
    case "completeNoDiscovery":
    case "completeWithDiscovery":
      return text[message.kind]
  }
  const exhausted: never = message
  return exhausted
}

export function formatSyncStatus(language: LanguageCode, status: SyncDebugStatus): string {
  const sync = getTranslations(language).sync
  switch (status.kind) {
    case "raw":
      return status.message
    case "syncedFrom":
      return language === "ko"
        ? `${sync.source[status.source]} 저장과 동기화했어요.`
        : `Synced from ${sync.source[status.source]}.`
    case "localReady":
    case "working":
    case "accountReady":
    case "loggedOut":
    case "savedToCloud":
    case "loadedCloudSave":
    case "mergedCloseSaves":
      return sync.statuses[status.kind]
  }
  const exhausted: never = status
  return exhausted
}

export function getCatText(language: LanguageCode, key: CatKey): CatText {
  return getTranslations(language).cats[key]
}

export function getEquipmentText(language: LanguageCode, key: EquipmentKey): DescribedText {
  return getTranslations(language).equipment[key]
}

export function getBiomeText(language: LanguageCode, key: BiomeKey): NamedText {
  return getTranslations(language).biomes[key]
}

export function getCreatureText(language: LanguageCode, key: CreatureKey): DescribedText {
  return getTranslations(language).creatures[key]
}

export function getDecorationText(language: LanguageCode, key: DecorationKey): NamedText {
  return getTranslations(language).decorations[key]
}

export function getDecorationSlotText(language: LanguageCode, key: DecorationSlotKey): string {
  return getTranslations(language).decorationSlots[key]
}

export function getMilestoneText(language: LanguageCode, key: MilestoneKey): NamedText {
  return getTranslations(language).milestones[key]
}

export function getLocalEventText(language: LanguageCode, key: EventKey): NamedText {
  return getTranslations(language).localEvents[key]
}

function getCurrentLabel(language: LanguageCode): string {
  return language === "ko" ? "현재" : "Current"
}
