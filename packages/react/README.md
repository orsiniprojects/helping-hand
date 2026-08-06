# @helpinghand/react

React bindings for [helpinghand](https://www.npmjs.com/package/@helpinghand/core) — explore mode for your app: freeze it, click anything, learn what it is. Not a tour.

## Install

```bash
pnpm add @helpinghand/react @helpinghand/core @base-ui/react
```

`react >= 18`, `react-dom >= 18`, and `@base-ui/react ^1.3.0` are peer dependencies.

## Use

```tsx
'use client' // only needed in YOUR file if you pass event handlers as props here

import { HelpingHand } from '@helpinghand/react'
import '@helpinghand/core/styles.css'  // optional: highlight + scrim defaults
import '@helpinghand/react/styles.css' // optional: explainer + trigger defaults
// (two sheets because they're two packages — skip either or both for bespoke CSS)

export function App() {
  return (
    <HelpingHand.Provider presentation="auto" sheetMedia="(max-width: 640px)">
      <HelpingHand.Zone id="editor-toolbar" label="Editor toolbar" content={<ToolbarExplainer />}>
        <Toolbar />
      </HelpingHand.Zone>
      <HelpingHand.Button floating />
    </HelpingHand.Provider>
  )
}
```

- All components are client components; your `children` and `content` stay server-rendered in RSC apps. In server component files, import the flat names (`HelpingHandZone`, `HelpingHandButton`) rather than the `HelpingHand.*` namespace object.
- Explainer `content` mounts when a zone opens and unmounts when it closes — in-content state is ephemeral, and `React.lazy` content loads on first open naturally.
- **`content` renders at the Provider, not at the zone.** The single explainer host is a sibling of your app tree, so React context from providers nested INSIDE `<HelpingHand.Provider>` does not reach content. Mount context the content needs above the Provider, or share state through an external store.
- Zero added DOM: `render={<section className="toolbar" />}` merges zone behavior onto your own element.
- Explainers render through Base UI parts — customize with `popoverProps` / `sheetProps` in [Base UI's own per-part vocabulary](https://base-ui.com/react/components/popover). No second vocabulary.
- Hooks: `useHelpingHand()` for custom triggers and "take me there" buttons; `useHelpingHandZone()` beneath `<HelpingHand.Zone>`.
- `labels`: the four core announcement keys (`announceEnter`, `announceEnterOne`, `announceExit`, `fallbackZoneLabel`) are mount-time (the engine captures them at construction — remount the Provider to change them); `trigger` and `close` are reactive.

## Theming

Everything is data attributes + `--hh-*` custom properties inside `@layer helpinghand` — your CSS outranks it by default. Highlight/scrim variables live in `@helpinghand/core`'s sheet (see its README — including the `--hh-highlight-bg` inline-`var()` note). This package's sheet adds:

| Variable | Default | Applies to |
| --- | --- | --- |
| `--hh-explainer-bg` / `--hh-explainer-fg` | `#ffffff` / `#1f2937` | popover + sheet surface |
| `--hh-explainer-border` | `rgb(0 0 0 / 0.12)` | popover border + arrow |
| `--hh-explainer-radius` | `10px` | popover corners |
| `--hh-explainer-shadow` | elevation shadows | popover + sheet |
| `--hh-explainer-padding` | `12px 14px` | popover padding |
| `--hh-sheet-radius` / `--hh-sheet-padding` | `16px` / `24px 16px 16px` | bottom sheet |
| `--hh-sheet-handle` | `rgb(0 0 0 / 0.28)` | sheet drag handle |
| `--hh-close-bg` / `--hh-close-fg` / `--hh-close-bg-hover` | ≥3:1 grays | sheet close button |
| `--hh-fab-size` / `--hh-fab-bg` / `--hh-fab-fg` / `--hh-fab-bg-active` / `--hh-fab-shadow` | 48px FAB | `<HelpingHand.Button floating>` |
| `--hh-focus-color` | `#b45309` | focus-visible rings |
| `--hh-z` | `2147483000` | stacking base (also settable via the `zIndex` prop) |

State hooks this package adds: `[data-hh-explainer]` (explainer root), `[data-presentation="popover"|"sheet"]`, `[data-hh-arrow]` (note: its `data-side` uses physical values `top|bottom|left|right` only), `[data-hh-close]`, `[data-hh-trigger]` (+ `[data-floating]`, `[data-position]`).

## Docs

Full documentation, live playground, and the a11y contract: **https://orsiniprojects.github.io/helping-hand/**

MIT
