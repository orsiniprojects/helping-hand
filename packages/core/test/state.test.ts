import { describe, expect, it, vi } from 'vitest'
import { createStateStore } from '../src/state'

describe('state store', () => {
  it('starts inactive', () => {
    expect(createStateStore().getState()).toEqual({ active: false })
  })

  it('activate → active with nothing open or hovered', () => {
    const s = createStateStore()
    s.activate()
    expect(s.getState()).toEqual({ active: true, openZoneId: null, hoveredZoneId: null })
  })

  it('openZone / close / setHovered mutate only while active', () => {
    const s = createStateStore()
    s.openZone('a')
    expect(s.getState()).toEqual({ active: false })
    s.activate()
    s.openZone('a')
    s.setHovered('b')
    expect(s.getState()).toEqual({ active: true, openZoneId: 'a', hoveredZoneId: 'b' })
    s.close()
    expect(s.getState()).toMatchObject({ openZoneId: null, hoveredZoneId: 'b' })
  })

  it('deactivate resets everything', () => {
    const s = createStateStore()
    s.activate()
    s.openZone('a')
    s.deactivate()
    expect(s.getState()).toEqual({ active: false })
  })

  it('notifies only on real changes; unsubscribe works', () => {
    const s = createStateStore()
    const fn = vi.fn()
    const off = s.subscribe(fn)
    s.deactivate()            // no-op: already inactive
    s.activate()              // change 1
    s.activate()              // no-op
    s.openZone('a')           // change 2
    s.openZone('a')           // no-op: same zone
    off()
    s.close()                 // change, but unsubscribed
    expect(fn).toHaveBeenCalledTimes(2)
  })
})
