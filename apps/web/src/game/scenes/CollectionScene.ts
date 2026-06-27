import { Container, Graphics, Text } from "pixi.js"
import { creatures } from "../data/creatures"
import { getTranslations } from "../i18n"
import type { GameStore } from "../stores/gameStore"
import type { GameScene } from "./Scene"

export class CollectionScene implements GameScene {
  public readonly view = new Container()
  private readonly background = new Graphics()
  private readonly icons = new Graphics()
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

  public constructor(private readonly store: GameStore) {
    this.title.anchor.set(0.5)
    this.view.addChild(this.background, this.icons, this.title)
  }

  public resize(width: number, height: number): void {
    this.width = width
    this.height = height
    this.title.x = width / 2
    this.title.y = width < 720 ? Math.max(132, height * 0.18) : height * 0.18
    this.draw()
  }

  public update(): void {
    this.draw()
  }

  private draw(): void {
    this.title.text = getTranslations(this.store.getState().language).dex.title
    this.background.clear()
    this.background.rect(0, 0, this.width, this.height)
    this.background.fill({ color: 0x123f50, alpha: 1 })
    this.icons.clear()
    creatures.forEach((creature, index) => {
      const column = index % 4
      const row = Math.floor(index / 4)
      const x = this.width * 0.28 + column * Math.min(94, this.width * 0.13)
      const y = this.height * 0.34 + row * 84
      const discovered = this.store.getState().discoveredCreatureKeys.includes(creature.key)
      this.icons.circle(x, y, 27)
      this.icons.fill({ color: discovered ? creature.color : 0x6f929b, alpha: discovered ? 0.86 : 0.34 })
      this.icons.stroke({ color: 0xd9f7ff, width: 2, alpha: discovered ? 0.62 : 0.24 })
    })
  }
}
