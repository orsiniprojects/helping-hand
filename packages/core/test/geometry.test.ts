import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createZoneRegistry } from '../src/registry'
import { createGeometryTracker } from '../src/geometry'
import type { MeasuredZone } from '../src/types'

let frameQueue: FrameRequestCallback[] = []
const flushFrames = () => {
  const q = [...frameQueue]
  frameQueue = []
  q.forEach((fn) => fn(0))
}

function fakeRect(el: Element, x: number, y: number, w: number, h: number) {
  vi.spyOn(el, 'getBoundingClientRect').mockReturnValue(
    { x, y, top: y, left: x, width: w, height: h, right: x + w, bottom: y + h, toJSON: () => ({}) } as DOMRect,
  )
}

describe('geometry tracker', () => {
  let registry: ReturnType<typeof createZoneRegistry>
  let measures: MeasuredZone[][]
  let tracker: ReturnType<typeof createGeometryTracker>

  beforeEach(() => {
    frameQueue = []
    vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => (frameQueue.push(fn), frameQueue.length))
    vi.stubGlobal('cancelAnimationFrame', (id: number) => { frameQueue[id - 1] = () => {} })
    document.body.innerHTML = ''
    registry = createZoneRegistry()
    measures = []
    tracker = createGeometryTracker({ registry, onMeasure: (e) => measures.push(e) })
  })

  afterEach(() => {
    tracker.stop()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('start() measures all zones once per frame, coalescing requests', () => {
    const a = document.createElement('div')
    document.body.appendChild(a)
    fakeRect(a, 10, 20, 100, 50)
    registry.register(a, { id: 'a' })
    tracker.start()
    tracker.requestMeasure()
    tracker.requestMeasure()
    flushFrames()
    expect(measures).toHaveLength(1)
    expect(measures[0]![0]!.zone.id).toBe('a')
    expect(measures[0]![0]!.rect.left).toBe(10)
    expect(measures[0]![0]!.visible).toBe(true)
  })

  it('re-measures on scroll and registry change; not after stop()', () => {
    tracker.start()
    flushFrames()
    const before = measures.length
    window.dispatchEvent(new Event('scroll'))
    flushFrames()
    expect(measures.length).toBe(before + 1)
    registry.register(document.body.appendChild(document.createElement('div')), { id: 'late' })
    flushFrames()
    expect(measures.length).toBe(before + 2)
    tracker.stop()
    window.dispatchEvent(new Event('scroll'))
    flushFrames()
    expect(measures.length).toBe(before + 2)
  })

  it('requestMeasure is inert before start()', () => {
    tracker.requestMeasure()
    flushFrames()
    expect(measures).toHaveLength(0)
  })

  it('stop() removes exactly the listeners start() added', () => {
    const added = vi.spyOn(window, 'addEventListener')
    const removed = vi.spyOn(window, 'removeEventListener')
    tracker.start()
    tracker.stop()
    const addedTypes = added.mock.calls.map((c) => c[0]).sort()
    const removedTypes = removed.mock.calls.map((c) => c[0]).sort()
    expect(addedTypes).toEqual(removedTypes)
  })

  it('unregistered zones drop out of measurements during started session', () => {
    const a = document.createElement('div')
    document.body.appendChild(a)
    fakeRect(a, 0, 0, 100, 100)
    registry.register(a, { id: 'a' })
    tracker.start()
    flushFrames()
    expect(measures[measures.length - 1]).toHaveLength(1)
    const b = document.createElement('div')
    document.body.appendChild(b)
    fakeRect(b, 0, 0, 100, 100)
    const offB = registry.register(b, { id: 'b' })
    flushFrames()
    expect(measures[measures.length - 1]).toHaveLength(2)
    offB()
    flushFrames()
    expect(measures[measures.length - 1]!.map((m) => m.zone.id)).toEqual(['a'])
  })
})
