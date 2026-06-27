import { Howler } from "howler"

export class AudioSystem {
  private enabled = true

  public constructor() {
    Howler.volume(0.35)
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled
    Howler.mute(!enabled)
  }

  public playBubble(): void {
    this.playPlaceholderSound()
  }

  public playDiscovery(): void {
    this.playPlaceholderSound()
  }

  private playPlaceholderSound(): void {
    if (!this.enabled) {
      return
    }
  }
}
