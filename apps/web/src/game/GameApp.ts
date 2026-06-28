import { Application } from "pixi.js"
import { AquariumScene } from "./scenes/AquariumScene"
import { BootScene } from "./scenes/BootScene"
import { CollectionScene } from "./scenes/CollectionScene"
import { ExpeditionScene } from "./scenes/ExpeditionScene"
import { OceanScene } from "./scenes/OceanScene"
import { PreloadScene } from "./scenes/PreloadScene"
import type { GameScene } from "./scenes/Scene"
import { gameStore, type GameMenuKey, type GameStore } from "./stores/gameStore"
import { AquariumSystem } from "./systems/AquariumSystem"
import { AudioSystem } from "./systems/AudioSystem"
import { DiscoverySystem } from "./systems/DiscoverySystem"
import { EconomySystem } from "./systems/EconomySystem"
import { ExpeditionSystem } from "./systems/ExpeditionSystem"
import { OfflineRewardSystem } from "./systems/OfflineRewardSystem"
import { SaveSystem } from "./systems/SaveSystem"
import { AquariumPanel } from "./ui/AquariumPanel"
import { BottomMenu } from "./ui/BottomMenu"
import { CatCollectionPanel } from "./ui/CatCollectionPanel"
import { CreatureDiscoveryModal } from "./ui/CreatureDiscoveryModal"
import { CreatureDexPanel } from "./ui/CreatureDexPanel"
import { EquipmentPanel } from "./ui/EquipmentPanel"
import { ExpeditionPanel } from "./ui/ExpeditionPanel"
import { FloatingTextLayer } from "./ui/FloatingTextLayer"
import { Hud } from "./ui/Hud"
import { LanguageSelector } from "./ui/LanguageSelector"
import { MotionToggle } from "./ui/MotionToggle"
import { OfflineRewardModal } from "./ui/OfflineRewardModal"
import { SyncDebugPanel } from "./ui/SyncDebugPanel"
import { createElement } from "./ui/dom"
import { getTranslations, type LanguageCode } from "./i18n"

type SceneKey = "boot" | "preload" | "ocean" | "aquarium" | "expedition" | "collection"

type ManagedScene = {
  readonly key: SceneKey
  readonly scene: GameScene
}

type GamePanel = {
  setVisible(visible: boolean): void
}

export class GameApp {
  private readonly pixi = new Application()
  private readonly store: GameStore = gameStore
  private readonly aquariumSystem = new AquariumSystem(this.store)
  private readonly offlineRewardSystem = new OfflineRewardSystem(this.aquariumSystem)
  private readonly discoverySystem = new DiscoverySystem()
  private readonly economySystem = new EconomySystem()
  private readonly expeditionSystem = new ExpeditionSystem(
    this.store,
    this.discoverySystem,
    this.economySystem,
  )
  private readonly saveSystem = new SaveSystem(
    this.store,
    this.aquariumSystem,
    this.offlineRewardSystem,
  )
  private readonly audioSystem = new AudioSystem()
  private readonly hud: Hud
  private readonly feedbackLayer: FloatingTextLayer
  private readonly panels: Record<GameMenuKey, GamePanel>
  private readonly saveIntervalMs = 5_000
  private readonly systemReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
  private scenes: readonly ManagedScene[] = []
  private activeSceneKey: SceneKey = "boot"
  private autosaveId: number | null = null
  private resizeFrameId: number | null = null
  private resizeObserver: ResizeObserver | null = null
  private pixiCanvas: HTMLCanvasElement | null = null

  public constructor(
    private readonly canvasRoot: HTMLElement,
    uiRoot: HTMLElement,
  ) {
    this.hud = new Hud(uiRoot, this.store, this.expeditionSystem)
    this.feedbackLayer = new FloatingTextLayer(uiRoot)
    const settingsRoot = createElement("div", "settings-controls")
    uiRoot.append(settingsRoot)
    new LanguageSelector(settingsRoot, this.store)
    new MotionToggle(settingsRoot, this.store)
    new SyncDebugPanel(uiRoot, this.store, this.saveSystem)
    new BottomMenu(uiRoot, this.store)
    this.panels = {
      expedition: new ExpeditionPanel(
        uiRoot,
        this.store,
        this.expeditionSystem,
        this.audioSystem,
        this.feedbackLayer,
      ),
      cats: new CatCollectionPanel(uiRoot, this.store),
      equipment: new EquipmentPanel(uiRoot, this.store, this.audioSystem),
      aquarium: new AquariumPanel(uiRoot, this.store, this.aquariumSystem, this.expeditionSystem, this.audioSystem),
      dex: new CreatureDexPanel(uiRoot, this.store, this.audioSystem),
    }
    new CreatureDiscoveryModal(uiRoot, this.store, this.audioSystem)
    new OfflineRewardModal(uiRoot, this.store)
  }

  public async start(): Promise<void> {
    this.saveSystem.loadGame()
    this.applyDocumentLanguage(this.store.getState().language)
    await this.pixi.init({
      antialias: true,
      autoDensity: true,
      background: "#082a3a",
      preference: "webgl",
      resizeTo: this.canvasRoot,
      resolution: Math.min(window.devicePixelRatio, 2),
    })
    this.pixiCanvas = this.pixi.canvas
    this.canvasRoot.append(this.pixiCanvas)
    this.applyDocumentLanguage(this.store.getState().language)
    this.createScenes()
    this.resizeScenes()
    this.installResizeHandling()
    this.store.subscribe((state) => {
      this.applyMenu(state.selectedMenu)
      this.applyDocumentLanguage(state.language)
    })
    this.pixi.ticker.add((ticker) => this.update(ticker.deltaMS / 1000))
    this.canvasRoot.addEventListener("pointerdown", this.handleCanvasPointerDown)
    window.addEventListener("beforeunload", this.handleBeforeUnload)
    this.autosaveId = window.setInterval(() => this.saveSystem.saveGame(), this.saveIntervalMs)
  }

  public destroy(): void {
    if (this.autosaveId !== null) {
      window.clearInterval(this.autosaveId)
      this.autosaveId = null
    }
    this.canvasRoot.removeEventListener("pointerdown", this.handleCanvasPointerDown)
    window.removeEventListener("beforeunload", this.handleBeforeUnload)
    this.uninstallResizeHandling()
    this.saveSystem.saveGame()
    this.pixi.destroy(true)
  }

  private createScenes(): void {
    this.scenes = [
      { key: "boot", scene: new BootScene(this.store) },
      { key: "preload", scene: new PreloadScene(this.store) },
      {
        key: "ocean",
        scene: new OceanScene(this.store, this.expeditionSystem, this.getMotionScale),
      },
      { key: "aquarium", scene: new AquariumScene(this.store, this.getMotionScale) },
      { key: "expedition", scene: new ExpeditionScene(this.store) },
      { key: "collection", scene: new CollectionScene(this.store) },
    ]
    this.scenes.forEach(({ scene }) => {
      scene.view.visible = false
      this.pixi.stage.addChild(scene.view)
    })
    this.applyMenu(this.store.getState().selectedMenu)
  }

  private update(deltaSeconds: number): void {
    this.expeditionSystem.updateExpeditionCompletion(Date.now())
    this.getActiveScene()?.update(deltaSeconds)
    this.hud.render()
  }

  private resizeScenes(): void {
    const width = this.pixi.screen.width
    const height = this.pixi.screen.height
    this.scenes.forEach(({ scene }) => scene.resize(width, height))
  }

  private installResizeHandling(): void {
    this.resizeObserver = new ResizeObserver(() => this.queueSceneResize())
    this.resizeObserver.observe(this.canvasRoot)
    window.visualViewport?.addEventListener("resize", this.handleViewportResize)
    window.addEventListener("orientationchange", this.handleViewportResize)
  }

  private uninstallResizeHandling(): void {
    this.resizeObserver?.disconnect()
    this.resizeObserver = null
    window.visualViewport?.removeEventListener("resize", this.handleViewportResize)
    window.removeEventListener("orientationchange", this.handleViewportResize)
    if (this.resizeFrameId !== null) {
      window.cancelAnimationFrame(this.resizeFrameId)
      this.resizeFrameId = null
    }
  }

  private queueSceneResize(): void {
    if (this.resizeFrameId !== null) {
      return
    }
    this.resizeFrameId = window.requestAnimationFrame(() => {
      this.resizeFrameId = null
      this.pixi.resize()
      this.resizeScenes()
    })
  }

  private applyMenu(menu: GameMenuKey): void {
    this.setPanelVisibility(menu)
    const targetSceneKey = this.getSceneKeyForMenu(menu)
    if (targetSceneKey === this.activeSceneKey) {
      return
    }
    this.activeSceneKey = targetSceneKey
    this.scenes.forEach(({ key, scene }) => {
      scene.view.visible = key === targetSceneKey
    })
  }

  private setPanelVisibility(menu: GameMenuKey): void {
    this.panels.expedition.setVisible(menu === "expedition")
    this.panels.cats.setVisible(menu === "cats")
    this.panels.equipment.setVisible(menu === "equipment")
    this.panels.aquarium.setVisible(menu === "aquarium")
    this.panels.dex.setVisible(menu === "dex")
  }

  private getSceneKeyForMenu(menu: GameMenuKey): SceneKey {
    switch (menu) {
      case "expedition":
        return this.store.getState().activeExpedition === null ? "expedition" : "ocean"
      case "cats":
      case "equipment":
        return "ocean"
      case "aquarium":
        return "aquarium"
      case "dex":
        return "collection"
      default:
        return "ocean"
    }
  }

  private getActiveScene(): GameScene | null {
    const managedScene = this.scenes.find(({ key }) => key === this.activeSceneKey)
    return managedScene?.scene ?? null
  }

  private readonly handleBeforeUnload = (): void => {
    this.saveSystem.saveGame()
  }

  private readonly handleCanvasPointerDown = (event: PointerEvent): void => {
    this.feedbackLayer.showTap(event.clientX, event.clientY)
  }

  private readonly handleViewportResize = (): void => {
    this.queueSceneResize()
  }

  private readonly getMotionScale = (): number => {
    return this.store.getState().reducedMotion || this.systemReducedMotion.matches ? 0.35 : 1
  }

  private applyDocumentLanguage(language: LanguageCode): void {
    const text = getTranslations(language).document
    document.documentElement.lang = language
    document.title = text.title
    this.canvasRoot.setAttribute("aria-label", text.canvasLabel)
    this.pixiCanvas?.setAttribute("aria-label", text.canvasLabel)
    const description = document.querySelector('meta[name="description"]')
    if (description instanceof HTMLMetaElement) {
      description.content = text.description
    }
  }
}
