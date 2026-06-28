import { DataLookupError } from "../errors"

export const DECORATION_SLOT_KEYS = ["backLeft", "backRight", "frontLeft", "frontRight"] as const

export type DecorationSlotKey = (typeof DECORATION_SLOT_KEYS)[number]

export type DecorationDefinition = {
  readonly key: string
  readonly name: string
  readonly theme: string
  readonly costShells: number
  readonly passiveShellsPerSecond: number
  readonly allowedSlots: readonly DecorationSlotKey[]
  readonly render: DecorationRenderMetadata
}

export type DecorationRenderMetadata = {
  readonly shape: "kelp" | "arch" | "bubble"
  readonly primaryColor: number
  readonly accentColor: number
  readonly width: number
  readonly height: number
  readonly alpha: number
}

export type DecorationPlacementInput = {
  readonly slot: string
  readonly decorationKey: string
}

export type DecorationPlacement = {
  readonly slot: DecorationSlotKey
  readonly decorationKey: DecorationKey
}

export const decorations = [
  {
    key: "kelp-lantern",
    name: "Kelp Lantern",
    theme: "kelp-garden",
    costShells: 35,
    passiveShellsPerSecond: 0.02,
    allowedSlots: ["backLeft", "backRight"],
    render: {
      shape: "kelp",
      primaryColor: 0x7ad7b5,
      accentColor: 0xffd28a,
      width: 54,
      height: 92,
      alpha: 0.88,
    },
  },
  {
    key: "shell-arch",
    name: "Shell Arch",
    theme: "coral-reef",
    costShells: 55,
    passiveShellsPerSecond: 0.03,
    allowedSlots: ["backLeft", "backRight"],
    render: {
      shape: "arch",
      primaryColor: 0xf7d7a6,
      accentColor: 0xffb85c,
      width: 86,
      height: 74,
      alpha: 0.9,
    },
  },
  {
    key: "pearl-bubble",
    name: "Pearl Bubble",
    theme: "pearl-cove",
    costShells: 45,
    passiveShellsPerSecond: 0.02,
    allowedSlots: ["frontLeft", "frontRight"],
    render: {
      shape: "bubble",
      primaryColor: 0xd9f7ff,
      accentColor: 0x9be7cd,
      width: 58,
      height: 66,
      alpha: 0.82,
    },
  },
] as const satisfies readonly DecorationDefinition[]

export type DecorationKey = (typeof decorations)[number]["key"]

export function getDecoration(key: DecorationKey): DecorationDefinition {
  const decoration = decorations.find((candidate) => candidate.key === key)
  if (decoration === undefined) {
    throw new DataLookupError("decoration", key)
  }
  return decoration
}

export function isDecorationKey(value: string): value is DecorationKey {
  return decorations.some((decoration) => decoration.key === value)
}

export function isDecorationSlotKey(value: string): value is DecorationSlotKey {
  return DECORATION_SLOT_KEYS.some((slot) => slot === value)
}

export function normalizeDecorationPlacements(
  values: readonly DecorationPlacementInput[],
): readonly DecorationPlacement[] {
  const placements: DecorationPlacement[] = []
  const occupiedSlots = new Set<DecorationSlotKey>()
  const placedDecorations = new Set<DecorationKey>()

  values.forEach((value) => {
    if (!isDecorationSlotKey(value.slot) || !isDecorationKey(value.decorationKey)) {
      return
    }
    const decoration = getDecoration(value.decorationKey)
    if (!decoration.allowedSlots.includes(value.slot)) {
      return
    }
    if (occupiedSlots.has(value.slot) || placedDecorations.has(value.decorationKey)) {
      return
    }
    occupiedSlots.add(value.slot)
    placedDecorations.add(value.decorationKey)
    placements.push({
      slot: value.slot,
      decorationKey: value.decorationKey,
    })
  })

  return placements
}

export function normalizeOwnedDecorationPlacements(
  values: readonly DecorationPlacementInput[],
  ownedDecorationKeys: readonly DecorationKey[],
): readonly DecorationPlacement[] {
  const ownedDecorationSet = new Set(ownedDecorationKeys)
  return normalizeDecorationPlacements(
    values.filter(
      (value) => isDecorationKey(value.decorationKey) && ownedDecorationSet.has(value.decorationKey),
    ),
  )
}
