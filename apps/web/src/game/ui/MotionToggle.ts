import { getTranslations } from "../i18n"
import type { GameStore } from "../stores/gameStore"
import { createElement } from "./dom"

export class MotionToggle {
  private readonly button = createElement("button", "motion-toggle")
  private readonly systemReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")

  public constructor(parent: HTMLElement, private readonly store: GameStore) {
    this.button.type = "button"
    this.button.addEventListener("click", () => this.toggle())
    parent.append(this.button)
    this.store.subscribe(() => this.render())
    this.systemReducedMotion.addEventListener("change", () => this.render())
  }

  private render(): void {
    const state = this.store.getState()
    const reducedMotion = state.reducedMotion || this.systemReducedMotion.matches
    const text = getTranslations(state.language).controls
    document.documentElement.classList.toggle("motion-reduced", reducedMotion)
    this.button.textContent = reducedMotion ? text.motionCalm : text.motionGentle
    this.button.setAttribute("aria-pressed", reducedMotion ? "true" : "false")
    this.button.setAttribute(
      "aria-label",
      reducedMotion ? text.useGentleMotion : text.useReducedMotion,
    )
  }

  private toggle(): void {
    this.store.setState((state) => ({ ...state, reducedMotion: !state.reducedMotion }))
  }
}
