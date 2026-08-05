import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import * as React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { HelpingHandProvider } from '../src/provider'
import { HelpingHandZone } from '../src/zone'
import { useHelpingHand } from '../src/use-helping-hand'
import type { HelpingHandProviderProps, UseHelpingHandReturn } from '../src/types'

let hh: UseHelpingHandReturn
function Probe() {
  hh = useHelpingHand()
  return null
}

function App(props: {
  providerProps?: Partial<HelpingHandProviderProps>
  zoneOneContent?: React.ReactNode
  zones?: React.ReactNode
}) {
  return (
    <HelpingHandProvider {...props.providerProps}>
      <Probe />
      <HelpingHandZone id="z1" label="Zone one" content={props.zoneOneContent ?? <p>Explains one</p>}>
        <button type="button">One</button>
      </HelpingHandZone>
      <HelpingHandZone id="z2" label="Zone two" content={<p>Explains two</p>}>
        <button type="button">Two</button>
      </HelpingHandZone>
      {props.zones}
    </HelpingHandProvider>
  )
}

const explainer = () => document.querySelector('[data-hh-explainer]')

afterEach(() => {
  document.documentElement.removeAttribute('data-hh-active')
  vi.restoreAllMocks()
})

describe('explainer host — popover', () => {
  it('mounts nothing while closed; a zone click opens the popover with the zone content', async () => {
    render(<App />)
    act(() => hh.activate())
    expect(explainer()).toBeNull()
    fireEvent.click(screen.getByText('One'))
    expect(await screen.findByText('Explains one')).toBeDefined()
    const container = explainer()!
    expect(container.hasAttribute('data-hh-ui')).toBe(true)
    expect(container.hasAttribute('data-hh-overlay')).toBe(true)
    const popup = document.querySelector('[data-presentation="popover"]')!
    expect(popup.getAttribute('aria-label')).toBe('Zone one')
    expect(popup.getAttribute('role')).toBe('dialog')
  })

  it('clicking another zone switches the content; clicking empty space closes but stays active', async () => {
    render(<App />)
    act(() => hh.activate())
    fireEvent.click(screen.getByText('One'))
    await screen.findByText('Explains one')
    fireEvent.click(screen.getByText('Two'))
    await screen.findByText('Explains two')
    expect(screen.queryByText('Explains one')).toBeNull()
    fireEvent.click(document.body)
    await waitFor(() => expect(explainer()).toBeNull())
    expect(hh.active).toBe(true)
  })

  it('content stays live while open (prop updates flow through the meta store)', async () => {
    const { rerender } = render(<App zoneOneContent={<p>v1</p>} />)
    act(() => hh.activate())
    fireEvent.click(screen.getByText('One'))
    await screen.findByText('v1')
    rerender(<App zoneOneContent={<p>v2</p>} />)
    await screen.findByText('v2')
    expect(screen.queryByText('v1')).toBeNull()
  })

  it('Escape inside the popup closes ONE ladder step and returns focus to the zone proxy', async () => {
    render(<App />)
    act(() => hh.activate())
    fireEvent.click(screen.getByText('One'))
    const content = await screen.findByText('Explains one')
    fireEvent.keyDown(content, { key: 'Escape', bubbles: true })
    await waitFor(() => expect(explainer()).toBeNull())
    expect(hh.active).toBe(true)   // one step: explainer closed, mode still on
    await waitFor(() =>
      expect(document.activeElement?.getAttribute('data-zone-id')).toBe('z1'),
    )
  })

  it('closes gracefully when the open zone unmounts', async () => {
    function Dynamic() {
      hh = useHelpingHand()
      const [mounted, setMounted] = React.useState(true)
      return (
        <>
          <button type="button" data-hh-ui="" onClick={() => setMounted(false)}>kill</button>
          {mounted && (
            <HelpingHandZone id="temp" label="Temp" content={<p>Temp content</p>}>
              <i>t</i>
            </HelpingHandZone>
          )}
        </>
      )
    }
    render(
      <HelpingHandProvider>
        <Dynamic />
      </HelpingHandProvider>,
    )
    act(() => hh.activate())
    act(() => hh.openZone('temp'))
    await screen.findByText('Temp content')
    fireEvent.click(screen.getByText('kill'))   // data-hh-ui → click is exempt from suppression
    await waitFor(() => expect(explainer()).toBeNull())
    expect(hh.active).toBe(true)
    act(() => hh.deactivate())
  })

  it('merges zoneDefaults.popoverProps under per-zone popoverProps and renders the default arrow', async () => {
    render(
      <HelpingHandProvider zoneDefaults={{ popoverProps: { popup: { id: 'from-defaults', className: 'themed' } } }}>
        <Probe />
        <HelpingHandZone
          id="z1"
          label="Zone one"
          content={<p>Explains one</p>}
          popoverProps={{ popup: { id: 'from-zone' }, arrow: true }}
        >
          <button type="button">One</button>
        </HelpingHandZone>
      </HelpingHandProvider>,
    )
    act(() => hh.activate())
    fireEvent.click(screen.getByText('One'))
    await screen.findByText('Explains one')
    const popup = document.querySelector('[data-presentation="popover"]')!
    expect(popup.id).toBe('from-zone')                       // zone wins
    expect(popup.classList.contains('themed')).toBe(true)    // untouched default survives
    expect(document.querySelector('[data-hh-arrow]')).not.toBeNull()
  })
})
