import { cats } from "../data/cats"
import { formatNumber, getCatText, getTranslations } from "../i18n"
import { CatProgressSystem } from "../systems/CatProgressSystem"
import type { GameStore } from "../stores/gameStore"
import {
  appendSectionTitle,
  clearElement,
  createActionButton,
  createChoiceButton,
  createElement,
  setElementVisible,
} from "./dom"

export class CatCollectionPanel {
  public readonly root = createElement("section", "panel")
  private readonly catProgressSystem: CatProgressSystem

  public constructor(parent: HTMLElement, private readonly store: GameStore) {
    this.catProgressSystem = new CatProgressSystem(store)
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
    this.root.append(createElement("h1", "", text.catsPanel.title))
    appendSectionTitle(this.root, text.catsPanel.explorersTitle, text.catsPanel.explorersDetail)
    const grid = createElement("div", "panel__grid")
    const owned = state.ownedCatKeys
    cats.forEach((cat) => {
      const catText = getCatText(state.language, cat.key)
      const progress = this.catProgressSystem.getProgress(cat.key)
      const bonus = this.catProgressSystem.getEffectiveBonus(cat.key)
      const trainingCost = this.catProgressSystem.getTrainingCost(cat.key)
      const isOwned = owned.includes(cat.key)
      const atLevelCap = progress.level >= 10
      const canAfford = state.researchPoints >= trainingCost
      const costText = Number.isFinite(trainingCost)
        ? `${formatNumber(state.language, trainingCost)} ${text.units.research}`
        : text.catsPanel.maxLevel
      const row = createElement("div", "panel__stack")
      const bonusText = `${text.catBonusTypes[bonus.bonusType]} ${text.stats.bonus} ${formatNumber(
        state.language,
        bonus.totalBonus,
      )}`
      grid.append(
        row,
      )
      row.append(
        createChoiceButton({
          title: `${catText.name} / ${text.catsPanel.levelLabel} ${progress.level}`,
          detail: isOwned
            ? `${catText.job} - ${catText.title} / ${text.catsPanel.affectionLabel} ${progress.affection}/100 / ${bonusText}`
            : text.catsPanel.notRecruited,
          selected: isOwned,
          onClick: () => {},
        }),
      )
      const actionRow = createElement("div", "panel__actions")
      actionRow.append(
        createActionButton({
          label: `${text.catsPanel.trainAction} ${catText.name} / ${costText}`,
          primary: true,
          disabled: !isOwned || atLevelCap || !canAfford,
          onClick: () => {
            this.catProgressSystem.trainCat(cat.key)
          },
        }),
      )
      row.append(actionRow)
    })
    this.root.append(grid)
  }
}
