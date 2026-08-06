import type { Metadata } from 'next'
import { HelpingHandZone } from '@helpinghand/react'

export const metadata: Metadata = { title: 'Accessibility' }

export default function AccessibilityPage() {
  return (
    <>
      <h1>Accessibility</h1>
      <p>
        A11y is functionality here, not polish — the keyboard and screen-reader surfaces are the
        same mechanism as the visuals, so they cannot drift apart.
      </p>

      <HelpingHandZone
        id="a11y-contract"
        label="The accessibility contract"
        content={
          <p>
            This section is itself a zone — you may be reading its explainer right now, having
            reached it by keyboard. The proxy you activated is a real button in the accessibility
            tree.
          </p>
        }
        render={<section aria-labelledby="contract-h" />}
      >
        <h2 id="contract-h">The contract</h2>
        <ul>
          <li>
            Every zone gets a focusable overlay proxy: <code>role=&quot;button&quot;</code>, named
            by the zone <code>label</code>, in document order, with{' '}
            <code>aria-haspopup=&quot;dialog&quot;</code> and live <code>aria-expanded</code>.
            Missing labels dev-warn.
          </li>
          <li>
            Mode transitions are announced through a polite live region (&quot;Explore mode on — 12
            topics…&quot;), with a proper singular form. Every string is overridable via the
            Provider <code>labels</code> prop — the i18n surface.
          </li>
          <li>
            <strong>Focus contract:</strong> open moves focus into the explainer; close returns it
            to the zone proxy; exit returns it to the trigger. Focus is never dropped.
          </li>
          <li>
            App content STAYS in the accessibility tree while exploring — no{' '}
            <code>aria-hidden</code>, no <code>inert</code>. Reading the app is harmless context;
            activation is already suppressed.
          </li>
          <li>
            Mobile screen readers reach proxies by swipe; double-tap routes through the standard
            click path. On phones explainers open as bottom sheets with a close button.
          </li>
          <li>
            Keyboard reaches every zone — including zones fully covered by nested children that a
            pointer can never hit.
          </li>
        </ul>
      </HelpingHandZone>

      <section aria-labelledby="keys-h">
        <h2 id="keys-h">Keyboard map (mode on)</h2>
        <table>
          <thead>
            <tr><th>Key</th><th>Action</th></tr>
          </thead>
          <tbody>
            <tr><td><kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd></td><td>move between zone proxies in document order</td></tr>
            <tr><td><kbd>Enter</kbd> / <kbd>Space</kbd></td><td>open the focused zone&apos;s explainer (focus moves inside)</td></tr>
            <tr><td><kbd>Escape</kbd></td><td>close the explainer, then exit the mode (the ladder)</td></tr>
            <tr><td>configured shortcut</td><td>toggle the mode (opt-in; this site uses <kbd>Shift</kbd>+<kbd>/</kbd>)</td></tr>
          </tbody>
        </table>
        <p>
          The default stylesheets keep highlights at ≥3:1 non-text contrast, and this site&apos;s
          own palette passes axe in every explore-mode state — enforced in CI.
        </p>
      </section>
    </>
  )
}
