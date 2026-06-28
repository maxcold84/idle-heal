import { equipment, type EquipmentKey } from "../data/equipment"
import { formatNumber, getEquipmentText, getTranslations } from "../i18n"
import type { GameStore } from "../stores/gameStore"
import type { AudioSystem } from "../systems/AudioSystem"
import { EquipmentUpgradeSystem } from "../systems/EquipmentUpgradeSystem"
import {
  appendSectionTitle,
  clearElement,
  createActionButton,
  createChoiceButton,
  createElement,
  setElementVisible,
} from "./dom"
import {
  clampProgressionLevel,
  canUpgradeEquipment,
  getEffectiveEquipmentDepthBonus,
  getEffectiveEquipmentDiscoveryBonus,
  getEffectiveEquipmentOxygenBonus,
  getEquipmentUpgradeCost,
} from "../data/progressionEconomy"
import type { LanguageCode } from "../i18n"

export class EquipmentPanel {
  public readonly root = createElement("section", "panel")
  private readonly equipmentUpgradeSystem: EquipmentUpgradeSystem

  public constructor(
    parent: HTMLElement,
    private readonly store: GameStore,
    private readonly audioSystem: AudioSystem | null = null,
  ) {
    this.equipmentUpgradeSystem = new EquipmentUpgradeSystem(store)
    parent.append(this.root)
    this.store.subscribe(() => this.render())
  }

  public setVisible(visible: boolean): void {
    setElementVisible(this.root, visible)
  }

  private render(): void {
    const state = this.store.getState()
    const text = getTranslations(state.language)
    clearElement(this.root)
    this.root.append(createElement("h1", "", text.equipmentPanel.title))
    appendSectionTitle(this.root, text.equipmentPanel.gearTitle, text.equipmentPanel.gearDetail)
    const owned = state.ownedEquipmentKeys
    const grid = createElement("div", "panel__grid")
    equipment.forEach((item) => {
      const itemText = getEquipmentText(state.language, item.key)
      const isOwned = owned.includes(item.key)
      const level = clampProgressionLevel(state.equipmentLevels[item.key])
      const cost = getEquipmentUpgradeCost(item.key, level)
      const upgradeStatus = getUpgradeStatus(item.key, level, isOwned, state.shellCoins)
      const canUseUpgradeAction = upgradeStatus === "available"
      const row = createElement("div", "panel__stack")
      row.append(
        createChoiceButton({
          title: `${itemText.name} / ${text.hud.levelPrefix} ${level}`,
          detail: isOwned
            ? `${itemText.description}`
            : text.equipmentPanel.notOwned,
          selected: isOwned,
          onClick: () => {},
        }),
      )
      row.append(
        createElement(
          "p",
          "panel__meta",
          `${text.equipmentPanel.nextBonus}: ${formatNextBonus(item.key, level, state.language)}`,
        ),
        createElement(
          "p",
          "panel__meta",
          `${text.equipmentPanel.costLabel}: ${formatUpgradeCost(cost, state.language)}`,
        ),
      )
      const actionRow = createElement("div", "panel__actions")
      actionRow.append(
        createActionButton({
          label: getUpgradeActionLabel(upgradeStatus, text.equipmentPanel),
          primary: true,
          disabled: !canUseUpgradeAction,
          onClick: () => this.upgrade(item.key),
        }),
      )
      row.append(actionRow)
      grid.append(row)
    })
    this.root.append(grid)
  }

  private upgrade(key: EquipmentKey): void {
    const success = this.equipmentUpgradeSystem.upgradeEquipment(key)
    if (success) {
      this.audioSystem?.playUpgrade()
    }
  }
}

type EquipmentUpgradeStatus = "available" | "notOwned" | "insufficientShells" | "maxLevel"

function getUpgradeStatus(
  key: EquipmentKey,
  level: number,
  isOwned: boolean,
  shellCoins: number,
): EquipmentUpgradeStatus {
  if (!isOwned) {
    return "notOwned"
  }
  if (!canUpgradeEquipment(level)) {
    return "maxLevel"
  }
  if (shellCoins < getEquipmentUpgradeCost(key, level)) {
    return "insufficientShells"
  }
  return "available"
}

function getUpgradeActionLabel(
  status: EquipmentUpgradeStatus,
  text: {
    readonly upgradeLabel: string
    readonly notOwned: string
    readonly notEnoughShells: string
    readonly maxLevel: string
  },
): string {
  switch (status) {
    case "available":
      return text.upgradeLabel
    case "notOwned":
      return text.notOwned
    case "insufficientShells":
      return text.notEnoughShells
    case "maxLevel":
      return text.maxLevel
  }
  const exhausted: never = status
  return exhausted
}

function formatUpgradeCost(cost: number, language: LanguageCode): string {
  const text = getTranslations(language)
  if (!Number.isFinite(cost)) {
    return text.equipmentPanel.maxLevel
  }
  return `${formatNumber(language, cost)} ${text.units.shells}`
}

function formatNextBonus(key: EquipmentKey, level: number, language: LanguageCode): string {
  const text = getTranslations(language)
  if (!canUpgradeEquipment(level)) {
    return text.equipmentPanel.maxLevel
  }

  const nextLevel = clampProgressionLevel(level + 1)
  if (key === "underwater-camera") {
    return `${capitalize(text.catBonusTypes.discovery)} +${formatPercentBonus(
      getEffectiveEquipmentDiscoveryBonus(key, nextLevel),
    )}`
  }

  if (key === "small-oxygen-tank") {
    return `${text.stats.oxygen} +${formatNumber(
      language,
      getEffectiveEquipmentOxygenBonus(key, nextLevel),
    )}`
  }

  return `${text.stats.depth} +${formatNumber(
    language,
    getEffectiveEquipmentDepthBonus(key, nextLevel),
  )} / ${text.stats.oxygen} +${formatNumber(language, getEffectiveEquipmentOxygenBonus(key, nextLevel))}`
}

function formatPercentBonus(value: number): string {
  return `${Math.round(value * 1_000) / 10}%`
}

function capitalize(value: string): string {
  const first = value.at(0)
  if (first === undefined) {
    return value
  }
  return `${first.toLocaleUpperCase()}${value.slice(1)}`
}
