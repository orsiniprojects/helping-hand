import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import * as React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { HelpingHandProvider } from '../src/provider'
import { HelpingHandZone } from '../src/zone'
import { useHelpingHand } from '../src/use-helping-hand'
import type { HelpingHandProviderProps, UseHelpingHandReturn } from '../src/types'

const SHEET_MEDIA = '(max-width: 640px)'

let hh: UseHelpingHandReturn
function Probe() {
  hh = useHelpingHand()
  return null
}

function App(props: {
  providerProps?: Partial<HelpingHandProviderProps>
  zoneProps?: Record<string, unknown>
}) {
  return (
    <HelpingHandProvider {...props.providerProps}>
      <Probe />
      <HelpingHandZone id="z1" label="Zone one" content={<p>Sheet content</p>} {...props.zoneProps}>
        <button type="button">One</button>
      </HelpingHandZone>
    </HelpingHandProvider>
  )
}

const sheet = () => document.querySelector('[data-presentation="sheet"]')

afterEach(() => {
  document.documentElement.removeAttribute('data-hh-active')
  act(() => setMediaQuery(SHEET_MEDIA, false))
  vi.restoreAllMocks()
})

describe('explainer host — sheet', () => {
  it('auto presentation renders the sheet when sheetMedia matches', async () => {
    setMediaQuery(SHEET_MEDIA, true)
    render(<App />)
    act(() => hh.activate())
    fireEvent.click(screen.getByText('One'))
    await screen.findByText('Sheet content')
    const popup = sheet()!
    expect(popup).not.toBeNull()
    const container = popup.closest('[data-hh-ui][data-hh-overlay][data-hh-explainer]')
    expect(container).not.toBeNull()
    expect(popup.getAttribute('aria-label')).toBe('Zone one')
    expect(popup.getAttribute('role')).toBe('dialog')
  })

  it('the sheet carries a labelled close affordance that closes one step', async () => {
    setMediaQuery(SHEET_MEDIA, true)
    render(<App />)
    act(() => hh.activate())
    fireEvent.click(screen.getByText('One'))
    await screen.findByText('Sheet content')
    const close = document.querySelector('[data-hh-close]') as HTMLElement
    expect(close.getAttribute('aria-label')).toBe('Close')
    fireEvent.click(close)
    await waitFor(() => expect(sheet()).toBeNull())
    expect(hh.active).toBe(true)
  })

  it('per-zone presentation="sheet" forces the sheet on desktop media', async () => {
    setMediaQuery(SHEET_MEDIA, false)
    render(<App zoneProps={{ presentation: 'sheet' }} />)
    act(() => hh.activate())
    fireEvent.click(screen.getByText('One'))
    await screen.findByText('Sheet content')
    expect(sheet()).not.toBeNull()
  })

  it('provider presentation="popover" pins the popover even when sheetMedia matches', async () => {
    setMediaQuery(SHEET_MEDIA, true)
    render(<App providerProps={{ presentation: 'popover' }} />)
    act(() => hh.activate())
    fireEvent.click(screen.getByText('One'))
    await screen.findByText('Sheet content')
    expect(sheet()).toBeNull()
    expect(document.querySelector('[data-presentation="popover"]')).not.toBeNull()
  })

  it('a custom sheetMedia string is respected and switches live', async () => {
    const media = '(max-width: 900px)'
    setMediaQuery(media, false)
    render(<App providerProps={{ sheetMedia: media }} />)
    act(() => hh.activate())
    fireEvent.click(screen.getByText('One'))
    await screen.findByText('Sheet content')
    expect(sheet()).toBeNull()
    act(() => setMediaQuery(media, true))
    await waitFor(() => expect(sheet()).not.toBeNull())
  })

  it('sheetProps pass through per part (zone over provider defaults)', async () => {
    setMediaQuery(SHEET_MEDIA, true)
    render(
      <App
        providerProps={{ zoneDefaults: { sheetProps: { popup: { className: 'themed' } } } }}
        zoneProps={{ sheetProps: { popup: { id: 'from-zone' }, viewport: { className: 'viewport-themed' } } }}
      />,
    )
    act(() => hh.activate())
    fireEvent.click(screen.getByText('One'))
    await screen.findByText('Sheet content')
    const popup = sheet()!
    expect(popup.id).toBe('from-zone')
    expect(popup.classList.contains('themed')).toBe(true)
    const container = popup.closest('[data-hh-ui][data-hh-overlay][data-hh-explainer]')!
    expect(container.classList.contains('viewport-themed')).toBe(true)
  })
})
