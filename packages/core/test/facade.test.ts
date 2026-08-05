import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createHelpingHand, type HelpingHand } from '../src/index'

describe('createHelpingHand facade', () => {
  let hh: HelpingHand
  let zoneEl: HTMLElement
  let onActiveChange: ReturnType<typeof vi.fn>
  let onZoneOpenChange: ReturnType<typeof vi.fn>
  let onZoneMiss: ReturnType<typeof vi.fn>

  beforeEach(() => {
    vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => (fn(0), 1))
    vi.stubGlobal('cancelAnimationFrame', () => {})
    document.body.innerHTML = ''
    document.documentElement.removeAttribute('data-hh-active')
    onActiveChange = vi.fn()
    onZoneOpenChange = vi.fn()
    onZoneMiss = vi.fn()
    hh = createHelpingHand({ shortcut: 'shift+slash', onActiveChange, onZoneOpenChange, onZoneMiss })
    zoneEl = document.body.appendChild(document.createElement('button'))
    hh.registerZone(zoneEl, { id: 'z1', label: 'Zone one' })
  })

  afterEach(() => hh.destroy())

  it('activate wires everything; deactivate unwinds everything', () => {
    hh.activate()
    expect(document.documentElement.hasAttribute('data-hh-active')).toBe(true)
    expect(document.querySelector('[data-hh-overlay]')).not.toBeNull()
    expect(document.head.querySelector('style[data-hh-cursor]')).not.toBeNull()
    expect(document.querySelector('[data-hh-live]')!.textContent).toContain('1')
    expect(onActiveChange).toHaveBeenCalledWith(true)
    hh.deactivate()
    expect(document.documentElement.hasAttribute('data-hh-active')).toBe(false)
    expect(document.querySelector('[data-hh-overlay]')).toBeNull()
    expect(document.head.querySelector('style[data-hh-cursor]')).toBeNull()
    expect(onActiveChange).toHaveBeenCalledWith(false)
  })

  it('zone click opens; a closing miss is silent; a true miss reports; Esc ladder works', () => {
    hh.activate()
    zoneEl.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    expect(onZoneOpenChange).toHaveBeenCalledWith('z1')
    expect(hh.getState()).toMatchObject({ active: true, openZoneId: 'z1' })
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: 1, clientY: 2 }))
    expect(onZoneOpenChange).toHaveBeenCalledWith(null)
    expect(onZoneMiss).not.toHaveBeenCalled()          // closing click ≠ telemetry (spec §2 click table)
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: 3, clientY: 4 }))
    expect(onZoneMiss).toHaveBeenCalledTimes(1)
    expect(onZoneMiss).toHaveBeenCalledWith({ x: 3, y: 4 })
    zoneEl.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }))
    expect(hh.getState()).toMatchObject({ active: true, openZoneId: null })
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }))
    expect(hh.getState()).toEqual({ active: false })
  })

  it('announces the singular label when exactly one zone is registered', () => {
    hh.activate()
    expect(document.querySelector('[data-hh-live]')!.textContent).toContain('1 topic.')
    hh.deactivate()
    const extra = hh.registerZone(document.body.appendChild(document.createElement('div')), { id: 'z2' })
    hh.activate()
    expect(document.querySelector('[data-hh-live]')!.textContent).toContain('2 topics')
    extra()
  })

  it('hover stamps data-hh-hover on the zone element', () => {
    hh.activate()
    zoneEl.dispatchEvent(new PointerEvent('pointermove', { bubbles: true }))
    expect(zoneEl.hasAttribute('data-hh-hover')).toBe(true)
    document.body.dispatchEvent(new PointerEvent('pointermove', { bubbles: true }))
    expect(zoneEl.hasAttribute('data-hh-hover')).toBe(false)
  })

  it('openZone while inactive activates, opens, and scrolls into view', () => {
    const scroll = vi.fn()
    zoneEl.scrollIntoView = scroll
    hh.openZone('z1')
    expect(hh.getState()).toMatchObject({ active: true, openZoneId: 'z1' })
    expect(scroll).toHaveBeenCalledWith({ block: 'nearest' })
  })

  it('openZone is a no-op for disabled zones', () => {
    hh.registerZone(document.body.appendChild(document.createElement('div')), { id: 'dz', disabled: true })
    hh.openZone('dz')
    expect(hh.getState()).toEqual({ active: false })
  })

  it('exit restores focus to the element focused at activation', () => {
    const trigger = document.body.appendChild(document.createElement('button'))
    trigger.focus()
    hh.activate()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', cancelable: true }))
    expect(document.activeElement?.hasAttribute('data-hh-highlight')).toBe(true)
    hh.deactivate()
    expect(document.activeElement).toBe(trigger)
  })

  it('shortcut toggles from off; open zone unregistering auto-closes', () => {
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Slash', shiftKey: true, cancelable: true }))
    expect(hh.getState()).toMatchObject({ active: true })
    const off = hh.registerZone(document.body.appendChild(document.createElement('div')), { id: 'temp' })
    hh.openZone('temp')
    off()
    expect(hh.getState()).toMatchObject({ active: true, openZoneId: null })
  })

  it('leaves zero listeners after destroy; exactly one keydown while off (shortcut)', () => {
    const add = vi.spyOn(window, 'addEventListener')
    const remove = vi.spyOn(window, 'removeEventListener')
    const local = createHelpingHand({ shortcut: 'shift+slash' })
    local.activate()
    local.deactivate()
    const remaining = add.mock.calls.length - remove.mock.calls.length
    expect(remaining).toBe(1) // the always-on shortcut listener
    local.destroy()
    expect(add.mock.calls.length - remove.mock.calls.length).toBe(0)
  })

  it('re-entrant deactivate from onActiveChange tears down cleanly', () => {
    let deactivateOnTrue = false
    const local = createHelpingHand({
      onActiveChange: (active) => {
        if (active && deactivateOnTrue) local.deactivate()
      },
    })
    deactivateOnTrue = true
    local.activate()
    expect(local.getState()).toEqual({ active: false })
    expect(document.documentElement.hasAttribute('data-hh-active')).toBe(false)
    expect(document.querySelector('[data-hh-overlay]')).toBeNull()
    local.destroy()
  })

  it('re-entrant deactivate from onZoneOpenChange leaves instance recoverable', () => {
    const el = document.body.appendChild(document.createElement('div'))
    const local = createHelpingHand({
      onZoneOpenChange: (id) => {
        if (id !== null) local.deactivate()
      },
    })
    local.registerZone(el, { id: 'z' })
    local.activate()
    local.openZone('z')
    expect(local.getState()).toEqual({ active: false })
    expect(document.documentElement.hasAttribute('data-hh-active')).toBe(false)
    expect(document.querySelector('[data-hh-overlay]')).toBeNull()
    local.activate()
    expect(document.documentElement.hasAttribute('data-hh-active')).toBe(true)
    expect(document.querySelector('[data-hh-overlay]')).not.toBeNull()
    local.destroy()
  })
})
