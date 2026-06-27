import { Container, Graphics, Text } from "pixi.js"
import type { EquipmentDefinition } from "../data/equipment"

export function createEquipmentBadge(item: EquipmentDefinition): Container {
  const view = new Container()
  const badge = new Graphics()
  badge.roundRect(-24, -18, 48, 36, 12)
  badge.fill({ color: item.color, alpha: 0.86 })
  badge.stroke({ color: 0xffffff, width: 2, alpha: 0.72 })

  const label = new Text({
    text: item.name
      .split(" ")
      .map((part) => part.at(0))
      .join(""),
    style: {
      fill: "#12313c",
      fontFamily: "ui-rounded, system-ui, sans-serif",
      fontSize: 12,
      fontWeight: "700",
    },
  })
  label.anchor.set(0.5)
  view.addChild(badge, label)
  return view
}
