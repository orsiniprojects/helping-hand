import { act, fireEvent, render, screen } from '@testing-library/react'
import * as React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { HelpingHandProvider } from '../src/provider'
import { HelpingHandButton } from '../src/button'

afterEach(() => {
  document.documentElement.removeAttribute('data-hh-active')
  vi.restoreAllMocks()
})

function App(props: { button?: React.ReactNode }) {
  return <HelpingHandProvider>{props.button ?? <HelpingHandButton />}</HelpingHandProvider>
}

describe('HelpingHand.Button', () => {
  it('renders a real labelled toggle button, exempt from suppression', () => {
    render(<App />)
    const btn = screen.getByRole('button', { name: 'Explore this page' })
    expect(btn.tagName).toBe('BUTTON')
    expect(btn.getAttribute('type')).toBe('button')
    expect(btn.hasAttribute('data-hh-ui')).toBe(true)
    expect(btn.hasAttribute('data-hh-trigger')).toBe(true)
    expect(btn.getAttribute('aria-pressed')).toBe('false')
    expect(btn.textContent).toBe('?')
  })

  it('click toggles the mode on and off — even while suppression is active', () => {
    render(<App />)
    const btn = screen.getByRole('button', { name: 'Explore this page' })
    fireEvent.click(btn)
    expect(document.documentElement.hasAttribute('data-hh-active')).toBe(true)
    expect(btn.getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(btn)   // interceptor installed now; data-hh-ui keeps the button live
    expect(document.documentElement.hasAttribute('data-hh-active')).toBe(false)
  })

  it('floating maps to stylesheet hooks; default is non-floating', () => {
    const { rerender } = render(<App />)
    let btn = screen.getByRole('button', { name: 'Explore this page' })
    expect(btn.hasAttribute('data-floating')).toBe(false)
    rerender(<App button={<HelpingHandButton floating position="top-left" />} />)
    btn = screen.getByRole('button', { name: 'Explore this page' })
    expect(btn.hasAttribute('data-floating')).toBe(true)
    expect(btn.getAttribute('data-position')).toBe('top-left')
  })

  it('labels.trigger override renames it; custom children replace the glyph', () => {
    render(
      <HelpingHandProvider labels={{ trigger: 'Explain!' }}>
        <HelpingHandButton>❓</HelpingHandButton>
      </HelpingHandProvider>,
    )
    const btn = screen.getByRole('button', { name: 'Explain!' })
    expect(btn.textContent).toBe('❓')
  })

  it('user onClick runs first and can cancel the toggle via preventBaseUIHandler()', () => {
    const onClick = vi.fn((e: React.MouseEvent & { preventBaseUIHandler?: () => void }) => {
      e.preventBaseUIHandler?.()
    })
    render(<App button={<HelpingHandButton onClick={onClick} />} />)
    fireEvent.click(screen.getByRole('button', { name: 'Explore this page' }))
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(document.documentElement.hasAttribute('data-hh-active')).toBe(false)
  })

  it('render prop swaps the element while keeping behavior', () => {
    render(<App button={<HelpingHandButton render={<a href="#help" />} />} />)
    const link = document.querySelector('a[data-hh-trigger]')!
    expect(link).not.toBeNull()
    fireEvent.click(link)
    expect(document.documentElement.hasAttribute('data-hh-active')).toBe(true)
    act(() => {})
  })
})
