# @helpinghand/core

Framework-free explore-mode engine: freeze the app, click anything, learn what it is. Not a tour — the user chooses what to ask about, in any order.

This package owns everything hard — input suppression, zone geometry, the highlight overlay, the keyboard/screen-reader surface, announcements — and knows nothing about content or frameworks. React bindings live in [`@helpinghand/react`](https://www.npmjs.com/package/@helpinghand/react); other adapters can be built on the same engine. It is fully usable standalone in vanilla JS.

## Install

```bash
npm install @helpinghand/core
```

## Use

```ts
import { createHelpingHand } from '@helpinghand/core'
import '@helpinghand/core/styles.css' // optional default styles — skip for fully bespoke CSS

const hh = createHelpingHand({
  shortcut: 'shift+slash', // opt-in keyboard toggle (off by default)
  onZoneOpenChange: (zoneId) => renderMyExplainer(zoneId), // content is YOUR job in vanilla
  onZoneMiss: (point) => console.log('help wanted at', point),
})

const unregister = hh.registerZone(document.querySelector('#toolbar')!, {
  id: 'toolbar',
  label: 'Toolbar', // the accessible name of the zone's overlay proxy
})

document.querySelector('#help-button')!.addEventListener('click', () => hh.toggle())
```

While active: app handlers are suppressed at window capture phase (native scrolling stays untouched — page and inner containers), every registered zone shows a highlight proxy, and clicking a zone (or focusing its proxy and pressing Enter) reports it via `onZoneOpenChange`. Rendering an explainer surface is the adapter's job — that's exactly what `@helpinghand/react` adds.

## API

`createHelpingHand(config)` → engine with:

- `activate()` / `deactivate()` / `toggle()` — mode control; zero listeners or observers while off (a configured `shortcut` costs exactly one keydown listener).
- `openZone(id)` / `close()` — programmatic explainer state (activates first if needed; scrolls the zone into view).
- `registerZone(element, { id?, label?, disabled? })` → `unregister()` — live registry; mount/unmount any time, including while active.
- `subscribe(fn)` / `getState()` — `{ active: false } | { active: true, openZoneId, hoveredZoneId }`.
- `requestMeasure()` — escape hatch for untracked continuous transforms.
- `destroy()` — full teardown.

Config: `cursor`, `scrim`, `container`, `shortcut`, `labels` (all announcement strings — the i18n surface), `onActiveChange`, `onZoneOpenChange`, `onZoneMiss`.

## Styling & theming

The optional stylesheet lives in `@layer helpinghand`, so your unlayered CSS outranks it with zero specificity games. Every state is targetable via data attributes:

| Hook | Where | Meaning |
| --- | --- | --- |
| `[data-hh-active]` | `<html>` | explore mode is on |
| `[data-hh-highlight][data-state="idle\|hovered\|open"]` | overlay proxies | per-zone highlight + state |
| `[data-hh-hover]` | the zone element | pointer is over this zone |
| `[data-hh-zone]` | zone elements | registered zone (adapter-set) |
| `[data-hh-ui]` | our UI roots | exempt from suppression |
| `[data-hh-live]` | live region | screen-reader announcements |

Custom properties (set them on `:root` or any ancestor):

| Variable | Default | Notes |
| --- | --- | --- |
| `--hh-highlight-color` | `#4f46e5` | outline + derived fill |
| `--hh-highlight-radius` | `6px` | proxy corner radius |
| `--hh-highlight-bg` | state-derived | ⚠ read via an inline `var()` on the proxy — override the VARIABLE (e.g. `[data-hh-highlight][data-state='open'] { --hh-highlight-bg: … }`); direct `background:` rules won't take |
| `--hh-focus-color` | `#b45309` | proxy focus-visible ring |
| `--hh-scrim-color` | `rgb(0 0 0 / 0.25)` | optional scrim (`scrim: true`) |

The highlight transition is cancelled under `prefers-reduced-motion: reduce`.

## Docs

Full documentation, live playground, and the a11y contract: **https://orsiniprojects.github.io/helping-hand/**

MIT
