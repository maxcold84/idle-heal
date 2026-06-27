import { formatNumber, getTranslations, type LanguageCode } from "../i18n"
import type { ExpeditionReward } from "../systems/EconomySystem"
import { createElement } from "./dom"

type FloatingTextInput = {
  readonly text: string
  readonly x: number
  readonly y: number
  readonly tone: "reward" | "research" | "discovery"
}

export class FloatingTextLayer {
  private readonly root = createElement("div", "floating-feedback-layer")

  public constructor(parent: HTMLElement) {
    parent.append(this.root)
  }

  public showTap(x: number, y: number): void {
    const ring = createElement("span", "tap-ring")
    ring.style.left = `${x}px`
    ring.style.top = `${y}px`
    this.root.append(ring)
    this.removeAfterAnimation(ring)
  }

  public showReward(reward: ExpeditionReward, language: LanguageCode): void {
    const text = getTranslations(language)
    const centerX = window.innerWidth / 2
    const centerY = window.innerHeight * 0.34
    this.showText({
      text: `+${formatNumber(language, reward.shellCoins)} ${text.units.shells}`,
      x: centerX,
      y: centerY,
      tone: "reward",
    })
    this.showText({
      text: `+${formatNumber(language, reward.researchPoints)} ${text.units.research}`,
      x: centerX,
      y: centerY + 34,
      tone: "research",
    })
    if (reward.discoveredCreatureKey !== null) {
      this.showText({
        text: text.floating.newCreature,
        x: centerX,
        y: centerY + 68,
        tone: "discovery",
      })
    }
  }

  private showText(input: FloatingTextInput): void {
    const text = createElement("span", `floating-text floating-text--${input.tone}`, input.text)
    text.style.left = `${input.x}px`
    text.style.top = `${input.y}px`
    this.root.append(text)
    this.removeAfterAnimation(text)
  }

  private removeAfterAnimation(element: HTMLElement): void {
    element.addEventListener("animationend", () => element.remove(), { once: true })
    window.setTimeout(() => element.remove(), 1800)
  }
}
