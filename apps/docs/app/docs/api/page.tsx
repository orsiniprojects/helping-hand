import type { Metadata } from 'next'
import Link from 'next/link'
import { HelpingHandZone } from '@helpinghand/react'
import { CodeBlock } from '../../../components/code-block'

export const metadata: Metadata = { title: 'API' }

const HOOKS = `useHelpingHand(): {
  active: boolean
  openZoneId: string | null
  activate(): void; deactivate(): void; toggle(): void
  openZone(id: string): void; close(): void
}

useHelpingHandZone(options): {
  id: string                    // the resolved zone id
  ref: React.RefCallback<Element>
  zoneProps: { 'data-hh-zone': '' }
}`

export default function ApiPage() {
  return (
    <>
      <h1>API reference</h1>
      <p>
        This page mirrors the shipped types in <code>@helpinghand/react</code> — if a prop is not
        listed here, it does not exist.
      </p>

      <HelpingHandZone
        id="api-provider"
        label="Provider reference"
        content={
          <p>
            Props marked mount-time are captured when the engine is constructed (client-side, in an
            effect) — change them by remounting the Provider. Reactive props apply on re-render.
            The three callbacks are always live.
          </p>
        }
        render={<section aria-labelledby="provider-h" />}
      >
        <h2 id="provider-h">HelpingHand.Provider</h2>
        <table>
          <thead>
            <tr>
              <th>Prop</th>
              <th>Type</th>
              <th>Lifecycle</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><code>cursor</code></td><td><code>CursorConfig</code></td><td>mount-time</td><td>any CSS cursor value, a {'{ default, overZone }'} pair, or <code>false</code>; default <code>help</code></td></tr>
            <tr><td><code>scrim</code></td><td><code>boolean</code></td><td>mount-time</td><td>dim behind highlights; default <code>false</code></td></tr>
            <tr><td><code>container</code></td><td><code>HTMLElement</code></td><td>mount-time</td><td>overlay portal target; default <code>&lt;body&gt;</code></td></tr>
            <tr><td><code>shortcut</code></td><td><code>string</code></td><td>mount-time</td><td>opt-in mode toggle (e.g. <code>&quot;shift+slash&quot;</code>); off by default; costs one keydown listener while off</td></tr>
            <tr><td><code>presentation</code></td><td><code>&apos;auto&apos; | &apos;popover&apos; | &apos;sheet&apos;</code></td><td>reactive</td><td>zone default; <code>auto</code> switches per <code>sheetMedia</code></td></tr>
            <tr><td><code>sheetMedia</code></td><td><code>string</code></td><td>reactive</td><td>default <code>(max-width: 640px)</code></td></tr>
            <tr><td><code>zoneDefaults</code></td><td><code>{'{ popoverProps?, sheetProps? }'}</code></td><td>reactive</td><td>defaults cascade; per-zone props merge per part over these</td></tr>
            <tr><td><code>labels</code></td><td><code>Partial&lt;HelpingHandReactLabels&gt;</code></td><td>mixed</td><td>core announcement keys are mount-time; <code>trigger</code> and <code>close</code> are reactive</td></tr>
            <tr><td><code>zIndex</code></td><td><code>number</code></td><td>reactive</td><td>sets <code>--hh-z</code> on the root element</td></tr>
            <tr><td><code>onActiveChange</code> / <code>onZoneOpenChange</code> / <code>onZoneMiss</code></td><td>callbacks</td><td>always live</td><td>the complete event surface — nothing is persisted by the library</td></tr>
          </tbody>
        </table>
      </HelpingHandZone>

      <section aria-labelledby="zone-h">
        <h2 id="zone-h">HelpingHand.Zone</h2>
        <table>
          <thead>
            <tr>
              <th>Prop</th>
              <th>Type</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><code>id</code></td><td><code>string</code></td><td>the ZONE id (analytics, <code>openZone</code>), not the DOM id — set a DOM id via <code>render</code>. Defaults to a hydration-safe generated id</td></tr>
            <tr><td><code>label</code></td><td><code>string</code></td><td>accessible name of the zone (dev-warns when missing)</td></tr>
            <tr><td><code>content</code></td><td><code>ReactNode</code></td><td>the explainer; server components welcome</td></tr>
            <tr><td><code>presentation</code></td><td><code>&apos;auto&apos; | &apos;popover&apos; | &apos;sheet&apos;</code></td><td>per-zone override</td></tr>
            <tr><td><code>popoverProps</code></td><td>per-part bag</td><td><code>root / portal / positioner / popup / arrow</code> — Base UI Popover vocabulary. Host-owned and typed out: <code>open</code>, <code>onOpenChange</code>, positioner <code>anchor</code>, popup <code>finalFocus</code></td></tr>
            <tr><td><code>sheetProps</code></td><td>per-part bag</td><td><code>root / portal / viewport / popup / content</code> — Base UI Drawer vocabulary; the sheet is non-modal by default (native scroll and zone switching stay intact); opt back in via <code>sheetProps.root.modal</code></td></tr>
            <tr><td><code>disabled</code></td><td><code>boolean</code></td><td>registered but inert</td></tr>
            <tr><td><code>render</code></td><td>element / function</td><td>Base UI render-prop convention — merge zone behavior onto YOUR element instead of the default <code>&lt;div data-hh-zone&gt;</code></td></tr>
            <tr><td>…div props</td><td></td><td>everything else lands on the rendered element</td></tr>
          </tbody>
        </table>
      </section>

      <section aria-labelledby="button-h">
        <h2 id="button-h">HelpingHand.Button</h2>
        <p>
          A real <code>&lt;button&gt;</code> that toggles the mode and reflects it via{' '}
          <code>aria-pressed</code>. <code>floating</code> + <code>position</code> opt into the
          stylesheet FAB; <code>render</code> swaps in your own element; or skip it entirely and
          drive <code>useHelpingHand()</code> from your own UI.
        </p>
      </section>

      <section aria-labelledby="hooks-h">
        <h2 id="hooks-h">Hooks</h2>
        <CodeBlock code={HOOKS} label="Hook signatures" />
        <p>
          <code>useHelpingHand()</code> powers custom triggers and &quot;take me there&quot;
          buttons; <code>useHelpingHandZone(options)</code> is the primitive beneath{' '}
          <code>&lt;HelpingHand.Zone&gt;</code>.
        </p>
      </section>

      <section aria-labelledby="content-h">
        <h2 id="content-h">Where content renders</h2>
        <p>
          One explainer host serves every zone — 200 zones never mean 200 mounted popovers. The
          host lives at the Provider, as a sibling of your app tree. Consequence:{' '}
          <strong>
            React context from providers nested inside your app does not reach explainer content
          </strong>
          . Mount context the content needs above <code>HelpingHand.Provider</code>, or share
          state through an external store. The <Link href="/playground/">playground</Link>{' '}
          demonstrates both patterns.
        </p>
      </section>

      <section aria-labelledby="clicks-h">
        <h2 id="clicks-h">The click table</h2>
        <table>
          <thead>
            <tr>
              <th>Click target (mode on)</th>
              <th>Result</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>a zone</td><td>its explainer opens (deepest zone wins under nesting)</td></tr>
            <tr><td>another zone while one is open</td><td>the explainer switches</td></tr>
            <tr><td>empty space, explainer open</td><td>the explainer closes — silently</td></tr>
            <tr><td>empty space, nothing open</td><td><code>onZoneMiss(point)</code> — free telemetry on missing help</td></tr>
          </tbody>
        </table>
        <p>
          Escape closes the open explainer; Escape again exits the mode. Focus is never dropped —
          see <Link href="/docs/accessibility/">Accessibility</Link>.
        </p>
      </section>
    </>
  )
}
