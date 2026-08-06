import { describe, expect, it } from 'vitest'
import { mergePartBags, resolvePresentation } from '../src/presentation'

describe('resolvePresentation', () => {
  it('auto follows the media query; explicit values win regardless of media', () => {
    expect(resolvePresentation('auto', false)).toBe('popover')
    expect(resolvePresentation('auto', true)).toBe('sheet')
    expect(resolvePresentation('popover', true)).toBe('popover')
    expect(resolvePresentation('sheet', false)).toBe('sheet')
  })
})

describe('mergePartBags', () => {
  type Bag = { positioner?: { sideOffset?: number; side?: string }; popup?: { id?: string } }

  it('merges per part: zone keys win, untouched default keys survive', () => {
    const merged = mergePartBags<Bag>(
      { positioner: { sideOffset: 8, side: 'top' }, popup: { id: 'd' } },
      { positioner: { side: 'bottom' } },
    )
    expect(merged.positioner).toEqual({ sideOffset: 8, side: 'bottom' })
    expect(merged.popup).toEqual({ id: 'd' })
  })

  it('replaces non-object parts wholesale (arrow booleans) and tolerates missing bags', () => {
    expect(mergePartBags({ arrow: true }, { arrow: false }).arrow).toBe(false)
    expect(mergePartBags<{ arrow?: boolean | object }>({ arrow: true }, { arrow: { className: 'a' } }).arrow).toEqual({ className: 'a' })
    expect(mergePartBags<Bag>(undefined, { popup: { id: 'x' } })).toEqual({ popup: { id: 'x' } })
    expect(mergePartBags<Bag>({ popup: { id: 'x' } }, undefined)).toEqual({ popup: { id: 'x' } })
    expect(mergePartBags<Bag>(undefined, undefined)).toEqual({})
  })

  it('replaces mismatched shapes wholesale in either direction (non-arrow parts)', () => {
    type Bag = { snap?: number | { points: number[] } }
    expect(mergePartBags<Bag>({ snap: 4 }, { snap: { points: [0.5] } }).snap).toEqual({ points: [0.5] })
    expect(mergePartBags<Bag>({ snap: { points: [0.5] } }, { snap: 4 }).snap).toBe(4)
  })
})
