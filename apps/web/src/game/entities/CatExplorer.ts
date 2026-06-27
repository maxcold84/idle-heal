import { Container, Graphics } from "pixi.js"
import type { CatDefinition } from "../data/cats"

export class CatExplorer {
  public readonly view = new Container()
  private readonly tail = new Graphics()
  private readonly body = new Graphics()
  private readonly helmet = new Graphics()
  private readonly fins = new Graphics()
  private baseY = 0

  public constructor(private readonly cat: CatDefinition) {
    this.view.addChild(this.tail, this.fins, this.body, this.helmet)
    this.draw()
  }

  public place(x: number, y: number, scale: number): void {
    this.view.x = x
    this.view.y = y
    this.view.scale.set(scale)
    this.baseY = y
  }

  public update(timeSeconds: number, motionScale: number): void {
    const drift = Math.max(0.45, motionScale)
    this.view.y = this.baseY + Math.sin(timeSeconds * 1.2) * 7 * drift
    this.view.rotation = Math.sin(timeSeconds * 0.8) * 0.035 * drift
    this.body.scale.set(1 + Math.sin(timeSeconds * 1.8) * 0.018 * drift)
    this.helmet.scale.set(1 + Math.cos(timeSeconds * 1.2) * 0.012 * drift)
    this.fins.scale.y = 1 + Math.sin(timeSeconds * 3.2) * 0.16 * drift
    this.tail.rotation = Math.sin(timeSeconds * 2.2) * 0.22 * drift
  }

  private draw(): void {
    this.tail.clear()
    this.tail.ellipse(-27, 4, 16, 7)
    this.tail.fill({ color: this.cat.color, alpha: 0.86 })
    this.tail.stroke({ color: this.cat.accentColor, width: 2, alpha: 0.55 })

    this.fins.clear()
    this.fins.ellipse(-22, 18, 16, 7)
    this.fins.fill({ color: this.cat.accentColor, alpha: 0.92 })
    this.fins.ellipse(24, 18, 16, 7)
    this.fins.fill({ color: this.cat.accentColor, alpha: 0.92 })

    this.body.clear()
    this.body.circle(0, 0, 26)
    this.body.fill({ color: this.cat.color, alpha: 1 })
    this.body.poly([-18, -18, -9, -36, 0, -18])
    this.body.fill({ color: this.cat.color, alpha: 1 })
    this.body.poly([18, -18, 9, -36, 0, -18])
    this.body.fill({ color: this.cat.color, alpha: 1 })
    this.body.circle(-9, -4, 2.4)
    this.body.circle(9, -4, 2.4)
    this.body.fill({ color: 0x12313c, alpha: 1 })
    this.body.circle(0, 7, 2)
    this.body.fill({ color: 0xc06d6d, alpha: 1 })

    this.helmet.clear()
    this.helmet.circle(0, 0, 34)
    this.helmet.stroke({ color: 0xd9f7ff, width: 4, alpha: 0.82 })
    this.helmet.circle(-12, -14, 5)
    this.helmet.fill({ color: 0xffffff, alpha: 0.28 })
  }
}
