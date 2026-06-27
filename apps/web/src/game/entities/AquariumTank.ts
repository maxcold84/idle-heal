import { Container, Graphics, Text } from "pixi.js"
import { getCreature } from "../data/creatures"
import type { CreatureKey } from "../data/creatures"
import { CreatureEntity } from "./Creature"

export class AquariumTank {
  public readonly view = new Container()
  private readonly background = new Graphics()
  private readonly sand = new Graphics()
  private readonly levelText = new Text({
    text: "",
    style: {
      fill: "#f5fcff",
      fontFamily: "ui-rounded, system-ui, sans-serif",
      fontSize: 18,
      fontWeight: "700",
    },
  })
  private readonly creatures: CreatureEntity[] = []
  private creatureSignature = ""
  private width = 1
  private height = 1

  public constructor() {
    this.view.addChild(this.background, this.sand, this.levelText)
  }

  public resize(width: number, height: number): void {
    this.width = width
    this.height = height
    this.drawBase()
    this.layoutCreatures()
  }

  public setLevelLabel(label: string): void {
    this.levelText.text = label
  }

  public setCreatures(keys: readonly CreatureKey[]): void {
    const signature = keys.join("|")
    if (signature === this.creatureSignature) {
      return
    }
    this.creatureSignature = signature
    this.creatures.forEach((creature) => creature.view.removeFromParent())
    this.creatures.length = 0
    keys.forEach((key, index) => {
      const creature = new CreatureEntity(getCreature(key), index * 1.7)
      this.creatures.push(creature)
      this.view.addChild(creature.view)
    })
    this.layoutCreatures()
  }

  public update(timeSeconds: number, motionScale: number): void {
    this.creatures.forEach((creature) => creature.update(timeSeconds, motionScale))
  }

  private drawBase(): void {
    this.background.clear()
    this.background.roundRect(this.width * 0.08, this.height * 0.16, this.width * 0.84, this.height * 0.68, 28)
    this.background.fill({ color: 0x2f9ec2, alpha: 0.42 })
    this.background.stroke({ color: 0xd9f7ff, width: 5, alpha: 0.55 })

    this.sand.clear()
    this.sand.roundRect(this.width * 0.1, this.height * 0.74, this.width * 0.8, this.height * 0.08, 18)
    this.sand.fill({ color: 0xf7d7a6, alpha: 0.78 })
    this.sand.circle(this.width * 0.22, this.height * 0.72, 13)
    this.sand.circle(this.width * 0.78, this.height * 0.73, 10)
    this.sand.fill({ color: 0x9be7cd, alpha: 0.82 })

    this.levelText.x = this.width * 0.11
    this.levelText.y = this.height * 0.18
  }

  private layoutCreatures(): void {
    const tankLeft = this.width * 0.18
    const tankWidth = this.width * 0.64
    this.creatures.forEach((creature, index) => {
      const slot = (index % 6) / 5
      const row = Math.floor(index / 6)
      const scale = 0.74 + (index % 3) * 0.07
      creature.place(tankLeft + tankWidth * slot, this.height * (0.36 + row * 0.12), scale)
    })
  }
}
