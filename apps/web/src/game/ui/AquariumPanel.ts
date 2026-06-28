import {
  DECORATION_SLOT_KEYS,
  decorations,
  type DecorationKey,
  type DecorationPlacement,
  type DecorationSlotKey,
} from "../data/decorations"
import type { EventKey } from "../data/localEvents"
import {
  appendSectionTitle,
  clearElement,
  createActionButton,
  createChoiceButton,
  createElement,
  setElementVisible,
} from "./dom"
import {
  formatNumber,
  getDecorationSlotText,
  getDecorationText,
  getTranslations,
  type AquariumMessageKey,
} from "../i18n"
import type { GameStore } from "../stores/gameStore"
import type { AudioSystem } from "../systems/AudioSystem"
import type { AquariumSystem } from "../systems/AquariumSystem"
import { ExpeditionSystem } from "../systems/ExpeditionSystem"
import { appendLocalEventSection } from "./AquariumLocalEventSection"
import { appendCollectionMilestoneSection } from "./CollectionMilestoneSection"

export class AquariumPanel {
  public readonly root = createElement("section", "panel panel--aquarium")
  private message: AquariumMessageKey = "passiveIncome"

  public constructor(
    parent: HTMLElement,
    private readonly store: GameStore,
    private readonly aquariumSystem: AquariumSystem,
    private readonly expeditionSystem: ExpeditionSystem,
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
    const upgradeCost = this.aquariumSystem.calculateUpgradeCost(state.aquariumLevel)

    clearElement(this.root)
    this.root.append(createElement("h1", "", text.aquarium.title))
    appendSectionTitle(this.root, text.aquarium.tankGrowth, text.aquarium.messages[this.message])

    this.root.append(
      createElement(
        "div",
        "notice",
        `${text.stats.level} ${state.aquariumLevel} / ${formatNumber(
          state.language,
          this.aquariumSystem.getAquariumShellsPerSecond(state),
        )} ${text.units.shellsPerSecond}`,
      ),
    )

    this.renderDecorationSection(text)
    this.renderLocalEventSection()
    appendCollectionMilestoneSection(this.root, this.store, this.audioSystem)

    const actions = createElement("div", "panel__actions")
    actions.append(
      createActionButton({
        label: `${text.aquarium.upgradeAction} / ${formatNumber(state.language, upgradeCost)} ${text.units.shells}`,
        primary: true,
        disabled: state.shellCoins < upgradeCost,
        onClick: () => this.upgrade(),
      }),
    )
    this.root.append(actions)
  }

  private renderDecorationSection(text: ReturnType<typeof getTranslations>): void {
    const state = this.store.getState()
    this.root.append(createElement("h2", "", text.aquarium.decorationTitle))
    this.root.append(createElement("p", "", text.aquarium.decorationDetail))
    const grid = createElement("div", "panel__grid")

    decorations.forEach((decoration) => {
      const owned = state.ownedDecorationKeys.includes(decoration.key)
      const currentSlot = this.getPlacedSlot(state.placedDecorations, decoration.key)
      const row = createElement("div", "panel__stack")
      const decorationText = getDecorationText(state.language, decoration.key)
      const title = `${decorationText.name} · ${text.aquarium.decorationsPassive} ${decoration.passiveShellsPerSecond.toFixed(2)}`
      const slots = decoration.allowedSlots
        .map((slot) => getDecorationSlotText(state.language, slot))
        .join(", ")
      const detail = `${owned ? text.aquarium.owned : text.aquarium.notOwned} / ${slots}`
      row.append(
        createChoiceButton({
          title,
          detail,
          selected: owned,
          onClick: () => {},
        }),
      )

      const actionRow = createElement("div", "panel__actions progression-action-grid")
      if (owned) {
        DECORATION_SLOT_KEYS.forEach((slot) => {
          const allowedSlots: readonly DecorationSlotKey[] = decoration.allowedSlots
          const disabled = !allowedSlots.includes(slot)
          const slotText = getDecorationSlotText(state.language, slot)
          const label =
            currentSlot === slot
              ? `${text.aquarium.removeSlot}: ${slotText}`
              : `${text.aquarium.placeSlot}: ${slotText}`

          actionRow.append(
            createActionButton({
              label,
              primary: true,
              disabled,
              onClick: () => {
                if (currentSlot === slot) {
                  this.removeDecoration(slot)
                  return
                }
                this.placeDecoration(slot, decoration.key)
              },
            }),
          )
        })
      } else {
        actionRow.append(
          createActionButton({
            label: `${text.aquarium.purchase} / ${formatNumber(
              state.language,
              decoration.costShells,
            )} ${text.units.shells}`,
            primary: true,
            disabled: state.shellCoins < decoration.costShells,
            onClick: () => this.purchaseDecoration(decoration.key),
          }),
        )
      }
      row.append(actionRow)
      grid.append(row)
    })
    this.root.append(grid)
  }

  private renderLocalEventSection(): void {
    appendLocalEventSection({
      parent: this.root,
      store: this.store,
      events: this.expeditionSystem.getLocalEventCards(),
      claimEvent: (eventKey) => this.claimLocalEvent(eventKey),
    })
  }

  private purchaseDecoration(decorationKey: DecorationKey): void {
    const success = this.aquariumSystem.purchaseDecoration(decorationKey)
    this.message = success ? "upgraded" : "notEnoughShells"
    this.render()
  }

  private placeDecoration(slot: DecorationSlotKey, decorationKey: DecorationKey): void {
    const success = this.aquariumSystem.placeDecoration(slot, decorationKey)
    this.message = success ? "upgraded" : "notEnoughShells"
    if (success) {
      this.audioSystem?.playDecorationPlacement()
    }
    this.render()
  }

  private removeDecoration(slot: DecorationSlotKey): void {
    const success = this.aquariumSystem.removeDecoration(slot)
    this.message = success ? "upgraded" : "notEnoughShells"
    this.render()
  }

  private claimLocalEvent(eventKey: EventKey): void {
    const success = this.expeditionSystem.claimLocalEvent(eventKey)
    this.message = success ? "upgraded" : "notEnoughShells"
    if (success) {
      this.audioSystem?.playEventClaim()
    }
    this.render()
  }

  private upgrade(): void {
    const success = this.aquariumSystem.upgradeAquarium()
    this.message = success ? "upgraded" : "notEnoughShells"
    if (success) {
      this.audioSystem?.playUpgrade()
    }
    this.render()
  }

  private getPlacedSlot(
    placed: readonly DecorationPlacement[],
    decorationKey: DecorationKey,
  ): DecorationSlotKey | null {
    const match = placed.find((placement) => placement.decorationKey === decorationKey)
    return match?.slot ?? null
  }
}
