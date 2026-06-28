import { Container, Graphics, Text } from "pixi.js"
import {
  getDecoration,
  type DecorationDefinition,
  type DecorationPlacement,
  type DecorationSlotKey,
} from "../data/decorations"
import { getCreature } from "../data/creatures"
import type { CreatureKey } from "../data/creatures"
import { CreatureEntity } from "./Creature"

export class AquariumTank {
  public readonly view = new Container()
  private readonly background = new Graphics()
  private readonly sand = new Graphics()
  private readonly placedDecorationLayer = new Container()
  private readonly creatureLayer = new Container()
  private readonly placedDecorationBadges: Array<{ slot: DecorationSlotKey; view: Graphics }> = []
  private decorationSignature = ""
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
    this.placedDecorationLayer.label = "decorations"
    this.creatureLayer.label = "creatures"
    this.view.addChild(
      this.background,
      this.sand,
      this.placedDecorationLayer,
      this.creatureLayer,
      this.levelText,
    )
  }

  public resize(width: number, height: number): void {
    this.width = width
    this.height = height
    this.drawBase()
    this.layoutCreatures()
    this.layoutPlacedDecorations()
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
      this.creatureLayer.addChild(creature.view)
    })
    this.layoutCreatures()
  }

  public setPlacedDecorations(placements: readonly DecorationPlacement[]): void {
    const signature = placements
      .map((placement) => `${placement.slot}:${placement.decorationKey}`)
      .sort()
      .join("|")
    if (signature === this.decorationSignature) {
      return
    }
    this.decorationSignature = signature
    this.placedDecorationLayer.removeChildren()
    this.placedDecorationBadges.length = 0

    placements.forEach((placement) => {
      const decoration = getDecoration(placement.decorationKey)
      const label = drawDecoration(decoration)
      this.placedDecorationLayer.addChild(label)
      this.placedDecorationBadges.push({
        slot: placement.slot,
        view: label,
      })
    })

    this.layoutPlacedDecorations()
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

  private layoutPlacedDecorations(): void {
    const slotToPosition = this.getDecorationSlotPositions()
    this.placedDecorationBadges.forEach(({ slot, view }) => {
      const position = slotToPosition[slot]
      view.x = position.x
      view.y = position.y
    })
  }

  private getDecorationSlotPositions(): Record<DecorationSlotKey, { readonly x: number; readonly y: number }> {
    return {
      backLeft: { x: this.width * 0.2, y: this.height * 0.7 },
      backRight: { x: this.width * 0.38, y: this.height * 0.72 },
      frontLeft: { x: this.width * 0.58, y: this.height * 0.7 },
      frontRight: { x: this.width * 0.8, y: this.height * 0.74 },
    }
  }
}

function drawDecoration(decoration: DecorationDefinition): Graphics {
  const graphic = new Graphics()
  switch (decoration.render.shape) {
    case "kelp":
      drawKelpDecoration(graphic, decoration)
      return graphic
    case "arch":
      drawArchDecoration(graphic, decoration)
      return graphic
    case "bubble":
      drawBubbleDecoration(graphic, decoration)
      return graphic
  }
  const exhausted: never = decoration.render.shape
  return exhausted
}

function drawKelpDecoration(graphic: Graphics, decoration: DecorationDefinition): void {
  const { primaryColor, accentColor, alpha, height } = decoration.render
  graphic.roundRect(-6, -height * 0.46, 12, height * 0.92, 8)
  graphic.fill({ color: primaryColor, alpha })
  graphic.ellipse(-18, -height * 0.2, 13, 24)
  graphic.ellipse(18, -height * 0.3, 13, 24)
  graphic.fill({ color: primaryColor, alpha: alpha * 0.74 })
  graphic.circle(0, -height * 0.56, 9)
  graphic.fill({ color: accentColor, alpha: 0.9 })
}

function drawArchDecoration(graphic: Graphics, decoration: DecorationDefinition): void {
  const { primaryColor, accentColor, alpha, width, height } = decoration.render
  graphic.roundRect(-width * 0.5, -height * 0.12, width, height * 0.24, 18)
  graphic.fill({ color: primaryColor, alpha })
  graphic.circle(-width * 0.34, -height * 0.26, 20)
  graphic.circle(0, -height * 0.34, 24)
  graphic.circle(width * 0.34, -height * 0.26, 20)
  graphic.fill({ color: primaryColor, alpha: alpha * 0.86 })
  graphic.circle(0, -height * 0.35, 7)
  graphic.fill({ color: accentColor, alpha: 0.78 })
}

function drawBubbleDecoration(graphic: Graphics, decoration: DecorationDefinition): void {
  const { primaryColor, accentColor, alpha } = decoration.render
  graphic.circle(0, -18, 21)
  graphic.fill({ color: primaryColor, alpha })
  graphic.circle(-16, 14, 13)
  graphic.circle(18, 18, 10)
  graphic.fill({ color: primaryColor, alpha: alpha * 0.74 })
  graphic.circle(-6, -26, 5)
  graphic.fill({ color: accentColor, alpha: 0.7 })
}
