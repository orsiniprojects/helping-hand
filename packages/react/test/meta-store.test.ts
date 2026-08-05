import { describe, expect, it, vi } from 'vitest'
import { createZoneMetaStore } from '../src/meta-store'

const el = () => document.createElement('div')

describe('zone meta store', () => {
  it('stores, replaces, and deletes metas by id', () => {
    const store = createZoneMetaStore()
    const a = el()
    store.set('z1', { element: a, label: 'One' })
    expect(store.get('z1')?.element).toBe(a)
    store.set('z1', { element: a, label: 'One!', content: 'fresh' })
    expect(store.get('z1')?.content).toBe('fresh')
    store.delete('z1')
    expect(store.get('z1')).toBeUndefined()
  })

  it('bumps the version on every set and on real deletes; notifies subscribers', () => {
    const store = createZoneMetaStore()
    const fn = vi.fn()
    const off = store.subscribe(fn)
    const v0 = store.getVersion()
    store.set('z1', { element: el() })
    store.set('z1', { element: el() })          // same id — still bumps (content freshness)
    expect(store.getVersion()).toBe(v0 + 2)
    store.delete('nope')                         // no entry — no bump
    expect(store.getVersion()).toBe(v0 + 2)
    store.delete('z1')
    expect(store.getVersion()).toBe(v0 + 3)
    expect(fn).toHaveBeenCalledTimes(3)
    off()
    store.set('z2', { element: el() })
    expect(fn).toHaveBeenCalledTimes(3)
  })
})
