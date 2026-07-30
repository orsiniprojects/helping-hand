import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createZoneRegistry } from '../src/registry'
import { createOverlay } from '../src/overlay'
import { defaultLabels } from '../src/labels'
import type { MeasuredZone, ZoneRecord } from '../src/types'

describe('overlay', () => {
  let registry: ReturnType<typeof createZoneRegistry>
  let onOpenRequest: ReturnType<typeof vi.fn>
  let onEscape: ReturnType<typeof vi.fn>
  let overlay: ReturnType<typeof createOverlay>
  let a: HTMLElement
  let b: HTMLElement

  const proxies = () => [...document.querySelectorAll('[data-hh-highlight]')] as HTMLButtonElement[]
  const entry = (id: string, x: number, visible = true): MeasuredZone => ({
    zone: registry.get(id)!,
    rect: { x, y: 0, left: x, top: 0, width: 10, height: 10, right: x + 10, bottom: 10, toJSON: () => ({}) } as DOMRect,
    visible,
  })

  beforeEach(() => {
    document.body.innerHTML = ''
    registry = createZoneRegistry()
    a = document.body.appendChild(document.createElement('div'))
    b = document.body.appendChild(document.createElement('div'))
    registry.register(b, { id: 'b' })            // registered out of document order on purpose
    registry.register(a, { id: 'a', label: 'Zone A' })
    onOpenRequest = vi.fn()
    onEscape = vi.fn()
    overlay = createOverlay({
      registry, labels: defaultLabels, scrim: true,
      callbacks: { onOpenRequest: onOpenRequest as (z: ZoneRecord) => void, onEscape },
    })
    overlay.mount()
  })

  afterEach(() => overlay.unmount())

  it('mounts root with scrim; unmount removes everything', () => {
    const root = overlay.root()!
    expect(root.hasAttribute('data-hh-ui')).toBe(true)
    expect(root.style.pointerEvents).toBe('none')
    expect(root.querySelector('[data-hh-scrim]')).not.toBeNull()
    overlay.unmount()
    expect(document.querySelector('[data-hh-overlay]')).toBeNull()
    expect(overlay.root()).toBeNull()
  })

  it('renders one proxy per zone, in document order, with labels and a11y attrs', () => {
    const ids = proxies().map((p) => p.getAttribute('data-zone-id'))
    expect(ids).toEqual(['a', 'b'])
    expect(proxies()[0]!.getAttribute('aria-label')).toBe('Zone A')
    expect(proxies()[1]!.getAttribute('aria-label')).toBe(defaultLabels.fallbackZoneLabel)
    expect(proxies()[0]!.getAttribute('aria-haspopup')).toBe('dialog')
    expect(proxies()[0]!.style.pointerEvents).toBe('none')
    expect(proxies()[0]!.getAttribute('data-state')).toBe('idle')
    expect(proxies()[0]!.style.cssText).toContain('var(--hh-highlight-bg, transparent)')
  })

  it('live-syncs proxies with the registry', () => {
    const c = document.body.appendChild(document.createElement('div'))
    const off = registry.register(c, { id: 'c' })
    expect(proxies()).toHaveLength(3)
    off()
    expect(proxies()).toHaveLength(2)
  })

  it('updatePositions applies transform/size and hides invisible zones', () => {
    overlay.updatePositions([entry('a', 40), entry('b', 0, false)])
    const pa = proxies().find((p) => p.getAttribute('data-zone-id') === 'a')!
    const pb = proxies().find((p) => p.getAttribute('data-zone-id') === 'b')!
    expect(pa.style.transform).toBe('translate(40px, 0px)')
    expect(pa.style.width).toBe('10px')
    expect(pb.style.display).toBe('none')
  })

  it('data-state precedence: open beats hovered; aria-expanded tracks open', () => {
    overlay.setHoveredZone('a')
    expect(proxies()[0]!.getAttribute('data-state')).toBe('hovered')
    overlay.setOpenZone('a')
    expect(proxies()[0]!.getAttribute('data-state')).toBe('open')
    expect(proxies()[0]!.getAttribute('aria-expanded')).toBe('true')
    overlay.setOpenZone(null)
    expect(proxies()[0]!.getAttribute('data-state')).toBe('hovered')
    expect(proxies()[0]!.getAttribute('aria-expanded')).toBe('false')
    overlay.setHoveredZone(null)
    expect(proxies()[0]!.getAttribute('data-state')).toBe('idle')
  })

  it('keyboard: Tab roves with wrap, Enter opens, Escape escalates; AT click opens', () => {
    overlay.focusFirst()
    expect(document.activeElement).toBe(proxies()[0])
    const key = (init: KeyboardEventInit) =>
      document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }))
    key({ key: 'Tab' })
    expect(document.activeElement).toBe(proxies()[1])
    key({ key: 'Tab' })                                  // wraps
    expect(document.activeElement).toBe(proxies()[0])
    key({ key: 'Tab', shiftKey: true })                  // wraps back
    expect(document.activeElement).toBe(proxies()[1])
    key({ key: 'Enter' })
    expect(onOpenRequest).toHaveBeenCalledTimes(1)
    expect((onOpenRequest.mock.calls[0]![0] as ZoneRecord).id).toBe('b')
    key({ key: 'Escape' })
    expect(onEscape).toHaveBeenCalledTimes(1)
    proxies()[0]!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(onOpenRequest).toHaveBeenCalledTimes(2)
  })

  it('focusProxy targets by id; containsFocus reflects reality', () => {
    overlay.focusProxy('b')
    expect(document.activeElement?.getAttribute('data-zone-id')).toBe('b')
    expect(overlay.containsFocus()).toBe(true)
  })

  it('proxy labels and click records stay live across re-registration', () => {
    const r = document.body.appendChild(document.createElement('div'))
    registry.register(r, { id: 'r', label: 'Old' })
    let rProxy = proxies().find((p) => p.getAttribute('data-zone-id') === 'r')!
    expect(rProxy.getAttribute('aria-label')).toBe('Old')
    registry.register(r, { id: 'r', label: 'New' })
    rProxy = proxies().find((p) => p.getAttribute('data-zone-id') === 'r')!
    expect(rProxy.getAttribute('aria-label')).toBe('New')
    rProxy.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(onOpenRequest).toHaveBeenCalled()
    const lastCall = onOpenRequest.mock.calls[onOpenRequest.mock.calls.length - 1]![0] as ZoneRecord
    expect(lastCall.label).toBe('New')
  })
})
