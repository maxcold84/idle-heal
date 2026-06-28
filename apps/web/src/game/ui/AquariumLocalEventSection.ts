import type { EventKey } from "../data/localEvents"
import { formatNumber, getLocalEventText, getTranslations } from "../i18n"
import type { GameStore } from "../stores/gameStore"
import type { LocalEventCard } from "../systems/ExpeditionSystem"
import { createActionButton, createChoiceButton, createElement } from "./dom"

type LocalEventSectionInput = {
  readonly parent: HTMLElement
  readonly store: GameStore
  readonly events: readonly LocalEventCard[]
  readonly claimEvent: (eventKey: EventKey) => void
}

export function appendLocalEventSection(input: LocalEventSectionInput): void {
  const state = input.store.getState()
  const text = getTranslations(state.language)
  input.parent.append(createElement("h2", "", text.aquarium.localEventsTitle))
  input.parent.append(createElement("p", "", text.aquarium.localEventsDetail))
  const grid = createElement("div", "panel__grid")

  input.events.forEach((event) => {
    grid.append(renderLocalEventCard(input.store, event, input.claimEvent))
  })
  input.parent.append(grid)
}

function renderLocalEventCard(
  store: GameStore,
  event: LocalEventCard,
  claimEvent: (eventKey: EventKey) => void,
): HTMLDivElement {
  const state = store.getState()
  const text = getTranslations(state.language)
  const row = createElement("div", "panel__stack")
  const progressText = `${event.progress} / ${event.targetProgress}`

  row.append(
    createChoiceButton({
      title: getLocalEventText(state.language, event.key).name,
      detail: `${progressText} ${event.ready ? text.aquarium.ready : text.aquarium.progressing}`,
      selected: event.canClaim,
      onClick: () => {},
    }),
  )

  const actions = createElement("div", "panel__actions")
  const rewardText = `${text.units.shells} ${formatNumber(state.language, event.reward.shellCoins)} / ${
    text.units.research
  } ${formatNumber(state.language, event.reward.researchPoints)}`
  row.append(createElement("p", "", `${text.aquarium.reward}: ${rewardText}`))
  const label = event.canClaim
    ? `${text.aquarium.claim} / ${rewardText}`
    : event.claimed
      ? text.aquarium.claimed
      : text.aquarium.locked
  actions.append(
    createActionButton({
      label,
      primary: true,
      disabled: !event.canClaim,
      onClick: () => claimEvent(event.key),
    }),
  )
  row.append(actions)
  return row
}
