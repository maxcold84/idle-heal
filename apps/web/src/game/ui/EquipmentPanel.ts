import { equipment } from "../data/equipment"
import { getEquipmentText, getTranslations } from "../i18n"
import type { GameStore } from "../stores/gameStore"
import { appendSectionTitle, clearElement, createChoiceButton, createElement, setElementVisible } from "./dom"

export class EquipmentPanel {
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
    this.root.append(createElement("h1", "", text.equipmentPanel.title))
    appendSectionTitle(this.root, text.equipmentPanel.gearTitle, text.equipmentPanel.gearDetail)
    const owned = state.ownedEquipmentKeys
    const grid = createElement("div", "panel__grid")
    equipment.forEach((item) => {
      const itemText = getEquipmentText(state.language, item.key)
      grid.append(
        createChoiceButton({
          title: itemText.name,
          detail: owned.includes(item.key) ? itemText.description : text.equipmentPanel.notOwned,
          selected: owned.includes(item.key),
          onClick: () => {},
        }),
      )
    })
    this.root.append(grid)
  }
}
