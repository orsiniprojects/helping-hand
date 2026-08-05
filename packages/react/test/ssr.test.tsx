// @vitest-environment node
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { HelpingHand } from '../src/index'

function Page() {
  return (
    <HelpingHand.Provider shortcut="shift+slash" zIndex={50}>
      <main>
        <HelpingHand.Zone id="toolbar" label="Toolbar" content={<p>Server content</p>}>
          <button type="button">App button</button>
        </HelpingHand.Zone>
        <HelpingHand.Zone id="chart" label="Chart" render={<section className="chart" />}>
          <svg aria-hidden="true" />
        </HelpingHand.Zone>
      </main>
      <HelpingHand.Button />
    </HelpingHand.Provider>
  )
}

describe('server rendering (no DOM at all)', () => {
  it('renderToString succeeds — no window/document access during render', () => {
    expect(typeof window).toBe('undefined') // proves the environment is honest
    const html = renderToString(<Page />)
    expect(html).toContain('App button')
    expect(html).toContain('data-hh-zone')          // zone hook renders the attribute server-side
    expect(html).toContain('class="chart"')          // render prop preserved
    expect(html).toContain('data-hh-trigger')        // Button server-renders
    expect(html).toContain('aria-pressed="false"')
    expect(html).not.toContain('Server content')     // explainer content only mounts on open
    expect(html).not.toContain('data-hh-explainer')
    expect(html).not.toContain('data-hh-overlay')    // core chrome is client-only
  })
})
