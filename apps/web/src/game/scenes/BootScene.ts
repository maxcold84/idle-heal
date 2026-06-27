import { Container, Graphics, Text } from "pixi.js"
import { getTranslations } from "../i18n"
import type { GameStore } from "../stores/gameStore"
import type { GameScene } from "./Scene"

export class BootScene implements GameScene {
  public readonly view = new Container()
  private readonly background = new Graphics()
  private readonly title = new Text({
    text: "",
    style: {
      fill: "#f5fcff",
      fontFamily: "ui-rounded, system-ui, sans-serif",
      fontSize: 32,
      fontWeight: "700",
    },
  })

  public constructor(private readonly store: GameStore) {
    this.title.text = getTranslations(this.store.getState().language).scenes.bootTitle
    this.title.anchor.set(0.5)
    this.view.addChild(this.background, this.title)
  }

  public resize(width: number, height: number): void {
    this.background.clear()
    this.background.rect(0, 0, width, height)
    this.background.fill({ color: 0x2e91b5, alpha: 1 })
    this.title.x = width / 2
    this.title.y = height / 2
  }

  public update(): void {
    this.title.text = getTranslations(this.store.getState().language).scenes.bootTitle
  }
}
