import { afterEach, describe, expect, it } from 'vitest'
import { createCursorManager } from '../src/cursor'

const sheet = () => document.head.querySelector('style[data-hh-cursor]')

describe('cursor manager', () => {
  afterEach(() => sheet()?.remove())

  it('defaults to the native help cursor', () => {
    const c = createCursorManager(undefined)
    c.apply()
    expect(sheet()!.textContent).toContain('html[data-hh-active], html[data-hh-active] * { cursor: help')
    c.remove()
    expect(sheet()).toBeNull()
  })

  it('string config applies everywhere; object config splits default/overZone', () => {
    const c = createCursorManager('crosshair')
    c.apply()
    expect(sheet()!.textContent).toContain('cursor: crosshair')
    c.remove()
    const c2 = createCursorManager({ default: 'help', overZone: 'url(/hand.svg) 4 4, pointer' })
    c2.apply()
    expect(sheet()!.textContent).toContain('[data-hh-zone][data-hh-hover]')
    expect(sheet()!.textContent).toContain('url(/hand.svg) 4 4, pointer')
    c2.remove()
  })

  it('false disables entirely; apply is idempotent; UI rule wins with !important', () => {
    createCursorManager(false).apply()
    expect(sheet()).toBeNull()
    const c = createCursorManager('help')
    c.apply()
    c.apply()
    expect(document.head.querySelectorAll('style[data-hh-cursor]')).toHaveLength(1)
    expect(sheet()!.textContent).toContain('cursor: auto !important')
  })
})
