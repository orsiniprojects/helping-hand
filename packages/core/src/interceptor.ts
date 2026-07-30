import type { ZoneRegistry } from './registry'
import { matchesShortcut, type ParsedShortcut } from './shortcut'
import type { ZoneRecord } from './types'

export const SUPPRESSED_EVENTS = [
  'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'dblclick',
  'contextmenu', 'keydown', 'keypress', 'keyup', 'submit', 'beforeinput',
] as const

export type InterceptorCallbacks = {
  onZoneClick(zone: ZoneRecord): void
  onMiss(point: { x: number; y: number }): void
  onHover(zone: ZoneRecord | null): void
  onEscape(): void
  onShortcutToggle(): void
  onTabAway(shiftKey: boolean): void
}

export function createInterceptor(deps: {
  registry: ZoneRegistry
  shortcut: ParsedShortcut | null
  callbacks: InterceptorCallbacks
}) {
  const { registry, shortcut, callbacks } = deps
  let active = false
  let hoverFrame = 0

  const isExempt = (e: Event) =>
    e.composedPath().some((t) => t instanceof Element && t.hasAttribute('data-hh-ui'))

  const suppress = (e: Event) => {
    e.preventDefault()
    e.stopImmediatePropagation()
  }

  const onGeneric = (e: Event) => {
    if (!isExempt(e)) suppress(e)
  }

  const onClick = (e: Event) => {
    if (isExempt(e)) return
    const zone = registry.resolveFromPath(e.composedPath())
    if (zone) callbacks.onZoneClick(zone)
    else {
      const m = e as MouseEvent
      callbacks.onMiss({ x: m.clientX, y: m.clientY })
    }
    suppress(e)
  }

  const onKeydown = (e: Event) => {
    const k = e as KeyboardEvent
    if (shortcut && matchesShortcut(k, shortcut)) {
      suppress(e)
      callbacks.onShortcutToggle()
      return
    }
    const path = e.composedPath()
    const exempt = path.some((t) => t instanceof Element && t.hasAttribute('data-hh-ui'))
    if (k.key === 'Escape') {
      const inOverlay = path.some((t) => t instanceof Element && t.hasAttribute('data-hh-overlay'))
      if (!inOverlay) callbacks.onEscape() // overlay's own handler owns Escape inside its root
      if (!exempt) suppress(e)
      return
    }
    if (exempt) return
    if (k.key === 'Tab') callbacks.onTabAway(k.shiftKey)
    suppress(e)
  }

  const onPointerMove = (e: Event) => {
    cancelAnimationFrame(hoverFrame)
    const path = e.composedPath() // captured synchronously — empty once the event is done dispatching
    const exempt = path.some((t) => t instanceof Element && t.hasAttribute('data-hh-ui'))
    hoverFrame = requestAnimationFrame(() => {
      callbacks.onHover(exempt ? null : registry.resolveFromPath(path) ?? null)
    })
  }

  const handlerFor = (type: string) =>
    type === 'click' ? onClick : type === 'keydown' ? onKeydown : onGeneric

  return {
    install() {
      if (active) return
      active = true
      for (const type of SUPPRESSED_EVENTS)
        window.addEventListener(type, handlerFor(type), { capture: true })
      window.addEventListener('pointermove', onPointerMove, { capture: true, passive: true })
    },
    uninstall() {
      if (!active) return
      active = false
      for (const type of SUPPRESSED_EVENTS)
        window.removeEventListener(type, handlerFor(type), { capture: true })
      window.removeEventListener('pointermove', onPointerMove, { capture: true })
      cancelAnimationFrame(hoverFrame)
    },
    installed: () => active,
  }
}
