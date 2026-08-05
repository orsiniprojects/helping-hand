# @helpinghand/react

React bindings for [helpinghand](../core) — explore mode for your app: freeze it, click anything, learn what it is. Not a tour.

## Install

```bash
pnpm add @helpinghand/react @helpinghand/core @base-ui/react
```

`react >= 18`, `react-dom >= 18`, and `@base-ui/react ^1.3.0` are peer dependencies.

## Use

```tsx
'use client' // only needed in YOUR file if you pass event handlers as props here

import { HelpingHand } from '@helpinghand/react'
import '@helpinghand/react/styles.css' // optional default styles — skip for fully bespoke CSS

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

- All components are client components; your `children` and `content` stay server-rendered in RSC apps.
- Explainer `content` mounts when a zone opens and unmounts when it closes — in-content state is ephemeral, and `React.lazy` content loads on first open naturally.
- Zero added DOM: `render={<section className="toolbar" />}` merges zone behavior onto your own element.
- Explainers render through Base UI parts — customize with `popoverProps` / `sheetProps` in [Base UI's own per-part vocabulary](https://base-ui.com/react/components/popover). No second vocabulary.
- Hooks: `useHelpingHand()` for custom triggers and "take me there" buttons; `useHelpingHandZone()` beneath `<HelpingHand.Zone>`.

## Theming

Everything is data attributes + `--hh-*` custom properties inside `@layer helpinghand` — your CSS outranks it by default. Highlight proxy background is themable via `--hh-highlight-bg` (an inline `var()` on the proxy — direct `background` rules won't take). Explainer variables: `--hh-explainer-bg/fg/border/radius/shadow/padding`, sheet: `--hh-sheet-radius/padding/handle`, trigger FAB: `--hh-fab-size/bg/fg/bg-active`, stacking: `--hh-z`.

Full docs land with the docs site (Milestone 3).
