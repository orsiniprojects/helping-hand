import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createZoneRegistry } from '../src/registry'
import { SUPPRESSED_EVENTS, createInterceptor, type InterceptorCallbacks } from '../src/interceptor'
import { parseShortcut } from '../src/shortcut'

function makeCallbacks(): InterceptorCallbacks {
  return {
    onZoneClick: vi.fn(), onMiss: vi.fn(), onHover: vi.fn(),
    onEscape: vi.fn(), onShortcutToggle: vi.fn(), onTabAway: vi.fn(),
  }
}

describe('interceptor', () => {
  let registry: ReturnType<typeof createZoneRegistry>
  let cb: InterceptorCallbacks
  let interceptor: ReturnType<typeof createInterceptor>
  let zoneEl: HTMLButtonElement
  let plainEl: HTMLButtonElement
  let uiEl: HTMLButtonElement

  beforeEach(() => {
    vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => (fn(0), 1))
    vi.stubGlobal('cancelAnimationFrame', () => {})
    document.body.innerHTML = ''
    registry = createZoneRegistry()
    cb = makeCallbacks()
    zoneEl = document.createElement('button')
    plainEl = document.createElement('button')
    const uiRoot = document.createElement('div')
    uiRoot.setAttribute('data-hh-ui', '')
    uiEl = document.createElement('button')
    uiRoot.appendChild(uiEl)
    document.body.append(zoneEl, plainEl, uiRoot)
    registry.register(zoneEl, { id: 'z1' })
    interceptor = createInterceptor({ registry, shortcut: parseShortcut('shift+slash'), callbacks: cb })
    interceptor.install()
  })

  afterEach(() => {
    interceptor.uninstall()
    vi.unstubAllGlobals()
  })

  it('exports the exact spec suppression list', () => {
    expect([...SUPPRESSED_EVENTS].sort()).toEqual(
      ['beforeinput', 'click', 'contextmenu', 'dblclick', 'keydown', 'keypress', 'keyup',
       'mousedown', 'mouseup', 'pointerdown', 'pointerup', 'submit'].sort(),
    )
  })

  it('suppresses app click handlers; routes zone clicks and misses', () => {
    const appHandler = vi.fn()
    zoneEl.addEventListener('click', appHandler)
    plainEl.addEventListener('click', appHandler)
    zoneEl.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    plainEl.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: 5, clientY: 7 }))
    expect(appHandler).not.toHaveBeenCalled()
    expect(cb.onZoneClick).toHaveBeenCalledTimes(1)
    expect(vi.mocked(cb.onZoneClick).mock.calls[0]![0].id).toBe('z1')
    expect(cb.onMiss).toHaveBeenCalledWith({ x: 5, y: 7 })
  })

  it('leaves events over [data-hh-ui] untouched', () => {
    const uiHandler = vi.fn()
    uiEl.addEventListener('click', uiHandler)
    uiEl.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    expect(uiHandler).toHaveBeenCalledTimes(1)
    expect(cb.onZoneClick).not.toHaveBeenCalled()
    expect(cb.onMiss).not.toHaveBeenCalled()
  })

  it('routes Escape, Tab, and the shortcut; suppresses other app keys', () => {
    const keyHandler = vi.fn()
    plainEl.addEventListener('keydown', keyHandler)
    plainEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    plainEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true }))
    plainEl.dispatchEvent(new KeyboardEvent('keydown', { code: 'Slash', shiftKey: true, bubbles: true, cancelable: true }))
    plainEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', code: 'KeyA', bubbles: true, cancelable: true }))
    expect(cb.onEscape).toHaveBeenCalledTimes(1)
    expect(cb.onTabAway).toHaveBeenCalledWith(true)
    expect(cb.onShortcutToggle).toHaveBeenCalledTimes(1)
    expect(keyHandler).not.toHaveBeenCalled()
  })

  it('shortcut fires even when focus is inside our UI', () => {
    uiEl.dispatchEvent(new KeyboardEvent('keydown', { code: 'Slash', shiftKey: true, bubbles: true, cancelable: true }))
    expect(cb.onShortcutToggle).toHaveBeenCalledTimes(1)
  })

  it('Escape on exempt UI outside the overlay escalates without suppression', () => {
    const uiHandler = vi.fn()
    uiEl.addEventListener('keydown', uiHandler)
    uiEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    expect(cb.onEscape).toHaveBeenCalledTimes(1)
    expect(uiHandler).toHaveBeenCalledTimes(1)
  })

  it('Escape inside the overlay root is deferred to the overlay', () => {
    const overlayRoot = document.createElement('div')
    overlayRoot.setAttribute('data-hh-ui', '')
    overlayRoot.setAttribute('data-hh-overlay', '')
    const proxyBtn = document.createElement('button')
    overlayRoot.appendChild(proxyBtn)
    document.body.appendChild(overlayRoot)
    const overlayHandler = vi.fn()
    overlayRoot.addEventListener('keydown', overlayHandler)
    proxyBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    expect(cb.onEscape).not.toHaveBeenCalled()
    expect(overlayHandler).toHaveBeenCalledTimes(1)
  })

  it('drives onHover from pointermove without suppressing it', () => {
    const moveHandler = vi.fn()
    zoneEl.addEventListener('pointermove', moveHandler)
    zoneEl.dispatchEvent(new PointerEvent('pointermove', { bubbles: true }))
    plainEl.dispatchEvent(new PointerEvent('pointermove', { bubbles: true }))
    expect(moveHandler).toHaveBeenCalledTimes(1)
    expect(vi.mocked(cb.onHover).mock.calls.map(([z]) => z?.id ?? null)).toEqual(['z1', null])
  })

  it('blocks later-registered window capture listeners (stopImmediatePropagation)', () => {
    const late = vi.fn()
    window.addEventListener('click', late, { capture: true })
    zoneEl.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    expect(late).not.toHaveBeenCalled()
    window.removeEventListener('click', late, { capture: true })
  })

  it('uninstall restores normal behavior completely', () => {
    interceptor.uninstall()
    const appHandler = vi.fn()
    zoneEl.addEventListener('click', appHandler)
    zoneEl.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    expect(appHandler).toHaveBeenCalledTimes(1)
    expect(cb.onZoneClick).not.toHaveBeenCalled()
    expect(interceptor.installed()).toBe(false)
  })
})
