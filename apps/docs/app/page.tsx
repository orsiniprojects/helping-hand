import Link from 'next/link'
import { HelpingHandZone } from '@helpinghand/react'
import { CodeBlock } from '../components/code-block'

const QUICKSTART = `import { HelpingHand } from '@helpinghand/react'
import '@helpinghand/core/styles.css'
import '@helpinghand/react/styles.css'

export function App() {
  return (
    <HelpingHand.Provider>
      <HelpingHand.Zone
        id="editor-toolbar"
        label="Editor toolbar"
        content={<p>Format text, insert media, or run commands.</p>}
      >
        <Toolbar />
      </HelpingHand.Zone>
      <HelpingHand.Button floating />
    </HelpingHand.Provider>
  )
}`

export default function LandingPage() {
  return (
    <main>
      <HelpingHandZone
        id="hero"
        label="What helpinghand is"
        content={
          <div>
            <p>
              This hero is a <strong>zone</strong>. You clicked it in explore mode, so instead of
              selecting text you got this <strong>explainer</strong> — that interaction is the whole
              product.
            </p>
            <p>
              <Link href="/playground/">Try the playground →</Link>
            </p>
          </div>
        }
        render={<section className="hero" />}
      >
        <h1>Freeze your app. Click anything. Learn what it is.</h1>
        <p>
          helpinghand adds an <strong>explore mode</strong> to any web app: toggle it on and clicks
          stop reaching the app — they reveal explanations instead. Windows 95&apos;s
          &ldquo;What&apos;s This?&rdquo; crossed with the DevTools inspector, rebuilt as a headless
          library. User-directed exploration. <strong>Not a tour.</strong>
        </p>
        <p>
          Press the <strong>?</strong> button in the corner — this page explains itself.
        </p>
      </HelpingHandZone>

      <HelpingHandZone
        id="features"
        label="Feature list"
        content={
          <p>
            Each claim on these cards is enforced by a test — the playground page doubles as the
            repo&apos;s Playwright fixture.
          </p>
        }
        render={<section aria-labelledby="features-h" />}
      >
        <h2 id="features-h">Why it holds up</h2>
        <ul className="feature-grid">
          <li>
            <h3>One rule</h3>
            <p>While active, app interactions never fire. No passthrough exceptions — interactive explainer content is the sanctioned escape hatch.</p>
          </li>
          <li>
            <h3>Native scroll survives</h3>
            <p>Capture-phase suppression, not a glass pane: page and inner containers keep momentum scrolling.</p>
          </li>
          <li>
            <h3>Headless over Base UI</h3>
            <p>Explainers are Base UI Popover/Drawer parts with per-part prop pass-through. No second vocabulary.</p>
          </li>
          <li>
            <h3>Zero footprint off</h3>
            <p>Mode off means no listeners, no observers, no wrapper cost. CI enforces it.</p>
          </li>
          <li>
            <h3>A11y is functionality</h3>
            <p>Focusable proxies, live-region announcements, a strict focus contract. Keyboard and screen readers are first-class.</p>
          </li>
          <li>
            <h3>SSR / RSC safe</h3>
            <p>Zones wrap server-rendered content. This site is a statically exported Next app — view source.</p>
          </li>
        </ul>
      </HelpingHandZone>

      <HelpingHandZone
        id="quickstart"
        label="Quickstart code"
        content={
          <p>
            The real thing: a Provider, one Zone with content, and the floating trigger.{' '}
            <Link href="/docs/getting-started/">Getting started →</Link>
          </p>
        }
        render={<section aria-labelledby="quickstart-h" />}
      >
        <h2 id="quickstart-h">Quickstart</h2>
        <CodeBlock code={QUICKSTART} label="Quickstart example" />
      </HelpingHandZone>
    </main>
  )
}
