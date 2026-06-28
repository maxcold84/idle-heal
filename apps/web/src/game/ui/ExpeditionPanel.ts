import { biomes, type BiomeKey } from "../data/biomes"
import { cats, type CatKey } from "../data/cats"
import { equipment, type EquipmentKey } from "../data/equipment"
import {
  formatDuration,
  formatExpeditionMessage,
  formatNumber,
  getBiomeText,
  getCatText,
  getEquipmentText,
  getTranslations,
  type ExpeditionMessage,
} from "../i18n"
import type { GameStore } from "../stores/gameStore"
import type { AudioSystem } from "../systems/AudioSystem"
import type { ExpeditionSystem } from "../systems/ExpeditionSystem"
import { calculateExpeditionPreview } from "../systems/ExpeditionPlanning"
import type { FloatingTextLayer } from "./FloatingTextLayer"
import {
  appendSectionTitle,
  clearElement,
  createActionButton,
  createChoiceButton,
  createElement,
  setElementVisible,
} from "./dom"

export class ExpeditionPanel {
  public readonly root = createElement("section", "panel")
  private selectedCatKey: CatKey = "naro"
  private selectedBiomeKey: BiomeKey = "shallow-coral-reef"
  private selectedEquipmentKeys: readonly EquipmentKey[] = ["beginner-diving-suit", "small-oxygen-tank"]
  private message: ExpeditionMessage = { kind: "chooseLoadout" }

  public constructor(
    parent: HTMLElement,
    private readonly store: GameStore,
    private readonly expeditionSystem: ExpeditionSystem,
    private readonly audioSystem: AudioSystem,
    private readonly feedbackLayer: FloatingTextLayer,
  ) {
    parent.append(this.root)
    this.root.setAttribute("aria-labelledby", "expedition-panel-title")
    this.store.subscribe(() => this.render())
  }

  public setVisible(visible: boolean): void {
    setElementVisible(this.root, visible)
  }

  public render(): void {
    const state = this.store.getState()
    const text = getTranslations(state.language)
    clearElement(this.root)
    const heading = createElement("h1", "", text.expedition.title)
    heading.id = "expedition-panel-title"
    this.root.append(
      heading,
      createElement("p", "", formatExpeditionMessage(state.language, this.message)),
    )

    const active = state.activeExpedition
    if (active !== null) {
      this.renderActiveExpedition()
      return
    }

    this.renderCatChoices()
    this.renderBiomeChoices()
    this.renderEquipmentChoices()
    this.renderPreview()
    const actions = createElement("div", "panel__actions")
    actions.append(
      createActionButton({
        label: text.expedition.startAction,
        primary: true,
        onClick: () => this.startExpedition(),
      }),
    )
    this.root.append(actions)
  }

  private renderActiveExpedition(): void {
    const text = getTranslations(this.store.getState().language)
    const progress = this.expeditionSystem.getActiveExpeditionProgress()
    const notice = createElement(
      "div",
      progress?.ready === true ? "notice" : "notice notice--warning",
      progress?.ready === true ? text.expedition.activeReady : text.expedition.activeUnderway,
    )
    this.root.append(notice)
    const actions = createElement("div", "panel__actions")
    actions.append(
      createActionButton({
        label: text.expedition.completeAction,
        primary: true,
        disabled: progress?.ready !== true,
        onClick: () => this.completeExpedition(),
      }),
    )
    this.root.append(actions)
  }

  private renderCatChoices(): void {
    const state = this.store.getState()
    const text = getTranslations(state.language)
    appendSectionTitle(this.root, text.expedition.sections.catsTitle, text.expedition.sections.catsDetail)
    const grid = createElement("div", "panel__grid")
    cats.forEach((cat) => {
      const catText = getCatText(state.language, cat.key)
      grid.append(
        createChoiceButton({
          title: `${catText.name}, ${catText.title}`,
          detail: `${catText.job} - ${text.catBonusTypes[cat.bonusType]} ${text.stats.bonus}`,
          selected: this.selectedCatKey === cat.key,
          onClick: () => {
            this.selectedCatKey = cat.key
            this.render()
          },
        }),
      )
    })
    this.root.append(grid)
  }

  private renderBiomeChoices(): void {
    const state = this.store.getState()
    const text = getTranslations(state.language)
    appendSectionTitle(this.root, text.expedition.sections.biomesTitle, text.expedition.sections.biomesDetail)
    const grid = createElement("div", "panel__grid")
    biomes.forEach((biome) => {
      const biomeText = getBiomeText(state.language, biome.key)
      grid.append(
        createChoiceButton({
          title: biomeText.name,
          detail: `${text.stats.depth} ${biome.depthRequired} / ${text.stats.oxygen} ${
            biome.oxygenRequired
          } / ${formatDuration(state.language, biome.baseDurationSeconds)}`,
          selected: this.selectedBiomeKey === biome.key,
          onClick: () => {
            this.selectedBiomeKey = biome.key
            this.render()
          },
        }),
      )
    })
    this.root.append(grid)
  }

  private renderEquipmentChoices(): void {
    const state = this.store.getState()
    const text = getTranslations(state.language)
    appendSectionTitle(this.root, text.expedition.sections.equipmentTitle, text.expedition.sections.equipmentDetail)
    const grid = createElement("div", "panel__grid")
    equipment.forEach((item) => {
      const selected = this.selectedEquipmentKeys.includes(item.key)
      const itemText = getEquipmentText(state.language, item.key)
      grid.append(
        createChoiceButton({
          title: itemText.name,
          detail: itemText.description,
          selected,
          onClick: () => {
            this.toggleEquipment(item.key)
            this.render()
          },
        }),
      )
    })
    this.root.append(grid)
  }

  private renderPreview(): void {
    const state = this.store.getState()
    const text = getTranslations(state.language)
    const equipmentKeys = this.getOwnedSelectedEquipmentKeys()
    const preview = calculateExpeditionPreview({
      state,
      catKey: this.selectedCatKey,
      biomeKey: this.selectedBiomeKey,
      equipmentKeys,
    })
    const previewRoot = createElement("div", "notice expedition-preview")
    const title = createElement("strong", "expedition-preview__title", text.expedition.preview.title)
    const grid = createElement("dl", "expedition-preview__grid")
    grid.append(
      this.createPreviewRow(
        text.expedition.preview.depthOxygen,
        `${text.stats.depth} ${preview.effectiveDepth} / ${text.stats.oxygen} ${preview.effectiveOxygen}`,
      ),
      this.createPreviewRow(
        text.expedition.preview.discovery,
        `${Math.round(preview.discoveryChance * 100)}%`,
      ),
      this.createPreviewRow(
        text.expedition.preview.duration,
        formatDuration(state.language, preview.durationSeconds),
      ),
      this.createPreviewRow(
        text.expedition.preview.shells,
        formatNumber(state.language, preview.shellReward),
      ),
      this.createPreviewRow(
        text.expedition.preview.research,
        formatNumber(state.language, preview.researchReward),
      ),
    )
    previewRoot.append(title, grid)
    this.root.append(previewRoot)
  }

  private createPreviewRow(label: string, value: string): HTMLElement {
    const row = createElement("div", "expedition-preview__row")
    row.append(createElement("dt", "", `${label} `), createElement("dd", "", value))
    return row
  }

  private toggleEquipment(key: EquipmentKey): void {
    this.selectedEquipmentKeys = this.selectedEquipmentKeys.includes(key)
      ? this.selectedEquipmentKeys.filter((candidate) => candidate !== key)
      : [...this.selectedEquipmentKeys, key]
  }

  private startExpedition(): void {
    const result = this.expeditionSystem.startExpedition({
      catKey: this.selectedCatKey,
      biomeKey: this.selectedBiomeKey,
      equipmentKeys: this.getOwnedSelectedEquipmentKeys(),
    })
    this.message = result.message
    if (result.kind === "ok") {
      this.audioSystem.playBubble()
    }
    this.render()
  }

  private completeExpedition(): void {
    const result = this.expeditionSystem.completeExpedition()
    this.message = result.message
    if (result.kind === "completed") {
      this.feedbackLayer.showReward(result.reward, this.store.getState().language)
      this.audioSystem.playClaim()
      if (result.reward.discoveredCreatureKey !== null) {
        this.audioSystem.playDiscovery()
        this.store.setState((state) => ({
          ...state,
          discoveryModalCreatureKey: result.reward.discoveredCreatureKey,
        }))
      }
    }
    this.render()
  }

  private getOwnedSelectedEquipmentKeys(): readonly EquipmentKey[] {
    const ownedEquipmentKeys = this.store.getState().ownedEquipmentKeys
    return this.selectedEquipmentKeys.filter((key) => ownedEquipmentKeys.includes(key))
  }
}
