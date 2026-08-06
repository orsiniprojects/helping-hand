import { afterEach } from 'vitest'

// Controllable matchMedia: tests flip queries with setMediaQuery('(max-width: 640px)', true).
// Unknown queries read as non-matching (Base UI may probe e.g. prefers-reduced-motion).
// Defined OUTSIDE the window guard so the assignment matches the unconditional `declare global`
// below in the Node-environment SSR suite too (was a latent TS-vs-runtime gap).
const mqState = new Map<string, boolean>()
const mqListeners = new Map<string, Set<() => void>>()
globalThis.setMediaQuery = (query: string, matches: boolean) => {
  mqState.set(query, matches)
  for (const fn of mqListeners.get(query) ?? []) fn()
}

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
  // jsdom has no `CSS` global (https://github.com/jsdom/jsdom/issues/1550) — every evergreen
  // browser has shipped CSS.escape for years. Reference-implementation polyfill (the CSSOM spec's
  // own sample algorithm), needed by explainer-host.tsx's overlay-proxy lookup.
  ;(globalThis as { CSS?: { escape?: (value: string) => string } }).CSS ??= {}
  ;(globalThis as { CSS: { escape?: (value: string) => string } }).CSS.escape ??= (value: string) => {
    const string = String(value)
    const { length } = string
    const firstCodeUnit = string.charCodeAt(0)
    if (length === 1 && firstCodeUnit === 0x002d) return `\\${string}`
    let result = ''
    for (let index = 0; index < length; index++) {
      const codeUnit = string.charCodeAt(index)
      if (codeUnit === 0x0000) {
        result += '�'
        continue
      }
      if (
        (codeUnit >= 0x0001 && codeUnit <= 0x001f) || codeUnit === 0x007f ||
        (index === 0 && codeUnit >= 0x0030 && codeUnit <= 0x0039) ||
        (index === 1 && codeUnit >= 0x0030 && codeUnit <= 0x0039 && firstCodeUnit === 0x002d)
      ) {
        result += `\\${codeUnit.toString(16)} `
        continue
      }
      if (
        codeUnit >= 0x0080 || codeUnit === 0x002d || codeUnit === 0x005f ||
        (codeUnit >= 0x0030 && codeUnit <= 0x0039) ||
        (codeUnit >= 0x0041 && codeUnit <= 0x005a) ||
        (codeUnit >= 0x0061 && codeUnit <= 0x007a)
      ) {
        result += string.charAt(index)
        continue
      }
      result += `\\${string.charAt(index)}`
    }
    return result
  }
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  ;(window as { visualViewport?: unknown }).visualViewport ??= {
    width: 1024, height: 768, offsetLeft: 0, offsetTop: 0, pageLeft: 0, pageTop: 0, scale: 1,
    addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false,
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
