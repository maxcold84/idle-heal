import { Container, Graphics } from "pixi.js"

export class Submarine {
  public readonly view = new Container()
  private readonly hull = new Graphics()
  private baseY = 0
  private baseX = 0

  public constructor() {
    this.view.addChild(this.hull)
    this.draw()
  }

  public place(x: number, y: number, scale: number): void {
    this.view.x = x
    this.view.y = y
    this.view.scale.set(scale)
    this.baseY = y
    this.baseX = x
  }

  public update(timeSeconds: number): void {
    this.view.y = this.baseY + Math.sin(timeSeconds * 0.65) * 5
    this.view.x = this.baseX + Math.sin(timeSeconds * 0.4) * 5.2
  }

  private draw(): void {
    this.hull.clear()
    this.hull.roundRect(-58, -18, 116, 36, 20)
    this.hull.fill({ color: 0xffc76f, alpha: 0.96 })
    this.hull.stroke({ color: 0xffecb8, width: 3, alpha: 0.72 })
    this.hull.circle(-20, 0, 11)
    this.hull.circle(18, 0, 11)
    this.hull.fill({ color: 0xbcefff, alpha: 0.88 })
    this.hull.poly([58, -12, 82, 0, 58, 12])
    this.hull.fill({ color: 0xf39d3d, alpha: 0.92 })
    this.hull.roundRect(-10, -36, 32, 18, 9)
    this.hull.fill({ color: 0xffd28a, alpha: 0.92 })
  }
}
