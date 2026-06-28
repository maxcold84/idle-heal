import { Container, Graphics } from "pixi.js"
import { AquariumTank } from "../entities/AquariumTank"
import { getTranslations } from "../i18n"
import type { GameStore } from "../stores/gameStore"
import type { GameScene } from "./Scene"

type MotionScaleSource = () => number

export class AquariumScene implements GameScene {
  public readonly view = new Container()
  private readonly background = new Graphics()
  private readonly particles = new Graphics()
  private readonly tank = new AquariumTank()
  private width = 1
  private height = 1
  private time = 0

  public constructor(
    private readonly store: GameStore,
    private readonly getMotionScale: MotionScaleSource,
  ) {
    this.view.addChild(this.background, this.particles, this.tank.view)
  }

  public resize(width: number, height: number): void {
    this.width = width
    this.height = height
    this.background.clear()
    this.background.rect(0, 0, width, height)
    this.background.fill({ color: 0x17445a, alpha: 1 })
    this.tank.resize(width, height)
  }

  public update(deltaSeconds: number): void {
    const motionScale = this.getMotionScale()
    this.time += deltaSeconds * Math.max(0.42, motionScale)
    const state = this.store.getState()
    this.tank.setLevelLabel(
      `${getTranslations(state.language).scenes.aquariumLevelPrefix} ${state.aquariumLevel}`,
    )
    this.tank.setCreatures(state.discoveredCreatureKeys)
    this.tank.setPlacedDecorations(state.placedDecorations)
    this.tank.update(this.time, motionScale)
    this.drawParticles(motionScale)
  }

  private drawParticles(motionScale: number): void {
    this.particles.clear()
    for (let index = 0; index < 18; index += 1) {
      const x = ((index * 79 + this.time * 14 * motionScale) % this.width) + 8
      const y = this.height * (0.24 + (index % 7) * 0.08)
      this.particles.circle(x, y + Math.sin(this.time + index) * 5, 2)
      this.particles.fill({ color: 0xd9f7ff, alpha: 0.32 })
    }
  }
}
