import { act, render, screen } from '@testing-library/react'
import * as React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { HelpingHandProvider } from '../src/provider'
import { HelpingHandZone } from '../src/zone'
import { useHelpingHand } from '../src/use-helping-hand'
import type { UseHelpingHandReturn } from '../src/types'

let hh: UseHelpingHandReturn
function Probe() {
  hh = useHelpingHand()
  return null
}

function App(props: { children?: React.ReactNode }) {
  return (
    <HelpingHandProvider>
      <Probe />
      {props.children}
    </HelpingHandProvider>
  )
}

afterEach(() => {
  document.documentElement.removeAttribute('data-hh-active')
  vi.restoreAllMocks()
})

describe('HelpingHand.Zone', () => {
  it('renders a plain div wrapper with data-hh-zone and the children inside', () => {
    render(
      <App>
        <HelpingHandZone id="z1" label="Zone one">
          <span>inside</span>
        </HelpingHandZone>
      </App>,
    )
    const wrapper = document.querySelector('div[data-hh-zone]')!
    expect(wrapper).not.toBeNull()
    expect(wrapper.contains(screen.getByText('inside'))).toBe(true)
    expect(wrapper.getAttribute('data-zone-id')).toBe('z1')  // stamped by core at registration
  })

  it('render prop merges zone behavior onto the integrator element — zero added DOM', () => {
    render(
      <App>
        <HelpingHandZone id="z1" label="Zone one" render={<section className="toolbar" />}>
          <span>inside</span>
        </HelpingHandZone>
      </App>,
    )
    const section = document.querySelector('section.toolbar')!
    expect(section.hasAttribute('data-hh-zone')).toBe(true)
    expect(section.getAttribute('data-zone-id')).toBe('z1')
    expect(document.querySelector('div[data-hh-zone]')).toBeNull()
  })

  it('registers with the engine: activating shows a labelled overlay proxy; unmount removes it', () => {
    const { rerender } = render(
      <App>
        <HelpingHandZone id="z1" label="Zone one"><b>a</b></HelpingHandZone>
      </App>,
    )
    act(() => hh.activate())
    const proxy = document.querySelector('[data-hh-highlight][data-zone-id="z1"]')!
    expect(proxy).not.toBeNull()
    expect(proxy.getAttribute('aria-label')).toBe('Zone one')
    rerender(<App />)
    expect(document.querySelector('[data-hh-highlight][data-zone-id="z1"]')).toBeNull()
    act(() => hh.deactivate())
  })

  it('generates a hydration-safe id when none is given', () => {
    render(
      <App>
        <HelpingHandZone label="Auto"><b>a</b></HelpingHandZone>
      </App>,
    )
    const wrapper = document.querySelector('[data-hh-zone]')!
    expect(wrapper.getAttribute('data-zone-id')).toMatch(/^hh-/)
  })

  it('disabled zones register but stay inert (no proxy, openZone is a no-op)', () => {
    render(
      <App>
        <HelpingHandZone id="z1" label="Off" disabled><b>a</b></HelpingHandZone>
      </App>,
    )
    act(() => hh.activate())
    expect(document.querySelector('[data-hh-highlight][data-zone-id="z1"]')).toBeNull()
    act(() => hh.openZone('z1'))
    expect(hh.openZoneId).toBeNull()
    act(() => hh.deactivate())
  })

  it('forwards the ref to the rendered element', () => {
    const ref = React.createRef<HTMLDivElement>()
    render(
      <App>
        <HelpingHandZone id="z1" label="Zone one" ref={ref}><b>a</b></HelpingHandZone>
      </App>,
    )
    expect(ref.current).toBe(document.querySelector('[data-hh-zone]'))
  })

  it('dev-warns when label is missing', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(
      <App>
        <HelpingHandZone id="unlabelled"><b>a</b></HelpingHandZone>
      </App>,
    )
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('unlabelled'))
  })
})
