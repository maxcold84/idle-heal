import { cats } from "../data/cats"
import { getCatText, getTranslations } from "../i18n"
import type { GameStore } from "../stores/gameStore"
import { appendSectionTitle, clearElement, createChoiceButton, createElement, setElementVisible } from "./dom"

export class CatCollectionPanel {
  public readonly root = createElement("section", "panel")

  public constructor(parent: HTMLElement, private readonly store: GameStore) {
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
      grid.append(
        createChoiceButton({
          title: `${catText.name} / ${text.hud.levelPrefix} ${cat.level}`,
          detail: owned.includes(cat.key)
            ? `${catText.job} - ${catText.title}`
            : text.catsPanel.notRecruited,
          selected: owned.includes(cat.key),
          onClick: () => {},
        }),
      )
    })
    this.root.append(grid)
  }
}
