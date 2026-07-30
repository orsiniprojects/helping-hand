# @helpinghand/core

A primitive for building explore-mode interfaces. Frameworks can build adapters on top (like React bindings in `@helpinghand/react`), but this is the vanilla engine powering them all.

## Install

```bash
npm install @helpinghand/core
```

## Usage

```ts
import { createHelpingHand } from '@helpinghand/core'
import '@helpinghand/core/styles.css'

const hh = createHelpingHand({ shortcut: 'shift+slash' })
hh.registerZone(document.querySelector('#toolbar')!, {
  id: 'toolbar',
  label: 'Toolbar',
})
document.querySelector('#help-button')!.addEventListener('click', () => hh.toggle())
hh.subscribe((state) => console.log(state))
```

For the full spec and API documentation, see [the documentation](./docs).

React bindings and other framework adapters are in `@helpinghand/react`.
