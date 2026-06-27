import {
  getTranslations,
  isLanguageCode,
  SUPPORTED_LANGUAGES,
  type LanguageCode,
} from "../i18n"
import type { GameStore } from "../stores/gameStore"
import { createElement } from "./dom"

export class LanguageSelector {
  private readonly root = createElement("label", "language-selector")
  private readonly label = createElement("span", "language-selector__label")
  private readonly select = createElement("select", "language-selector__select")

  public constructor(parent: HTMLElement, private readonly store: GameStore) {
    SUPPORTED_LANGUAGES.forEach((language) => this.select.append(this.createOption(language)))
    this.select.addEventListener("change", () => this.changeLanguage())
    this.root.append(this.label, this.select)
    parent.append(this.root)
    this.store.subscribe(() => this.render())
  }

  private createOption(language: LanguageCode): HTMLOptionElement {
    const option = createElement("option", "", getTranslations(language).language.options[language])
    option.value = language
    return option
  }

  private render(): void {
    const language = this.store.getState().language
    const text = getTranslations(language).language
    this.label.textContent = text.label
    this.select.setAttribute("aria-label", text.ariaLabel)
    this.select.value = language
  }

  private changeLanguage(): void {
    const selectedLanguage = this.select.value
    if (!isLanguageCode(selectedLanguage)) {
      return
    }
    this.store.setState((state) => ({ ...state, language: selectedLanguage, updatedAt: Date.now() }))
  }
}
