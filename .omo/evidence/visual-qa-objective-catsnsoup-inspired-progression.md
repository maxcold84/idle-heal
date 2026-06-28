# Visual QA Objective Evidence - Cats & Soup-Inspired Progression

Verdict: PASS

Evidence was captured for the completed web/PixiJS UI with DOM panels. All required screenshots exist, are non-empty, have matching reference/actual dimensions per viewport, and the bundled visual QA image-diff script produced non-empty JSON for desktop and mobile. Direct screenshot inspection found no obvious blank rendering, fatal clipping, unexpected opaque/black alpha fill, or immediate CJK/Korean text blocker.

## Surface And Invocations

Surface: Web/PixiJS UI with DOM panels.

Screenshot inventory invocation:

```sh
for f in .omo/evidence/task-12-catsnsoup-desktop.png .omo/evidence/task-12-catsnsoup-mobile.png .omo/evidence/task-11-desktop.png .omo/evidence/task-11-mobile.png; do printf '%s\n' "$f"; test -s "$f" && stat -f 'bytes=%z' "$f" && sips -g pixelWidth -g pixelHeight "$f"; done
```

Diff availability invocation:

```sh
test -f /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/visual-qa/scripts/cli.ts && printf 'script=present\n' || printf 'script=missing\n'; command -v bun || true; bun --version 2>/dev/null || true
```

Desktop diff invocation:

```sh
bun /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/visual-qa/scripts/cli.ts image-diff .omo/evidence/task-11-desktop.png .omo/evidence/task-12-catsnsoup-desktop.png > .omo/evidence/visual-qa-desktop-diff-catsnsoup-inspired-progression.json
```

Mobile diff invocation:

```sh
bun /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/visual-qa/scripts/cli.ts image-diff .omo/evidence/task-11-mobile.png .omo/evidence/task-12-catsnsoup-mobile.png > .omo/evidence/visual-qa-mobile-diff-catsnsoup-inspired-progression.json
```

Source inspection invocation pattern:

```sh
sed -n '<range>' apps/web/src/game/ui/<file>
nl -ba apps/web/src/game/ui/<file> | sed -n '<range>'
sed -n '<range>' apps/web/e2e/<file>
nl -ba apps/web/e2e/<file> | sed -n '<range>'
```

## Screenshot Inventory

| Artifact | Path | Bytes | Dimensions | Status |
|---|---:|---:|---:|---|
| Desktop actual | `.omo/evidence/task-12-catsnsoup-desktop.png` | 88943 | 1280x800 | present, non-empty |
| Mobile actual | `.omo/evidence/task-12-catsnsoup-mobile.png` | 72047 | 375x812 | present, non-empty |
| Desktop reference | `.omo/evidence/task-11-desktop.png` | 83153 | 1280x800 | present, non-empty |
| Mobile reference | `.omo/evidence/task-11-mobile.png` | 66905 | 375x812 | present, non-empty |

## Diff Evidence

| Viewport | JSON Path | dimensionsMatch | diffRatio | similarityScore | alphaChannelIntact | Notes |
|---|---|---:|---:|---:|---:|---|
| Desktop | `.omo/evidence/visual-qa-desktop-diff-catsnsoup-inspired-progression.json` | true | 0.0915 | 91 | true | Hotspots concentrate in the left aquarium panel where task 12 adds progressed state, placed-decoration controls, and updated resource counts compared with task 11. |
| Mobile | `.omo/evidence/visual-qa-mobile-diff-catsnsoup-inspired-progression.json` | true | 0.2545 | 75 | true | Hotspots concentrate in the mobile aquarium panel where task 12 differs from task 11 by owned/placed controls and updated state; this is expected regression-reference drift, not a strict pixel target. |

The desktop JSON is 5415 bytes. The mobile JSON is 8147 bytes.

## Direct Screenshot Observations

Desktop actual (`1280x800`):

- HUD, language and motion controls, PixiJS aquarium tank, DOM side panel, reset button, and bottom menu all render.
- The active aquarium panel shows Korean labels, cards, and action buttons without obvious tofu glyphs, baseline clipping, or text overflow.
- New owned decoration controls fit into a two-column action grid; disabled buttons remain visually legible.
- Alpha/transparency appears intact visually: the tank, panel surfaces, and translucent controls do not show unexpected black or opaque fills; the diff script also reports `alphaChannelIntact: true`.

Mobile actual (`375x812`):

- HUD cards, reset button, language/motion controls, aquarium panel, Pixi tank, and bottom navigation render in the narrow viewport.
- Korean panel headings and body labels wrap naturally enough for this viewport; no one-syllable orphan heading pattern, missing glyphs, or obvious baseline clipping was observed.
- The panel is dense and scroll-oriented. A lower decoration card is partially visible at the bottom of the panel, but this reads as scroll continuation rather than a fatal clipped-control state.
- Bottom navigation labels fit their buttons and do not horizontally overflow.
- Alpha/transparency appears intact visually and in script output.

## Source Evidence Notes

- The relevant UI is rendered as live DOM elements with `createElement`, `createChoiceButton`, and `createActionButton`, not as a pasted raster image. Examples: `AquariumPanel.ts` lines 50-83 and 86-150, `CatCollectionPanel.ts` lines 28-79, `EquipmentPanel.ts` lines 42-92, `ExpeditionPanel.ts` lines 51-80 and 104-170, `CreatureDexPanel.ts` lines 24-51.
- Dense progression cards use reusable panel classes and shared button factories across panels. The aquarium placed-decoration controls are created from state and slot data in `AquariumPanel.ts` lines 92-136.
- CSS directly addresses narrow text and control wrapping: `.panel__stack` has `min-width: 0`; `.panel__meta`, `.choice-button`, `.action-button`, `.choice-button strong`, and `.choice-button span` use `overflow-wrap: anywhere`; mobile panel actions are reset to static positioning in `progression-panels.css` lines 1-73.
- Expedition preview uses constrained two-column grid tracks with `minmax(0, 1fr)` in `expedition-preview.css` lines 1-36.
- Discovery modal has viewport-constrained scrolling in `modal-overflow.css` lines 1-4.
- E2E coverage explicitly checks both `375x812` and `1280x800`, no horizontal overflow, no clipped controls, and no overlapping controls in `progression-panels.spec.ts` lines 10-52 and 82-180.
- Flow coverage captures task 12 final screenshots after progression actions and checks no horizontal overflow before mobile capture in `progression-flow.spec.ts` lines 20-79 and 140-142.

## Oracle A Input Summary - Design-System And Functional Integrity

Evidence supports a real DOM/Pixi implementation rather than a mock-only or faked-image substitute. The screenshots show live controls and a rendered tank, while source creates reusable DOM sections, buttons, grids, and state-driven cards. Styles reuse existing CSS variables such as `--space-2`, `--border-subtle`, `--surface-elevated`, and `--text-secondary`.

Functional traces exist in source and e2e tests for panel switching, cat training, equipment upgrade, expedition start/complete, modal reward claim, decoration purchase/place, milestone/event claim, persistence after reload, and legacy migration. This report did not rerun browser e2e tests because the task requested evidence capture from existing final screenshots plus source inspection.

## Oracle B Input Summary - Visual Fidelity And CJK Precision

Desktop and mobile screenshots are visually coherent against the task 11 reference as a regression baseline. Pixel diffs are explainable by expected state/content changes: resource counters, motion label, passive income value, owned decoration card state, and additional placement buttons. Korean text in the inspected screenshots remains legible with no obvious tofu, baseline clipping, or pathological one-character heading wrapping.

Hotspots should be interpreted as drift from the task 11 baseline, not necessarily defects, because task 12 intentionally changes the aquarium panel state and controls.

## manualQa

### surfaceEvidence

| scenario id | criterion reference | surface | exact invocation | verdict | artifactRefs |
|---|---|---|---|---|---|
| VQA-S1 | screenshot existence and dimensions | filesystem PNG metadata | `for f in .omo/evidence/task-12-catsnsoup-desktop.png .omo/evidence/task-12-catsnsoup-mobile.png .omo/evidence/task-11-desktop.png .omo/evidence/task-11-mobile.png; do printf '%s\n' "$f"; test -s "$f" && stat -f 'bytes=%z' "$f" && sips -g pixelWidth -g pixelHeight "$f"; done` | PASS | A1, A2, A3, A4 |
| VQA-S2 | bundled visual diff, desktop | visual QA script | `bun /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/visual-qa/scripts/cli.ts image-diff .omo/evidence/task-11-desktop.png .omo/evidence/task-12-catsnsoup-desktop.png > .omo/evidence/visual-qa-desktop-diff-catsnsoup-inspired-progression.json` | PASS | A1, A3, A5 |
| VQA-S3 | bundled visual diff, mobile | visual QA script | `bun /Users/hanseunghun/.codex/plugins/cache/sisyphuslabs/omo/4.13.0/skills/visual-qa/scripts/cli.ts image-diff .omo/evidence/task-11-mobile.png .omo/evidence/task-12-catsnsoup-mobile.png > .omo/evidence/visual-qa-mobile-diff-catsnsoup-inspired-progression.json` | PASS | A2, A4, A6 |
| VQA-S4 | direct desktop screenshot inspection | image viewer | `view_image /Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/task-12-catsnsoup-desktop.png` | PASS | A1 |
| VQA-S5 | direct mobile screenshot inspection | image viewer | `view_image /Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/task-12-catsnsoup-mobile.png` | PASS | A2 |
| VQA-S6 | relevant UI source inspection | filesystem source reads | `sed -n` and `nl -ba` over listed UI, CSS, and e2e files | PASS | A7 |

### adversarialCases

| scenario id | criterion reference | adversarial class | expected behavior | verdict | artifactRefs |
|---|---|---|---|---|---|
| VQA-A1 | missing or blank screenshots | absent/zero-byte input | Every PASS must use present, non-empty PNG evidence with dimensions | PASS | A1, A2, A3, A4 |
| VQA-A2 | viewport mismatch | reference/actual size mismatch | Diff JSON should report matching dimensions for each viewport | PASS | A5, A6 |
| VQA-A3 | alpha/transparency breakage | unexpected opaque or black fills | Diff JSON should preserve alpha and screenshots should show translucent panels/tank without black fills | PASS | A1, A2, A5, A6 |
| VQA-A4 | mobile CJK clipping/wrapping | Korean glyph clipping, tofu, one-character heading wraps, or horizontal overflow | Mobile screenshot and wrapping CSS should keep Korean text legible without obvious clipping or pathological wrap | PASS | A2, A7 |
| VQA-A5 | faked UI with raster substitute | pasted screenshot or static background image masquerading as UI | Source should create live DOM controls and state-driven panels | PASS | A7 |
| VQA-A6 | dense controls overlap | button/card overlap in progression panels | Screenshot should not show incoherent overlap; source/e2e should assert no overlap or clipping | PASS | A1, A2, A7 |

### artifactRefs

| id | kind | description | path |
|---|---|---|---|
| A1 | screenshot | Desktop actual final task 12 screenshot | `/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/task-12-catsnsoup-desktop.png` |
| A2 | screenshot | Mobile actual final task 12 screenshot | `/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/task-12-catsnsoup-mobile.png` |
| A3 | screenshot | Desktop task 11 polished regression reference | `/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/task-11-desktop.png` |
| A4 | screenshot | Mobile task 11 polished regression reference | `/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/task-11-mobile.png` |
| A5 | json | Desktop image-diff output | `/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/visual-qa-desktop-diff-catsnsoup-inspired-progression.json` |
| A6 | json | Mobile image-diff output | `/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/visual-qa-mobile-diff-catsnsoup-inspired-progression.json` |
| A7 | source-inspection | Source files inspected: AquariumPanel, CatCollectionPanel, EquipmentPanel, ExpeditionPanel, CreatureDexPanel, progression CSS, expedition preview CSS, modal overflow CSS, progression e2e specs | `/Users/hanseunghun/cod25new/01. idle-heal/apps/web/` |
| A8 | report | This objective visual QA evidence report | `/Users/hanseunghun/cod25new/01. idle-heal/.omo/evidence/visual-qa-objective-catsnsoup-inspired-progression.md` |

## Blockers

None for objective evidence capture.

## Residual Review Notes

The mobile diff ratio is higher than desktop because the actual screenshot has progressed-state placement controls where the task 11 reference has purchase buttons. Since the reference is explicitly a regression reference rather than a strict pixel-perfect target, this is not treated as a fatal issue in this evidence capture.
