import { Container, Graphics, Text } from "pixi.js"
import { biomes } from "../data/biomes"
import { getTranslations } from "../i18n"
import type { GameStore } from "../stores/gameStore"
import type { GameScene } from "./Scene"

export class ExpeditionScene implements GameScene {
  public readonly view = new Container()
  private readonly background = new Graphics()
  private readonly mapLayer = new Graphics()
  private readonly title = new Text({
    text: "",
    style: {
      fill: "#f5fcff",
      fontFamily: "ui-rounded, system-ui, sans-serif",
      fontSize: 24,
      fontWeight: "700",
    },
  })
  private width = 1
  private height = 1
  private time = 0

  public constructor(private readonly store: GameStore) {
    this.title.anchor.set(0.5)
    this.view.addChild(this.background, this.mapLayer, this.title)
  }

  public resize(width: number, height: number): void {
    this.width = width
    this.height = height
    this.title.x = width / 2
    this.title.y = width < 720 ? Math.max(132, height * 0.2) : height * 0.2
    this.draw()
  }

  public update(deltaSeconds: number): void {
    this.time += deltaSeconds
    this.mapLayer.y = Math.sin(this.time * 0.4) * 5
    this.draw()
  }

  private draw(): void {
    this.title.text = getTranslations(this.store.getState().language).scenes.expeditionChart
    this.background.clear()
    this.background.rect(0, 0, this.width, this.height)
    this.background.fill({ color: 0x2e91b5, alpha: 1 })
    this.mapLayer.clear()
    biomes.forEach((biome, index) => {
      const x = this.width * (0.25 + index * 0.25)
      const y = this.height * (0.46 + index * 0.08)
      const active = this.store.getState().activeExpedition?.biomeKey === biome.key
      this.mapLayer.circle(x, y, active ? 42 : 34)
      this.mapLayer.fill({ color: biome.colorTop, alpha: active ? 0.92 : 0.7 })
      this.mapLayer.stroke({ color: 0xd9f7ff, width: active ? 5 : 3, alpha: 0.72 })
      this.mapLayer.moveTo(x, y + 38)
      this.mapLayer.lineTo(x - 22, y + 86)
      this.mapLayer.lineTo(x + 22, y + 86)
      this.mapLayer.closePath()
      this.mapLayer.fill({ color: biome.colorBottom, alpha: 0.45 })
    })
  }
}
