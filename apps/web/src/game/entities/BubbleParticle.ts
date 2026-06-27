import { Graphics } from "pixi.js"

type BubbleBounds = {
  readonly width: number
  readonly height: number
}

type RandomSource = () => number

export class BubbleParticle {
  public readonly view = new Graphics()
  private x = 0
  private y = 0
  private radius = 4
  private speed = 24
  private phase = 0
  private depth = 1
  private drift = 8
  private alpha = 0.6
  private bounds: BubbleBounds

  public constructor(bounds: BubbleBounds, private readonly random: RandomSource = Math.random) {
    this.bounds = bounds
    this.reset(true)
  }

  public resize(bounds: BubbleBounds): void {
    this.bounds = bounds
  }

  public update(deltaSeconds: number, motionScale: number): void {
    const scaledMotion = Math.max(0.32, motionScale)
    this.y -= this.speed * deltaSeconds * scaledMotion
    this.x += Math.sin(this.phase + this.y * 0.012) * deltaSeconds * this.drift * scaledMotion
    if (this.y < -this.radius * 2) {
      this.reset(false)
    }
    this.draw()
  }

  private reset(randomizeY: boolean): void {
    this.depth = 0.45 + this.random() * 0.9
    this.radius = (1.6 + this.random() * 7.4) * this.depth
    this.speed = (5 + this.random() * 18) * this.depth
    this.drift = 4 + this.random() * 18
    this.alpha = 0.2 + this.depth * 0.42
    this.phase = this.random() * Math.PI * 2
    this.x = this.random() * Math.max(1, this.bounds.width)
    this.y = randomizeY
      ? this.random() * Math.max(1, this.bounds.height)
      : this.bounds.height + this.radius * 2
  }

  private draw(): void {
    this.view.clear()
    this.view.circle(this.x, this.y, this.radius)
    this.view.stroke({ color: 0xd9f7ff, width: 1 + this.depth * 0.8, alpha: this.alpha })
    this.view.circle(this.x - this.radius * 0.28, this.y - this.radius * 0.22, this.radius * 0.22)
    this.view.fill({ color: 0xffffff, alpha: this.alpha * 0.7 })
    if (this.radius > 5) {
      this.view.circle(this.x + this.radius * 0.22, this.y + this.radius * 0.2, this.radius * 0.12)
      this.view.fill({ color: 0xbcefff, alpha: this.alpha * 0.38 })
    }
  }
}
