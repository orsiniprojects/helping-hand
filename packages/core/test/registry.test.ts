import { describe, expect, it, vi } from 'vitest'
import { createZoneRegistry } from '../src/registry'

function el(parent?: Element) {
  const e = document.createElement('div')
  ;(parent ?? document.body).appendChild(e)
  return e
}

describe('zone registry', () => {
  it('stamps and removes data attributes; auto-ids are unique', () => {
    const r = createZoneRegistry()
    const a = el()
    const b = el()
    const offA = r.register(a)
    r.register(b)
    expect(a.getAttribute('data-hh-zone')).toBe('')
    const idA = a.getAttribute('data-zone-id')!
    const idB = b.getAttribute('data-zone-id')!
    expect(idA).not.toBe(idB)
    offA()
    expect(a.hasAttribute('data-hh-zone')).toBe(false)
    expect(a.hasAttribute('data-zone-id')).toBe(false)
    expect(r.get(idA)).toBeUndefined()
    expect(r.get(idB)?.element).toBe(b)
  })

  it('honors custom id and label', () => {
    const r = createZoneRegistry()
    r.register(el(), { id: 'toolbar', label: 'Toolbar' })
    expect(r.get('toolbar')?.label).toBe('Toolbar')
  })

  it('resolveFromPath returns deepest registered zone, skipping disabled', () => {
    const r = createZoneRegistry()
    const outer = el()
    const middle = el(outer)
    const inner = el(middle)
    r.register(outer, { id: 'outer' })
    r.register(middle, { id: 'middle', disabled: true })
    r.register(inner, { id: 'inner' })
    const path = [inner, middle, outer, document.body, document]
    expect(r.resolveFromPath(path)?.id).toBe('inner')
    expect(r.resolveFromPath([middle, outer, document.body])?.id).toBe('outer')
    expect(r.resolveFromPath([document.body])).toBeUndefined()
  })

  it('all() is document-ordered and excludes disabled', () => {
    const r = createZoneRegistry()
    const first = el()
    const second = el()
    const third = el()
    r.register(third, { id: 'c' })
    r.register(first, { id: 'a' })
    r.register(second, { id: 'b', disabled: true })
    expect(r.all().map((z) => z.id)).toEqual(['a', 'c'])
    expect(r.count()).toBe(2)
  })

  it('re-registering an element replaces its record', () => {
    const r = createZoneRegistry()
    const a = el()
    r.register(a, { id: 'old' })
    r.register(a, { id: 'new' })
    expect(r.get('old')).toBeUndefined()
    expect(r.get('new')?.element).toBe(a)
    expect(r.count()).toBe(1)
  })

  it('onChange fires on register/unregister/clear', () => {
    const r = createZoneRegistry()
    const fn = vi.fn()
    r.onChange(fn)
    const off = r.register(el())
    off()
    r.register(el())
    r.clear()
    expect(fn).toHaveBeenCalledTimes(4)
  })

  it('duplicate id evicts previous holder and warns', () => {
    const r = createZoneRegistry()
    const a = el()
    const b = el()
    r.register(a, { id: 'panel' })
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    r.register(b, { id: 'panel' })
    expect(warnSpy).toHaveBeenCalledOnce()
    expect(warnSpy).toHaveBeenCalledWith('[helpinghand] duplicate zone id "panel" — replacing previous registration')
    expect(r.get('panel')?.element).toBe(b)
    expect(r.count()).toBe(1)
    expect(a.hasAttribute('data-hh-zone')).toBe(false)
    expect(a.hasAttribute('data-zone-id')).toBe(false)
    warnSpy.mockRestore()
  })
})
