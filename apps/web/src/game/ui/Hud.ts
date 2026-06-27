import { formatDuration, formatNumber, getTranslations } from "../i18n"
import type { GameStore } from "../stores/gameStore"
import type { ExpeditionSystem } from "../systems/ExpeditionSystem"
import { createElement } from "./dom"

type HudStat = {
  readonly root: HTMLElement
  readonly label: HTMLElement
  readonly value: HTMLElement
}

export class Hud {
  private readonly root = createElement("div", "hud")
  private readonly shell = this.createStat()
  private readonly research = this.createStat()
  private readonly aquarium = this.createStat()
  private readonly expedition = this.createStat()

  public constructor(
    parent: HTMLElement,
    private readonly store: GameStore,
    private readonly expeditionSystem: ExpeditionSystem,
  ) {
    this.root.append(this.shell.root, this.research.root, this.aquarium.root, this.expedition.root)
    parent.append(this.root)
    this.store.subscribe(() => this.render())
  }

  public render(): void {
    const state = this.store.getState()
    const text = getTranslations(state.language)
    this.shell.label.textContent = text.hud.shells
    this.research.label.textContent = text.hud.research
    this.aquarium.label.textContent = text.hud.aquarium
    this.expedition.label.textContent = text.hud.expedition
    this.shell.value.textContent = formatNumber(state.language, state.shellCoins)
    this.research.value.textContent = formatNumber(state.language, state.researchPoints)
    this.aquarium.value.textContent = `${text.hud.levelPrefix} ${state.aquariumLevel}`
    const progress = this.expeditionSystem.getActiveExpeditionProgress()
    this.expedition.value.textContent =
      progress === null
        ? text.hud.idle
        : `${text.expedition.progress[progress.labelKey]} ${formatDuration(
            state.language,
            progress.remainingSeconds,
          )}`
  }

  private createStat(): HudStat {
    const root = createElement("div", "hud__item")
    const labelElement = createElement("span", "hud__label")
    const value = createElement("span", "hud__value", "")
    root.append(labelElement, value)
    return { root, label: labelElement, value }
  }
}
