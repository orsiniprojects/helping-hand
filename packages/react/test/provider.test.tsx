import { act, fireEvent, render, screen } from '@testing-library/react'
import * as React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { HelpingHandProvider } from '../src/provider'
import { useHelpingHand } from '../src/use-helping-hand'
import type { UseHelpingHandReturn } from '../src/types'

let hh: UseHelpingHandReturn
function Probe() {
  hh = useHelpingHand()
  return <output data-testid="active">{String(hh.active)}</output>
}

afterEach(() => {
  document.documentElement.removeAttribute('data-hh-active')
  vi.restoreAllMocks()
})

describe('HelpingHandProvider', () => {
  it('renders children verbatim and adds no DOM of its own before activation', () => {
    render(
      <HelpingHandProvider>
        <main>app content</main>
      </HelpingHandProvider>,
    )
    expect(screen.getByText('app content')).toBeDefined()
    expect(document.querySelector('[data-hh-overlay]')).toBeNull()
    expect(document.documentElement.hasAttribute('data-hh-active')).toBe(false)
  })

  it('useHelpingHand drives the engine: activate mounts core chrome, deactivate unwinds it', () => {
    render(
      <HelpingHandProvider>
        <Probe />
      </HelpingHandProvider>,
    )
    expect(screen.getByTestId('active').textContent).toBe('false')
    act(() => hh.activate())
    expect(screen.getByTestId('active').textContent).toBe('true')
    expect(document.querySelector('[data-hh-overlay]')).not.toBeNull()
    expect(document.documentElement.hasAttribute('data-hh-active')).toBe(true)
    act(() => hh.deactivate())
    expect(screen.getByTestId('active').textContent).toBe('false')
    expect(document.querySelector('[data-hh-overlay]')).toBeNull()
  })

  it('throws a descriptive error when the hook is used outside the Provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<Probe />)).toThrow(/useHelpingHand.*<HelpingHand\.Provider>/)
  })

  it('keeps callbacks fresh across re-renders (ref plumbing, not construct-time capture)', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { rerender } = render(
      <HelpingHandProvider onActiveChange={first}>
        <Probe />
      </HelpingHandProvider>,
    )
    rerender(
      <HelpingHandProvider onActiveChange={second}>
        <Probe />
      </HelpingHandProvider>,
    )
    act(() => hh.activate())
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledWith(true)
    act(() => hh.deactivate())
  })

  it('passes mount-time core config through (shortcut activates the engine)', () => {
    render(
      <HelpingHandProvider shortcut="shift+slash">
        <Probe />
      </HelpingHandProvider>,
    )
    fireEvent.keyDown(window, { code: 'Slash', shiftKey: true })
    expect(screen.getByTestId('active').textContent).toBe('true')
    act(() => hh.deactivate())
  })

  it('destroys the engine on unmount (mode off, chrome gone, shortcut dead)', () => {
    const { unmount } = render(
      <HelpingHandProvider shortcut="shift+slash">
        <Probe />
      </HelpingHandProvider>,
    )
    act(() => hh.activate())
    unmount()
    expect(document.querySelector('[data-hh-overlay]')).toBeNull()
    expect(document.documentElement.hasAttribute('data-hh-active')).toBe(false)
    fireEvent.keyDown(window, { code: 'Slash', shiftKey: true })
    expect(document.documentElement.hasAttribute('data-hh-active')).toBe(false)
  })

  it('is StrictMode-safe: one engine, one overlay', () => {
    render(
      <React.StrictMode>
        <HelpingHandProvider>
          <Probe />
        </HelpingHandProvider>
      </React.StrictMode>,
    )
    act(() => hh.activate())
    expect(document.querySelectorAll('[data-hh-overlay]')).toHaveLength(1)
    act(() => hh.deactivate())
  })

  it('maps zIndex to --hh-z on <html> and cleans it up', () => {
    const { unmount } = render(<HelpingHandProvider zIndex={1234} />)
    expect(document.documentElement.style.getPropertyValue('--hh-z')).toBe('1234')
    unmount()
    expect(document.documentElement.style.getPropertyValue('--hh-z')).toBe('')
  })

  it('dev-warns on nested Providers', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(
      <HelpingHandProvider>
        <HelpingHandProvider>
          <span>inner</span>
        </HelpingHandProvider>
      </HelpingHandProvider>,
    )
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('nested'))
  })

  it('StrictMode + shortcut: exactly one live listener, cleaned on unmount', () => {
    const { unmount } = render(
      <React.StrictMode>
        <HelpingHandProvider shortcut="shift+slash">
          <Probe />
        </HelpingHandProvider>
      </React.StrictMode>,
    )
    fireEvent.keyDown(window, { code: 'Slash', shiftKey: true })
    expect(document.documentElement.hasAttribute('data-hh-active')).toBe(true)
    act(() => hh.deactivate())
    unmount()
    fireEvent.keyDown(window, { code: 'Slash', shiftKey: true })
    expect(document.documentElement.hasAttribute('data-hh-active')).toBe(false)
  })

  it('warns once (not twice) for a nested Provider under StrictMode', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(
      <React.StrictMode>
        <HelpingHandProvider>
          <HelpingHandProvider>
            <span>inner</span>
          </HelpingHandProvider>
        </HelpingHandProvider>
      </React.StrictMode>,
    )
    expect(warn.mock.calls.filter(([m]) => String(m).includes('nested'))).toHaveLength(1)
  })
})
