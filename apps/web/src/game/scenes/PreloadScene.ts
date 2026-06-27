import { Container, Graphics, Text } from "pixi.js"
import { getTranslations } from "../i18n"
import type { GameStore } from "../stores/gameStore"
import type { GameScene } from "./Scene"

export class PreloadScene implements GameScene {
  public readonly view = new Container()
  private readonly bubble = new Graphics()
  private readonly label = new Text({
    text: "",
    style: {
      fill: "#f5fcff",
      fontFamily: "ui-rounded, system-ui, sans-serif",
      fontSize: 16,
      fontWeight: "600",
    },
  })
  private width = 1
  private height = 1
  private time = 0

  public constructor(private readonly store: GameStore) {
    this.label.text = getTranslations(this.store.getState().language).scenes.preload
    this.label.anchor.set(0.5)
    this.view.addChild(this.bubble, this.label)
  }

  public resize(width: number, height: number): void {
    this.width = width
    this.height = height
    this.label.x = width / 2
    this.label.y = height / 2 + 44
  }

  public update(deltaSeconds: number): void {
    this.time += deltaSeconds
    this.label.text = getTranslations(this.store.getState().language).scenes.preload
    this.bubble.clear()
    for (let index = 0; index < 5; index += 1) {
      const x = this.width / 2 + (index - 2) * 22
      const y = this.height / 2 + Math.sin(this.time * 2 + index) * 8
      this.bubble.circle(x, y, 7)
      this.bubble.stroke({ color: 0xd9f7ff, width: 2, alpha: 0.76 })
    }
  }
}
