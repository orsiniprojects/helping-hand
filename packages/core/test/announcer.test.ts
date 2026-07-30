import { afterEach, describe, expect, it, vi } from 'vitest'
import { createAnnouncer } from '../src/announcer'

describe('announcer', () => {
  let queue: FrameRequestCallback[] = []
  const flush = () => { const q = [...queue]; queue = []; q.forEach((fn) => fn(0)) }

  afterEach(() => { vi.unstubAllGlobals(); document.body.innerHTML = '' })

  it('a fast second announcement is never clobbered by the deferred first write', () => {
    queue = []
    vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => (queue.push(fn), queue.length))
    vi.stubGlobal('cancelAnimationFrame', (id: number) => { if (queue[id - 1]) queue[id - 1] = () => {} })
    const a = createAnnouncer()
    a.announce('enter')
    a.announce('exit')
    flush()
    expect(document.querySelector('[data-hh-live]')!.textContent).toBe('exit')
    a.destroy()
    expect(document.querySelector('[data-hh-live]')).toBeNull()
  })

  it('first announcement lands after one frame when uncontested', () => {
    queue = []
    vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => (queue.push(fn), queue.length))
    vi.stubGlobal('cancelAnimationFrame', () => {})
    const a = createAnnouncer()
    a.announce('enter')
    expect(document.querySelector('[data-hh-live]')!.textContent).toBe('')
    flush()
    expect(document.querySelector('[data-hh-live]')!.textContent).toBe('enter')
    a.destroy()
  })
})
