import type { ZoneRegistry } from './registry'
import type { MeasuredZone } from './types'

export function createGeometryTracker(deps: {
  registry: ZoneRegistry
  onMeasure(entries: MeasuredZone[]): void
}) {
  const { registry, onMeasure } = deps
  let started = false
  let frame = 0
  let pending = false
  let offRegistry: (() => void) | null = null
  let visibility = new WeakMap<Element, boolean>()

  const io = typeof IntersectionObserver !== 'undefined'
    ? new IntersectionObserver((entries) => {
        for (const entry of entries) visibility.set(entry.target, entry.isIntersecting)
        requestMeasure()
      })
    : null
  const ro = typeof ResizeObserver !== 'undefined'
    ? new ResizeObserver(() => requestMeasure())
    : null

  function observeAll() {
    io?.disconnect()
    ro?.disconnect()
    for (const { element } of registry.all()) {
      io?.observe(element)
      ro?.observe(element)
    }
  }

  function measure() {
    pending = false
    onMeasure(
      registry.all().map((zone) => ({
        zone,
        rect: zone.element.getBoundingClientRect(),
        visible: visibility.get(zone.element) ?? true,
      })),
    )
  }

  function requestMeasure() {
    if (!started || pending) return
    pending = true
    frame = requestAnimationFrame(measure)
  }

  const onRegistryChange = () => {
    observeAll()
    requestMeasure()
  }

  return {
    start() {
      if (started) return
      started = true
      window.addEventListener('scroll', requestMeasure, { capture: true, passive: true })
      window.addEventListener('resize', requestMeasure)
      window.visualViewport?.addEventListener('resize', requestMeasure)
      window.visualViewport?.addEventListener('scroll', requestMeasure)
      offRegistry = registry.onChange(onRegistryChange)
      observeAll()
      requestMeasure()
    },
    stop() {
      if (!started) return
      started = false
      window.removeEventListener('scroll', requestMeasure, { capture: true })
      window.removeEventListener('resize', requestMeasure)
      window.visualViewport?.removeEventListener('resize', requestMeasure)
      window.visualViewport?.removeEventListener('scroll', requestMeasure)
      offRegistry?.()
      offRegistry = null
      io?.disconnect()
      ro?.disconnect()
      visibility = new WeakMap()
      cancelAnimationFrame(frame)
      pending = false
    },
    requestMeasure,
  }
}
