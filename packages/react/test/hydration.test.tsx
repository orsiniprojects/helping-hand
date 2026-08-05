import { act } from '@testing-library/react'
import * as React from 'react'
import { renderToString } from 'react-dom/server'
import { hydrateRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { HelpingHand, useHelpingHand } from '../src/index'
import type { UseHelpingHandReturn } from '../src/types'

let hh: UseHelpingHandReturn
function Probe() {
  hh = useHelpingHand()
  return null
}

function Page() {
  return (
    <HelpingHand.Provider>
      <Probe />
      <main>
        <HelpingHand.Zone id="toolbar" label="Toolbar" content={<p>Hydrated content</p>}>
          <button type="button">App button</button>
        </HelpingHand.Zone>
      </main>
      <HelpingHand.Button />
    </HelpingHand.Provider>
  )
}

describe('hydration', () => {
  let root: Root | undefined
  let container: HTMLDivElement

  afterEach(() => {
    act(() => root?.unmount())
    container.remove()
    document.documentElement.removeAttribute('data-hh-active')
  })

  it('hydrates server markup with zero mismatches and zero recoverable errors', async () => {
    container = document.createElement('div')
    document.body.appendChild(container)
    container.innerHTML = renderToString(<Page />)

    const consoleErrors: unknown[][] = []
    const recoverable: unknown[] = []
    const spy = vi.spyOn(console, 'error').mockImplementation((...args) => consoleErrors.push(args))
    await act(async () => {
      root = hydrateRoot(container, <Page />, {
        onRecoverableError: (err) => recoverable.push(err),
      })
    })
    spy.mockRestore()
    expect(recoverable).toEqual([])
    expect(consoleErrors).toEqual([])

    // Post-hydration sanity: the engine exists client-side and the full pipeline works.
    await act(async () => hh.activate())
    expect(document.querySelector('[data-hh-overlay]')).not.toBeNull()
    expect(document.querySelector('[data-hh-highlight][data-zone-id="toolbar"]')).not.toBeNull()
    await act(async () => hh.deactivate())
  })
})
