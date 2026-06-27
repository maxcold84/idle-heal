import { getTranslations } from "../i18n"
import type { GameMenuKey, GameStore } from "../stores/gameStore"
import { GAME_MENU_KEYS } from "../stores/gameStore"
import { createElement, installButtonFeedback } from "./dom"

type BottomMenuButton = {
  readonly button: HTMLButtonElement
  readonly fullLabel: HTMLSpanElement
  readonly shortLabel: HTMLSpanElement
}

export class BottomMenu {
  private readonly root = createElement("nav", "bottom-menu")
  private readonly buttons = new Map<GameMenuKey, BottomMenuButton>()

  public constructor(parent: HTMLElement, private readonly store: GameStore) {
    GAME_MENU_KEYS.forEach((key) => {
      const button = createElement("button", "menu-button")
      const fullLabel = createElement("span", "menu-button__label menu-button__label--full")
      const shortLabel = createElement("span", "menu-button__label menu-button__label--short")
      button.type = "button"
      button.append(fullLabel, shortLabel)
      button.addEventListener("click", () => {
        this.store.setState((state) => ({ ...state, selectedMenu: key }))
      })
      installButtonFeedback(button)
      this.buttons.set(key, { button, fullLabel, shortLabel })
      this.root.append(button)
    })
    parent.append(this.root)
    this.store.subscribe((state) => this.render(state.selectedMenu))
  }

  private render(selectedMenu: GameMenuKey): void {
    const text = getTranslations(this.store.getState().language)
    this.root.setAttribute("aria-label", text.menuAriaLabel)
    this.buttons.forEach(({ button, fullLabel, shortLabel }, key) => {
      const fullText = text.menu[key]
      fullLabel.textContent = fullText
      shortLabel.textContent = text.menuShort[key]
      button.setAttribute("aria-label", fullText)
      button.setAttribute("aria-pressed", key === selectedMenu ? "true" : "false")
    })
  }
}
