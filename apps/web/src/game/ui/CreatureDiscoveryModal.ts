import { getCreature } from "../data/creatures"
import { getCreatureText, getTranslations } from "../i18n"
import type { GameStore } from "../stores/gameStore"
import type { AudioSystem } from "../systems/AudioSystem"
import { appendCollectionMilestoneSection } from "./CollectionMilestoneSection"
import { clearElement, createActionButton, createElement } from "./dom"

export class CreatureDiscoveryModal {
  private readonly root = createElement("div", "discovery-modal")

  public constructor(
    parent: HTMLElement,
    private readonly store: GameStore,
    private readonly audioSystem: AudioSystem | null = null,
  ) {
    parent.append(this.root)
    this.store.subscribe(() => this.render())
  }

  private render(): void {
    const state = this.store.getState()
    const creatureKey = state.discoveryModalCreatureKey
    clearElement(this.root)
    this.root.hidden = creatureKey === null
    if (creatureKey === null) {
      return
    }

    const creature = getCreature(creatureKey)
    const text = getTranslations(state.language)
    const creatureText = getCreatureText(state.language, creatureKey)
    const card = createElement("section", "discovery-modal__card")
    card.setAttribute("role", "dialog")
    card.setAttribute("aria-modal", "true")
    card.setAttribute("aria-labelledby", "discovery-modal-title")

    const title = createElement("h1", "", creatureText.name)
    title.id = "discovery-modal-title"
    const badge = createElement("div", "discovery-modal__badge", text.creatureRarities[creature.rarity])
    const copy = createElement("p", "", creatureText.description)
    const creatureMark = createElement("div", "discovery-modal__mark")
    creatureMark.style.setProperty("--creature-color", `#${creature.color.toString(16).padStart(6, "0")}`)

    const actions = createElement("div", "action-row")
    actions.append(
      createActionButton({
        label: text.modal.keepExploring,
        onClick: () => this.dismiss(),
      }),
      createActionButton({
        label: text.modal.openDex,
        primary: true,
        onClick: () => this.openDex(),
      }),
    )

    card.append(creatureMark, badge, title, copy)
    appendCollectionMilestoneSection(card, this.store, this.audioSystem)
    card.append(actions)
    this.root.append(card)
  }

  private dismiss(): void {
    this.store.setState((state) => ({ ...state, discoveryModalCreatureKey: null }))
  }

  private openDex(): void {
    this.store.setState((state) => ({
      ...state,
      discoveryModalCreatureKey: null,
      selectedMenu: "dex",
    }))
  }
}
