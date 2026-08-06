import type { Metadata } from 'next'
import Link from 'next/link'
import { HelpingHandZone } from '@helpinghand/react'
import { CodeBlock } from '../../../components/code-block'

export const metadata: Metadata = { title: 'Getting started' }

const INSTALL = `pnpm add @helpinghand/react @helpinghand/core @base-ui/react`

const USAGE = `'use client' // only needed in YOUR file if you pass event handlers as props here

import { HelpingHand } from '@helpinghand/react'
import '@helpinghand/core/styles.css'  // optional: highlight + scrim defaults
import '@helpinghand/react/styles.css' // optional: explainer + trigger defaults

export function App() {
  return (
    <HelpingHand.Provider presentation="auto" sheetMedia="(max-width: 640px)">
      <HelpingHand.Zone id="editor-toolbar" label="Editor toolbar" content={<ToolbarExplainer />}>
        <Toolbar />
      </HelpingHand.Zone>
      <HelpingHand.Button floating />
    </HelpingHand.Provider>
  )
}`

export default function GettingStartedPage() {
  return (
    <>
      <h1>Getting started</h1>

      <HelpingHandZone
        id="gs-install"
        label="Install instructions"
        content={
          <p>
            Three packages: the React bindings, the framework-free engine, and Base UI (a peer —
            explainers compose its Popover and Drawer parts). Both stylesheets are optional.
          </p>
        }
        render={<section aria-labelledby="install-h" />}
      >
        <h2 id="install-h">Install</h2>
        <CodeBlock code={INSTALL} label="Install command" />
        <p>
          Peer dependencies: <code>react &gt;= 18</code>, <code>react-dom &gt;= 18</code>,{' '}
          <code>@base-ui/react ^1.3.0</code>.
        </p>
      </HelpingHandZone>

      <HelpingHandZone
        id="gs-usage"
        label="Basic usage"
        content={
          <p>
            Provider constructs the engine (client-side, once). Zone registers a region and holds
            its content. Button toggles the mode. That is the entire mental model.
          </p>
        }
        render={<section aria-labelledby="usage-h" />}
      >
        <h2 id="usage-h">Use</h2>
        <CodeBlock code={USAGE} label="Usage example" />
        <ul>
          <li>
            Import BOTH stylesheets (they are separate packages) — or neither, for fully bespoke
            CSS.
          </li>
          <li>
            <code>content</code> mounts when a zone opens and unmounts when it closes — in-content
            state is ephemeral, and <code>React.lazy</code> content loads on first open naturally.
          </li>
          <li>
            <code>{'render={<section className="toolbar" />}'}</code> merges zone behavior onto
            your own element — zero added DOM.
          </li>
          <li>
            Zones may mount and unmount freely while the mode is active — lists, tabs, route
            changes. The registry is live.
          </li>
        </ul>
      </HelpingHandZone>

      <section aria-labelledby="ssr-h">
        <h2 id="ssr-h">SSR, RSC, and this very site</h2>
        <p>
          Every helpinghand component is a client component, but your <code>children</code> and{' '}
          <code>content</code> stay server-rendered. This site is a statically exported Next App
          Router app, and the zone markup is in the HTML before any JavaScript runs — view source.
          In server component files, import the flat names (<code>HelpingHandZone</code>,{' '}
          <code>HelpingHandButton</code>); the <code>HelpingHand.*</code> namespace is for client
          files.
        </p>
        <p>
          The engine is constructed in an effect after hydration. Mount-time Provider props
          (cursor, scrim, container, shortcut, the four core label keys) require a remount to
          change — the full split is in the <Link href="/docs/api/">API reference</Link>.
        </p>
      </section>

      <p>
        Next: the <Link href="/playground/">playground</Link> shows every hard case live.
      </p>
    </>
  )
}
