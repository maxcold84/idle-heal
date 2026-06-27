# 고양이 해저탐험단 Design System

## 1. Atmosphere & Identity

A cozy underwater observatory where small cat explorers drift through clear blue water and bring gentle discoveries home. The signature is lantern-soft depth: layered blue water, milky light rays, round control panels, and small vector characters that feel calm rather than dramatic.

## 2. Color

### Palette

| Role | Token | Light | Dark | Usage |
|------|-------|-------|------|-------|
| Surface/primary | --surface-primary | #E8F8FF | #082A3A | Outer HTML shell |
| Surface/secondary | --surface-secondary | #C7ECF8 | #0D3D51 | HUD and panel washes |
| Surface/elevated | --surface-elevated | #F8FDFF | #123F50 | Modals and active panels |
| Text/primary | --text-primary | #12313C | #F5FCFF | Main labels |
| Text/secondary | --text-secondary | #3D6672 | #B8DDE7 | Secondary copy |
| Text/tertiary | --text-tertiary | #6F929B | #76A8B7 | Disabled and locked text |
| Border/default | --border-default | #8CCDDD | #2A6070 | Panel outlines |
| Border/subtle | --border-subtle | #B9E6EF | #1A5263 | Inner separations |
| Accent/primary | --accent-primary | #FFB85C | #FFD28A | Primary actions and focus |
| Accent/hover | --accent-hover | #F39D3D | #FFE0A8 | Hover actions |
| Accent/secondary | --accent-secondary | #7AD7B5 | #9BE7CD | Research and discovery highlights |
| Status/success | --status-success | #3EAD83 | #86E6BF | Successful claims |
| Status/warning | --status-warning | #D7832F | #FFD28A | Not enough currency |
| Status/error | --status-error | #C75D5D | #F5A1A1 | Invalid actions |
| Status/info | --status-info | #3A9DC3 | #91D8F0 | Expedition status |

### Rules

- Blue surfaces build the water mood; warm amber is only for clear actions or coin values.
- Research and discovery use seafoam, never the main amber action color.
- No purple, horror-black, neon, or single-hue gradients in the MVP.

## 3. Typography

### Scale

| Level | Size | Weight | Line Height | Tracking | Usage |
|-------|------|--------|-------------|----------|-------|
| Display | 32px / 2rem | 700 | 1.15 | 0 | App title |
| H1 | 26px / 1.625rem | 700 | 1.2 | 0 | Major panel title |
| H2 | 21px / 1.3125rem | 650 | 1.3 | 0 | Section headings |
| H3 | 17px / 1.0625rem | 650 | 1.35 | 0 | Card titles |
| Body/lg | 16px / 1rem | 500 | 1.55 | 0 | Primary UI text |
| Body | 14px / 0.875rem | 450 | 1.5 | 0 | Default overlay text |
| Body/sm | 12px / 0.75rem | 450 | 1.45 | 0 | Metadata |
| Caption | 11px / 0.6875rem | 650 | 1.35 | 0.04em | Labels and tags |
| Overline | 10px / 0.625rem | 700 | 1.3 | 0.08em | Small uppercase tags |

### Font Stack

- Primary: ui-rounded, "SF Pro Rounded", "Nunito", system-ui, sans-serif
- Mono: "SFMono-Regular", Consolas, monospace

### Rules

- Letter spacing is zero except small uppercase labels.
- Game panels use compact type; the canvas carries the spacious feeling.

## 4. Spacing & Layout

### Base Unit

All spacing derives from a base of 4px.

| Token | Value | Usage |
|-------|-------|-------|
| --space-1 | 4px | Tiny icon-to-label gaps |
| --space-2 | 8px | Compact inline groups |
| --space-3 | 12px | Button padding |
| --space-4 | 16px | Panel padding |
| --space-5 | 20px | Card groups |
| --space-6 | 24px | Desktop panel padding |
| --space-8 | 32px | Major UI regions |
| --space-10 | 40px | Canvas-safe offset |
| --space-12 | 48px | Large modal spacing |

### Grid

- Max content width: full viewport for the game canvas; overlay panels cap at 420px.
- Breakpoints: mobile under 720px uses bottom-sheet panels; desktop uses left-side panels.
- Safe areas: overlay UI respects dynamic viewport height and mobile safe-area insets.

### Rules

- Buttons and repeated tiles have stable min sizes to avoid layout shift.
- The canvas is full-screen and never placed inside a decorative card.

## 5. Components

### HUD Stat
- **Structure**: compact label, value, optional status line.
- **Variants**: currency, level, expedition.
- **Spacing**: --space-2 inline gap, --space-3 padding.
- **States**: default and updating.
- **Accessibility**: values are mirrored in DOM text.
- **Motion**: opacity or transform only for updates.

### Bottom Menu Button
- **Structure**: native button with concise text label.
- **Variants**: default, active.
- **Spacing**: --space-3 horizontal padding, --space-2 vertical padding.
- **States**: hover, active, focus, disabled.
- **Accessibility**: aria-pressed marks active screen.
- **Motion**: 160ms transform and background transition.

### Game Panel
- **Structure**: fixed overlay section with heading, content list, and actions.
- **Variants**: expedition, cats, equipment, aquarium, dex.
- **Spacing**: --space-4 mobile, --space-6 desktop.
- **States**: visible, hidden, disabled action, warning.
- **Accessibility**: semantic headings and native form controls.
- **Motion**: transform and opacity on open/close.

### Mobile Utility Row
- **Structure**: compact language, motion, and debug controls above mobile panels.
- **Variants**: closed debug chip and open sync bottom sheet.
- **Spacing**: --space-2 gaps, --space-3 viewport edge inset.
- **States**: default, focused, debug open.
- **Accessibility**: controls keep full aria labels when visible text is shortened.
- **Motion**: no layout animation; controls reposition through stable fixed regions.

### Sticky Panel Actions
- **Structure**: primary panel actions sit in a bottom sticky action band inside scrollable panels.
- **Variants**: expedition start, expedition complete, aquarium upgrade.
- **Spacing**: --space-3 internal gap, --space-4 panel edge padding.
- **States**: enabled, disabled, focused.
- **Accessibility**: native buttons remain in the panel reading order.
- **Motion**: action feedback uses the existing transform-only tap ripple.

### Floating Feedback
- **Structure**: fixed overlay layer with short reward or tap feedback labels.
- **Variants**: shell reward, research reward, discovery, tap ring.
- **Spacing**: anchored to interaction point or viewport center.
- **States**: entering, drifting, fading.
- **Accessibility**: reward values are also reflected in HUD and modal text.
- **Motion**: transform and opacity only, disabled to a short fade for reduced motion.

### Discovery Modal
- **Structure**: centered modal with creature name, rarity, description, and actions.
- **Variants**: new creature and duplicate-safe no-op hidden state.
- **Spacing**: --space-6 padding, --space-3 action gap.
- **States**: visible, dismissed, open dex.
- **Accessibility**: dialog role with labeled title and native buttons.
- **Motion**: opacity and scale only.

## 6. Motion & Interaction

### Timing

| Type | Duration | Easing | Usage |
|------|----------|--------|-------|
| Micro | 120ms | cubic-bezier(0.2, 0, 0.2, 1) | Button press |
| Standard | 220ms | cubic-bezier(0.16, 1, 0.3, 1) | Panel state changes |
| Ambient | 600ms+ | sine-like ticker motion | Bubbles, fish, light rays |

### Rules

- DOM motion uses transform and opacity only.
- PixiJS ambient animation is slow, looping, and non-threatening.
- Respect reduced motion by slowing particles and avoiding sudden panel movement.

## 7. Depth & Surface

### Strategy

Mixed: tonal-shift for water and panels, with soft borders for readable controls. Shadows are limited to translucent blue glows on overlay panels.

| Level | Value | Usage |
|-------|-------|-------|
| Subtle glow | 0 8px 24px rgba(10, 83, 112, 0.18) | HUD and panels |
| Modal glow | 0 24px 80px rgba(4, 39, 56, 0.28) | Offline reward modal |
| Border | 1px solid var(--border-subtle) | Buttons and tiles |
