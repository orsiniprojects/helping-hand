import type { Metadata } from 'next'
import { HelpingHandZone } from '@helpinghand/react'

export const metadata: Metadata = { title: 'Theming' }

export default function ThemingPage() {
  return (
    <>
      <h1>Theming</h1>
      <p>
        Both optional stylesheets live in <code>@layer helpinghand</code>, so any unlayered CSS you
        write outranks them with zero specificity games. Skip the imports entirely for fully
        bespoke styling — every state is reachable through data attributes, and every default is a{' '}
        <code>--hh-*</code> custom property.
      </p>

      <HelpingHandZone
        id="theming-vars"
        label="Theming variables"
        content={
          <p>
            Set these on <code>:root</code> (or any ancestor) to retheme without touching a
            selector the library owns. The highlight background is special: override the VARIABLE,
            not the background property.
          </p>
        }
        render={<section aria-labelledby="vars-h" />}
      >
        <h2 id="vars-h">Custom properties</h2>
        <h3>@helpinghand/core/styles.css — highlights and scrim</h3>
        <table>
          <thead>
            <tr><th>Variable</th><th>Default</th><th>Notes</th></tr>
          </thead>
          <tbody>
            <tr><td><code>--hh-highlight-color</code></td><td><code>#4f46e5</code></td><td>outline + derived fill</td></tr>
            <tr><td><code>--hh-highlight-radius</code></td><td><code>6px</code></td><td>proxy corner radius</td></tr>
            <tr><td><code>--hh-highlight-bg</code></td><td>state-derived</td><td>read via an inline <code>var()</code> on the proxy — override the variable per state (e.g. <code>{'[data-hh-highlight][data-state=\'open\'] { --hh-highlight-bg: … }'}</code>); direct <code>background:</code> rules will not take</td></tr>
            <tr><td><code>--hh-focus-color</code></td><td><code>#b45309</code></td><td>focus-visible rings (proxies, close button, FAB)</td></tr>
            <tr><td><code>--hh-scrim-color</code></td><td><code>rgb(0 0 0 / 0.25)</code></td><td>with the Provider <code>scrim</code> option</td></tr>
          </tbody>
        </table>
        <h3>@helpinghand/react/styles.css — explainers and trigger</h3>
        <table>
          <thead>
            <tr><th>Variable</th><th>Default</th><th>Applies to</th></tr>
          </thead>
          <tbody>
            <tr><td><code>--hh-explainer-bg</code> / <code>--hh-explainer-fg</code></td><td><code>#ffffff</code> / <code>#1f2937</code></td><td>popover + sheet surface</td></tr>
            <tr><td><code>--hh-explainer-border</code></td><td><code>rgb(0 0 0 / 0.12)</code></td><td>popover border + arrow</td></tr>
            <tr><td><code>--hh-explainer-radius</code> / <code>--hh-explainer-padding</code></td><td><code>10px</code> / <code>12px 14px</code></td><td>popover box</td></tr>
            <tr><td><code>--hh-explainer-shadow</code></td><td>elevation shadows</td><td>popover + sheet</td></tr>
            <tr><td><code>--hh-sheet-radius</code> / <code>--hh-sheet-padding</code> / <code>--hh-sheet-handle</code></td><td><code>16px</code> / <code>24px 16px 16px</code> / <code>rgb(0 0 0 / 0.28)</code></td><td>bottom sheet + drag handle</td></tr>
            <tr><td><code>--hh-close-bg</code> / <code>--hh-close-fg</code> / <code>--hh-close-bg-hover</code></td><td>≥3:1 grays</td><td>sheet close button</td></tr>
            <tr><td><code>--hh-fab-size</code> / <code>--hh-fab-bg</code> / <code>--hh-fab-fg</code> / <code>--hh-fab-bg-active</code> / <code>--hh-fab-shadow</code></td><td>48px FAB</td><td><code>&lt;HelpingHand.Button floating&gt;</code></td></tr>
            <tr><td><code>--hh-z</code></td><td><code>2147483000</code></td><td>stacking base — or pass the <code>zIndex</code> prop</td></tr>
          </tbody>
        </table>
      </HelpingHandZone>

      <section aria-labelledby="attrs-h">
        <h2 id="attrs-h">State hooks (data attributes)</h2>
        <table>
          <thead>
            <tr><th>Hook</th><th>Where</th><th>Meaning</th></tr>
          </thead>
          <tbody>
            <tr><td><code>[data-hh-active]</code></td><td><code>&lt;html&gt;</code></td><td>explore mode is on</td></tr>
            <tr><td><code>[data-hh-highlight][data-state=&quot;idle|hovered|open&quot;]</code></td><td>overlay proxies</td><td>per-zone highlight + state</td></tr>
            <tr><td><code>[data-hh-zone]</code> / <code>[data-hh-hover]</code></td><td>zone elements</td><td>registered / pointer over it</td></tr>
            <tr><td><code>[data-hh-explainer]</code></td><td>explainer root</td><td>with <code>[data-presentation=&quot;popover|sheet&quot;]</code> on the popup</td></tr>
            <tr><td><code>[data-hh-arrow]</code></td><td>popover arrow</td><td>its <code>data-side</code> is physical only: <code>top|bottom|left|right</code></td></tr>
            <tr><td><code>[data-hh-close]</code> / <code>[data-hh-trigger]</code></td><td>close button / trigger</td><td>+ <code>[data-floating]</code>, <code>[data-position]</code> on the FAB</td></tr>
          </tbody>
        </table>
        <p>
          Motion: core cancels its highlight transition under{' '}
          <code>prefers-reduced-motion: reduce</code>; the react sheet ships no animations in v1 —
          any you add should come with their own reduced-motion cancel.
        </p>
      </section>
    </>
  )
}
