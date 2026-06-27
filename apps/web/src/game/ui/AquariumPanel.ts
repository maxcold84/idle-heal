import {
  formatNumber,
  getTranslations,
  type AquariumMessageKey,
} from "../i18n"
import type { GameStore } from "../stores/gameStore"
import type { AquariumSystem } from "../systems/AquariumSystem"
import {
  appendSectionTitle,
  clearElement,
  createActionButton,
  createElement,
  setElementVisible,
} from "./dom"

export class AquariumPanel {
  public readonly root = createElement("section", "panel")
  private message: AquariumMessageKey = "passiveIncome"

  public constructor(
    parent: HTMLElement,
    private readonly store: GameStore,
    private readonly aquariumSystem: AquariumSystem,
  ) {
    parent.append(this.root)
    this.store.subscribe(() => this.render())
  }

  public setVisible(visible: boolean): void {
    setElementVisible(this.root, visible)
  }

  private render(): void {
    const state = this.store.getState()
    const text = getTranslations(state.language)
    const cost = this.aquariumSystem.calculateUpgradeCost(state.aquariumLevel)
    clearElement(this.root)
    this.root.append(createElement("h1", "", text.aquarium.title))
    appendSectionTitle(this.root, text.aquarium.tankGrowth, text.aquarium.messages[this.message])
    this.root.append(
      createElement(
        "div",
        "notice",
        `${text.stats.level} ${state.aquariumLevel} / ${this.aquariumSystem
          .getAquariumShellsPerSecond(state)
          .toFixed(2)} ${text.units.shellsPerSecond}`,
      ),
    )
    const actions = createElement("div", "panel__actions")
    actions.append(
      createActionButton({
        label: `${text.aquarium.upgradeAction} / ${formatNumber(state.language, cost)} ${
          text.units.shells
        }`,
        primary: true,
        disabled: state.shellCoins < cost,
        onClick: () => this.upgrade(),
      }),
    )
    this.root.append(actions)
  }

  private upgrade(): void {
    this.message = this.aquariumSystem.upgradeAquarium() ? "upgraded" : "notEnoughShells"
    this.render()
  }
}
