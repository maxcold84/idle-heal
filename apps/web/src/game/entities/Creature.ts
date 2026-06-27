import { Container, Graphics } from "pixi.js"
import type { CreatureDefinition } from "../data/creatures"

export class CreatureEntity {
  public readonly view = new Container()
  private readonly shape = new Graphics()
  private baseX = 0
  private baseY = 0
  private phase = 0
  private swimSpeed = 0.55
  private swimRadius = 16

  public constructor(private readonly creature: CreatureDefinition, phase: number) {
    this.phase = phase
    this.swimSpeed = 0.36 + (phase % 3) * 0.14
    this.swimRadius = 12 + (phase % 4) * 4
    this.view.addChild(this.shape)
    this.draw()
  }

  public place(x: number, y: number, scale: number): void {
    this.baseX = x
    this.baseY = y
    this.view.x = x
    this.view.y = y
    this.view.scale.set(scale)
  }

  public update(timeSeconds: number, motionScale: number): void {
    const scaledMotion = Math.max(0.36, motionScale)
    this.view.x =
      this.baseX + Math.sin(timeSeconds * this.swimSpeed + this.phase) * this.swimRadius * scaledMotion
    this.view.y =
      this.baseY + Math.cos(timeSeconds * (this.swimSpeed + 0.12) + this.phase) * 7 * scaledMotion
    this.view.rotation = Math.sin(timeSeconds * 0.5 + this.phase) * 0.08 * scaledMotion
  }

  private draw(): void {
    this.shape.clear()
    switch (this.creature.rarity) {
      case "common":
        this.drawFish()
        return
      case "uncommon":
        this.drawStar()
        return
      case "rare":
        this.drawLantern()
        return
      default:
        return
    }
  }

  private drawFish(): void {
    this.shape.ellipse(0, 0, 18, 9)
    this.shape.fill({ color: this.creature.color, alpha: 0.9 })
    this.shape.poly([-18, 0, -32, -10, -32, 10])
    this.shape.fill({ color: this.creature.color, alpha: 0.78 })
    this.shape.circle(9, -2, 2)
    this.shape.fill({ color: 0x12313c, alpha: 0.84 })
  }

  private drawStar(): void {
    this.shape.star(0, 0, 5, 20, 9)
    this.shape.fill({ color: this.creature.color, alpha: 0.86 })
    this.shape.circle(0, 0, 4)
    this.shape.fill({ color: 0xffffff, alpha: 0.36 })
  }

  private drawLantern(): void {
    this.shape.ellipse(0, 0, 14, 18)
    this.shape.fill({ color: this.creature.color, alpha: 0.72 })
    this.shape.circle(0, 0, 8)
    this.shape.fill({ color: 0xffe7a8, alpha: 0.72 })
    this.shape.poly([-9, 10, -20, 24, -2, 18])
    this.shape.poly([9, 10, 20, 24, 2, 18])
    this.shape.fill({ color: this.creature.color, alpha: 0.55 })
  }
}
