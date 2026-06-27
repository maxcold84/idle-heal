import type { Container } from "pixi.js"

export type GameScene = {
  readonly view: Container
  resize(width: number, height: number): void
  update(deltaSeconds: number): void
}
