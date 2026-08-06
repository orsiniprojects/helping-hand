import { createAnnouncer } from './announcer'
import { createCursorManager } from './cursor'
import { createGeometryTracker } from './geometry'
import { createInterceptor } from './interceptor'
import { defaultLabels, formatLabel } from './labels'
import { createOverlay } from './overlay'
import { createZoneRegistry } from './registry'
import { matchesShortcut, parseShortcut } from './shortcut'
import { createStateStore } from './state'
import type { HelpingHandConfig, HelpingHandState, ZoneOptions, ZoneRecord } from './types'

export const version = '0.1.0'
export { defaultLabels } from './labels'
export { SUPPRESSED_EVENTS } from './interceptor'
export type { HelpingHandLabels } from './labels'
export type {
  CursorConfig, HelpingHandConfig, HelpingHandState, MeasuredZone, ZoneOptions, ZoneRecord,
} from './types'

export type HelpingHand = ReturnType<typeof createHelpingHand>

export function createHelpingHand(config: HelpingHandConfig = {}) {
  const labels = { ...defaultLabels, ...config.labels }
  const store = createStateStore()
  const registry = createZoneRegistry()
  const announcer = createAnnouncer()
  const cursor = createCursorManager(config.cursor)
  const parsedShortcut = config.shortcut ? parseShortcut(config.shortcut) : null

  let hoveredEl: Element | null = null
  let lastFocused: HTMLElement | null = null
  function stampHover(zone: ZoneRecord | null) {
    if (hoveredEl && hoveredEl !== zone?.element) hoveredEl.removeAttribute('data-hh-hover')
    hoveredEl = zone?.element ?? null
    hoveredEl?.setAttribute('data-hh-hover', '')
  }

  function escalateEscape() {
    const s = store.getState()
    if (!s.active) return
    if (s.openZoneId) store.close()
    else store.deactivate()
  }

  function toggle() {
    if (store.getState().active) store.deactivate()
    else store.activate()
  }

  const overlay = createOverlay({
    registry, labels, scrim: config.scrim ?? false, container: config.container,
    callbacks: {
      onOpenRequest: (zone) => store.openZone(zone.id),
      onEscape: escalateEscape,
    },
  })
  const geometry = createGeometryTracker({ registry, onMeasure: (e) => overlay.updatePositions(e) })
  const interceptor = createInterceptor({
    registry, shortcut: parsedShortcut,
    callbacks: {
      onZoneClick: (zone) => store.openZone(zone.id),
      onMiss: (point) => {
        const s = store.getState()
        if (s.active && s.openZoneId) {
          store.close()
          return // spec §2 click table: a click that closes an explainer is not a help request
        }
        config.onZoneMiss?.(point)
      },
      onHover: (zone) => {
        stampHover(zone)
        store.setHovered(zone?.id ?? null)
      },
      onEscape: escalateEscape,
      onShortcutToggle: toggle,
      onTabAway: (shiftKey) => overlay.focusFirst(shiftKey),
    },
  })

  const offRegistry = registry.onChange(() => {
    const s = store.getState()
    if (s.active && s.openZoneId && !registry.get(s.openZoneId)) store.close()
  })

  let prev: HelpingHandState = store.getState()
  const offStore = store.subscribe((s) => {
    const was = prev
    prev = s
    if (s.active && !was.active) {
      lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
      document.documentElement.setAttribute('data-hh-active', '')
      overlay.mount()
      interceptor.install()
      geometry.start()
      cursor.apply()
      const count = registry.count()
      announcer.announce(formatLabel(count === 1 ? labels.announceEnterOne : labels.announceEnter, { count }))
      config.onActiveChange?.(true)
    } else if (!s.active && was.active) {
      geometry.stop()
      interceptor.uninstall()
      overlay.unmount()
      cursor.remove()
      stampHover(null)
      document.documentElement.removeAttribute('data-hh-active')
      const active = document.activeElement
      if ((active === document.body || active === document.documentElement || active === null) && lastFocused?.isConnected) {
        lastFocused.focus()
      }
      lastFocused = null
      announcer.announce(labels.announceExit)
      config.onActiveChange?.(false)
    }
    const prevOpen = was.active ? was.openZoneId : null
    const nextOpen = s.active ? s.openZoneId : null
    if (prevOpen !== nextOpen) {
      overlay.setOpenZone(nextOpen)
      config.onZoneOpenChange?.(nextOpen)
    }
    const prevHover = was.active ? was.hoveredZoneId : null
    const nextHover = s.active ? s.hoveredZoneId : null
    if (prevHover !== nextHover) overlay.setHoveredZone(nextHover)
  })

  const offModeShortcut = parsedShortcut
    ? (() => {
        const handler = (e: KeyboardEvent) => {
          if (store.getState().active) return // interceptor owns it while active
          if (matchesShortcut(e, parsedShortcut)) {
            e.preventDefault()
            store.activate()
          }
        }
        window.addEventListener('keydown', handler)
        return () => window.removeEventListener('keydown', handler)
      })()
    : null

  return {
    activate: () => store.activate(),
    deactivate: () => store.deactivate(),
    toggle,
    openZone(id: string) {
      const zone = registry.get(id)
      if (!zone || zone.disabled) return
      if (!store.getState().active) store.activate()
      store.openZone(id)
      zone.element.scrollIntoView({ block: 'nearest' })
    },
    close: () => store.close(),
    registerZone: (el: Element, opts?: ZoneOptions) => registry.register(el, opts),
    subscribe: store.subscribe,
    getState: store.getState,
    requestMeasure: () => geometry.requestMeasure(),
    destroy() {
      store.deactivate()
      offStore()
      offRegistry()
      offModeShortcut?.()
      registry.clear()
      announcer.destroy()
    },
  }
}
