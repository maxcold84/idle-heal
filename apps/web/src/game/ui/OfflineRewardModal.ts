import { formatOfflineRewardCopy, getTranslations } from "../i18n"
import type { GameStore } from "../stores/gameStore"
import { clearElement, createActionButton, createElement } from "./dom"

export class OfflineRewardModal {
  private readonly root = createElement("div", "offline-modal")

  public constructor(parent: HTMLElement, private readonly store: GameStore) {
    parent.append(this.root)
    this.store.subscribe(() => this.render())
  }

  private render(): void {
    const state = this.store.getState()
    const reward = state.offlineReward
    clearElement(this.root)
    this.root.hidden = reward === null
    if (reward === null) {
      return
    }

    const text = getTranslations(state.language)
    const card = createElement("div", "offline-modal__card")
    card.append(
      createElement("h1", "", text.modal.offlineTitle),
      createElement(
        "p",
        "",
        formatOfflineRewardCopy(state.language, reward.shellCoins, reward.secondsAway),
      ),
      createActionButton({
        label: text.modal.collect,
        primary: true,
        onClick: () => {
          this.store.setState((state) => ({ ...state, offlineReward: null }))
        },
      }),
    )
    this.root.append(card)
  }
}
