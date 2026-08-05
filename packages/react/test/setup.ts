import { afterEach } from 'vitest'

if (typeof window !== 'undefined') {
  class ObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() { return [] }
  }
  globalThis.ResizeObserver ??= ObserverStub as unknown as typeof ResizeObserver
  globalThis.IntersectionObserver ??= ObserverStub as unknown as typeof IntersectionObserver
  globalThis.PointerEvent ??= MouseEvent as unknown as typeof PointerEvent
  Element.prototype.scrollIntoView ??= function () {}
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  ;(window as { visualViewport?: unknown }).visualViewport ??= {
    width: 1024, height: 768, offsetLeft: 0, offsetTop: 0, pageLeft: 0, pageTop: 0, scale: 1,
    addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false,
  }

  // Controllable matchMedia: tests flip queries with setMediaQuery('(max-width: 640px)', true).
  // Unknown queries read as non-matching (Base UI may probe e.g. prefers-reduced-motion).
  const mqState = new Map<string, boolean>()
  const mqListeners = new Map<string, Set<() => void>>()
  globalThis.setMediaQuery = (query: string, matches: boolean) => {
    mqState.set(query, matches)
    for (const fn of mqListeners.get(query) ?? []) fn()
  }
  window.matchMedia = (query: string): MediaQueryList => {
    const listeners = mqListeners.get(query) ?? new Set()
    mqListeners.set(query, listeners)
    return {
      get matches() { return mqState.get(query) ?? false },
      media: query,
      onchange: null,
      addEventListener: (_: string, fn: EventListener) => { listeners.add(fn as () => void) },
      removeEventListener: (_: string, fn: EventListener) => { listeners.delete(fn as () => void) },
      addListener: (fn: () => void) => { listeners.add(fn) },
      removeListener: (fn: () => void) => { listeners.delete(fn) },
      dispatchEvent: () => false,
    } as MediaQueryList
  }

  const rtl = await import('@testing-library/react')
  afterEach(() => rtl.cleanup())
}

declare global {
  // eslint-disable-next-line no-var
  var setMediaQuery: (query: string, matches: boolean) => void
}

export {}
