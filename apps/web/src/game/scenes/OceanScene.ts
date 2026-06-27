import { Container, Graphics, Text } from "pixi.js"
import { BubbleParticle } from "../entities/BubbleParticle"
import { CatExplorer } from "../entities/CatExplorer"
import { Submarine } from "../entities/Submarine"
import { getCat, type CatKey } from "../data/cats"
import { getBiomeText, getCatText, getTranslations } from "../i18n"
import type { GameStore } from "../stores/gameStore"
import type { ExpeditionSystem } from "../systems/ExpeditionSystem"
import type { GameScene } from "./Scene"

type MotionScaleSource = () => number

type PlantLayerStyle = {
  readonly baselineRatio: number
  readonly color: number
  readonly alpha: number
  readonly count: number
  readonly width: number
  readonly heightBase: number
}

export class OceanScene implements GameScene {
  public readonly view = new Container()
  private readonly background = new Graphics()
  private readonly rays = new Graphics()
  private readonly deepLayer = new Graphics()
  private readonly farLayer = new Graphics()
  private readonly midLayer = new Graphics()
  private readonly nearLayer = new Graphics()
  private readonly completionGlow = new Graphics()
  private readonly submarine = new Submarine()
  private readonly bubbles: BubbleParticle[] = []
  private readonly statusText = new Text({
    text: "",
    style: {
      fill: "#f5fcff",
      fontFamily: "ui-rounded, system-ui, sans-serif",
      fontSize: 18,
      fontWeight: "700",
    },
  })
  private catExplorer = new CatExplorer(getCat("naro"))
  private currentCatKey: CatKey = "naro"
  private completedExpeditionId: string | null = null
  private completionBurst = 0
  private width = 1
  private height = 1
  private time = 0

  public constructor(
    private readonly store: GameStore,
    private readonly expeditionSystem: ExpeditionSystem,
    private readonly getMotionScale: MotionScaleSource,
  ) {
    for (let index = 0; index < 54; index += 1) {
      this.bubbles.push(new BubbleParticle({ width: 1, height: 1 }))
    }
    this.statusText.anchor.set(0.5)
    this.view.addChild(
      this.background,
      this.rays,
      this.deepLayer,
      this.farLayer,
      this.midLayer,
      ...this.bubbles.map((bubble) => bubble.view),
      this.submarine.view,
      this.catExplorer.view,
      this.completionGlow,
      this.nearLayer,
      this.statusText,
    )
  }

  public resize(width: number, height: number): void {
    this.width = width
    this.height = height
    this.bubbles.forEach((bubble) => bubble.resize({ width, height }))
    this.submarine.place(width * 0.72, height * 0.54, Math.min(1.1, width / 920))
    this.catExplorer.place(width * 0.38, height * 0.5, Math.min(1.15, width / 780))
    this.statusText.visible = width >= 720
    this.statusText.x = width / 2
    this.statusText.y = height * 0.22
    this.drawBackground()
    this.drawAnimatedRays()
  }

  public update(deltaSeconds: number): void {
    const motionScale = this.getMotionScale()
    this.time += deltaSeconds * Math.max(0.45, motionScale)
    this.syncCatExplorer()
    this.bubbles.forEach((bubble) => bubble.update(deltaSeconds, motionScale))
    this.catExplorer.update(this.time, motionScale)
    this.submarine.update(this.time)
    this.rays.x = Math.sin(this.time * 0.08) * 12
    this.deepLayer.x = Math.sin(this.time * 0.1) * 8
    this.farLayer.x = Math.sin(this.time * 0.18) * 14
    this.midLayer.x = Math.sin(this.time * 0.24) * 20
    this.nearLayer.x = Math.sin(this.time * 0.32) * 28
    this.drawAnimatedRays()
    this.updateCompletionGlow(deltaSeconds, motionScale)
    this.updateStatusText()
  }

  private syncCatExplorer(): void {
    const active = this.store.getState().activeExpedition
    const nextCatKey = active?.catKey ?? "naro"
    if (nextCatKey === this.currentCatKey) {
      return
    }
    this.catExplorer.view.removeFromParent()
    const completionGlowIndex = this.view.children.indexOf(this.completionGlow)
    const insertIndex = completionGlowIndex < 0 ? this.view.children.length : completionGlowIndex
    this.catExplorer = new CatExplorer(getCat(nextCatKey))
    this.currentCatKey = nextCatKey
    this.view.addChildAt(this.catExplorer.view, insertIndex)
    this.catExplorer.place(this.width * 0.38, this.height * 0.5, Math.min(1.15, this.width / 780))
  }

  private updateStatusText(): void {
    const state = this.store.getState()
    const text = getTranslations(state.language)
    const active = state.activeExpedition
    if (active === null) {
      this.statusText.text = text.scenes.chooseBiome
      return
    }
    const progress = this.expeditionSystem.getActiveExpeditionProgress()
    const label = progress === null ? text.expedition.progress.exploring : text.expedition.progress[progress.labelKey]
    this.statusText.text = `${getCatText(state.language, active.catKey).name} ${text.scenes.oceanAt} ${
      getBiomeText(state.language, active.biomeKey).name
    } ${text.scenes.oceanSeparator} ${label}`
  }

  private drawBackground(): void {
    this.background.clear()
    const bands = 10
    for (let index = 0; index < bands; index += 1) {
      const ratio = index / bands
      const color = ratio < 0.35 ? 0x8fdef0 : ratio < 0.68 ? 0x55b7d1 : 0x1e718f
      this.background.rect(0, this.height * ratio, this.width, this.height / bands + 1)
      this.background.fill({ color, alpha: 1 - ratio * 0.16 })
    }

    this.deepLayer.clear()
    this.farLayer.clear()
    this.midLayer.clear()
    this.nearLayer.clear()
    this.drawDistantReef()
    this.drawPlants(this.farLayer, {
      baselineRatio: 0.78,
      color: 0x227c8d,
      alpha: 0.3,
      count: 16,
      width: 8,
      heightBase: 34,
    })
    this.drawPlants(this.midLayer, {
      baselineRatio: 0.82,
      color: 0x3fa8a1,
      alpha: 0.42,
      count: 20,
      width: 9,
      heightBase: 42,
    })
    this.drawPlants(this.nearLayer, {
      baselineRatio: 0.88,
      color: 0x7ad7b5,
      alpha: 0.58,
      count: 18,
      width: 11,
      heightBase: 50,
    })
  }

  private drawAnimatedRays(): void {
    this.rays.clear()
    for (let index = 0; index < 7; index += 1) {
      const drift = Math.sin(this.time * 0.18 + index * 0.9) * this.width * 0.025
      const left = this.width * (-0.08 + index * 0.18) + drift
      const rayWidth = 42 + (index % 3) * 18
      const alpha = 0.045 + Math.sin(this.time * 0.24 + index) * 0.018
      this.rays.poly([
        left,
        0,
        left + rayWidth,
        0,
        left + rayWidth * 4.2,
        this.height,
        left - rayWidth * 2.4,
        this.height,
      ])
      this.rays.fill({ color: 0xffffff, alpha })
    }
  }

  private drawDistantReef(): void {
    const baseline = this.height * 0.7
    for (let index = 0; index < 9; index += 1) {
      const x = (this.width / 8) * index
      const radius = 42 + (index % 4) * 18
      this.deepLayer.circle(x, baseline + radius * 0.45, radius)
      this.deepLayer.fill({ color: 0x155d74, alpha: 0.2 })
    }
  }

  private updateCompletionGlow(deltaSeconds: number, motionScale: number): void {
    const active = this.store.getState().activeExpedition
    if (active?.completed === true && active.id !== this.completedExpeditionId) {
      this.completedExpeditionId = active.id
      this.completionBurst = motionScale < 0.5 ? 0.9 : 1.9
    }
    if (active === null) {
      this.completedExpeditionId = null
    }

    this.completionGlow.clear()
    if (this.completionBurst <= 0) {
      return
    }

    const radius = 40 + (1.9 - this.completionBurst) * 34
    const alpha = Math.min(0.42, this.completionBurst * 0.24)
    this.completionGlow.circle(this.catExplorer.view.x, this.catExplorer.view.y, radius)
    this.completionGlow.stroke({ color: 0xffd28a, width: 5, alpha })
    this.completionGlow.circle(this.catExplorer.view.x, this.catExplorer.view.y, radius * 0.62)
    this.completionGlow.stroke({ color: 0x9be7cd, width: 3, alpha: alpha * 0.8 })
    this.completionBurst = Math.max(0, this.completionBurst - deltaSeconds * motionScale)
  }

  private drawPlants(layer: Graphics, style: PlantLayerStyle): void {
    const baseline = this.height * style.baselineRatio
    for (let index = 0; index < style.count; index += 1) {
      const x = (this.width / Math.max(1, style.count - 1)) * index
      const height = style.heightBase + (index % 5) * 14
      layer.roundRect(x, baseline - height, style.width, height, style.width)
      layer.fill({ color: style.color, alpha: style.alpha })
    }
  }
}
