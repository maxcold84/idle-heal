import { formatNumber, getDecorationText, getMilestoneText, getTranslations } from "../i18n"
import type { GameStore } from "../stores/gameStore"
import type { AudioSystem } from "../systems/AudioSystem"
import { CollectionMilestoneSystem, type MilestoneCard } from "../systems/CollectionMilestoneSystem"
import { createActionButton, createChoiceButton, createElement } from "./dom"

export function appendCollectionMilestoneSection(
  parent: HTMLElement,
  store: GameStore,
  audioSystem: AudioSystem | null = null,
): void {
  const state = store.getState()
  const text = getTranslations(state.language)
  parent.append(createElement("h2", "", text.aquarium.milestonesTitle))
  parent.append(createElement("p", "", text.aquarium.milestonesDetail))

  const grid = createElement("div", "panel__grid")
  const milestoneSystem = new CollectionMilestoneSystem(store)
  milestoneSystem.getCards().forEach((milestone) => {
    grid.append(renderMilestoneCard(store, milestone, audioSystem))
  })
  parent.append(grid)
}

function renderMilestoneCard(
  store: GameStore,
  milestone: MilestoneCard,
  audioSystem: AudioSystem | null,
): HTMLDivElement {
  const state = store.getState()
  const text = getTranslations(state.language)
  const row = createElement("div", "panel__stack")
  const progressText = `${milestone.currentDiscoveries} / ${milestone.requiredDiscoveries}`
  const status = milestone.claimed
    ? text.aquarium.claimed
    : milestone.ready
      ? text.aquarium.ready
      : text.aquarium.progressing

  row.append(
    createChoiceButton({
      title: getMilestoneText(state.language, milestone.key).name,
      detail: `${progressText} ${status} / ${formatMilestoneReward(store, milestone)}`,
      selected: milestone.canClaim || milestone.claimed,
      onClick: () => {},
    }),
  )

  const actions = createElement("div", "panel__actions")
  actions.append(
    createActionButton({
      label: milestone.claimed
        ? text.aquarium.claimed
        : milestone.canClaim
          ? text.aquarium.claim
          : text.aquarium.locked,
      primary: milestone.canClaim,
      disabled: !milestone.canClaim,
      onClick: () => claimMilestone(store, milestone, audioSystem),
    }),
  )
  row.append(actions)
  return row
}

function claimMilestone(
  store: GameStore,
  milestone: MilestoneCard,
  audioSystem: AudioSystem | null,
): void {
  const success = new CollectionMilestoneSystem(store).claim(milestone.key)
  if (success) {
    audioSystem?.playMilestoneClaim()
  }
}

function formatMilestoneReward(store: GameStore, milestone: MilestoneCard): string {
  const state = store.getState()
  const text = getTranslations(state.language)
  const rewards = [
    `${formatNumber(state.language, milestone.reward.shellCoins)} ${text.units.shells}`,
    `${formatNumber(state.language, milestone.reward.researchPoints)} ${text.units.research}`,
  ]
  if (milestone.reward.decorationKey !== null) {
    rewards.push(getDecorationText(state.language, milestone.reward.decorationKey).name)
  }
  return rewards.join(" / ")
}
