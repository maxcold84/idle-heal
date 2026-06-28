import { creatures } from "../data/creatures"
import { getCreatureText, getTranslations } from "../i18n"
import type { GameStore } from "../stores/gameStore"
import type { AudioSystem } from "../systems/AudioSystem"
import { appendCollectionMilestoneSection } from "./CollectionMilestoneSection"
import { appendSectionTitle, clearElement, createChoiceButton, createElement, setElementVisible } from "./dom"

export class CreatureDexPanel {
  public readonly root = createElement("section", "panel")

  public constructor(
    parent: HTMLElement,
    private readonly store: GameStore,
    private readonly audioSystem: AudioSystem | null = null,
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
    const discovered = state.discoveredCreatureKeys
    clearElement(this.root)
    this.root.append(createElement("h1", "", text.dex.title))
    appendSectionTitle(
      this.root,
      text.dex.marineFriendsTitle,
      `${discovered.length}/${creatures.length} ${text.dex.discoveredSuffix}.`,
    )
    const grid = createElement("div", "panel__grid")
    creatures.forEach((creature) => {
      const found = discovered.includes(creature.key)
      const creatureText = getCreatureText(state.language, creature.key)
      grid.append(
        createChoiceButton({
          title: found ? creatureText.name : text.dex.undiscovered,
          detail: found
            ? `${text.creatureRarities[creature.rarity]} / ${creatureText.description}`
            : text.dex.revealHint,
          selected: found,
          onClick: () => {},
        }),
      )
    })
    this.root.append(grid)
    appendCollectionMilestoneSection(this.root, this.store, this.audioSystem)
  }
}
