import type { ZoneRegistry } from './registry'
import type { HelpingHandLabels } from './labels'
import type { MeasuredZone, ZoneRecord } from './types'

export function createOverlay(deps: {
  registry: ZoneRegistry
  labels: HelpingHandLabels
  scrim: boolean
  container?: HTMLElement
  callbacks: { onOpenRequest(zone: ZoneRecord): void; onEscape(): void }
}) {
  const { registry, labels, scrim, container, callbacks } = deps
  let rootEl: HTMLElement | null = null
  let offRegistry: (() => void) | null = null
  const proxies = new Map<string, HTMLButtonElement>()
  let openId: string | null = null
  let hoveredId: string | null = null

  function stateFor(id: string) {
    return id === openId ? 'open' : id === hoveredId ? 'hovered' : 'idle'
  }

  function applyState(id: string) {
    const proxy = proxies.get(id)
    if (!proxy) return
    proxy.setAttribute('data-state', stateFor(id))
    proxy.setAttribute('aria-expanded', String(id === openId))
  }

  function orderedProxies(): HTMLButtonElement[] {
    return registry.all().map((z) => proxies.get(z.id)).filter((p): p is HTMLButtonElement => !!p)
  }

  function makeProxy(zone: ZoneRecord): HTMLButtonElement {
    const proxy = document.createElement('button')
    proxy.type = 'button'
    proxy.setAttribute('data-hh-highlight', '')
    proxy.setAttribute('data-zone-id', zone.id)
    proxy.setAttribute('aria-haspopup', 'dialog')
    proxy.setAttribute('aria-label', zone.label ?? labels.fallbackZoneLabel)
    proxy.style.cssText =
      'position:fixed;left:0;top:0;margin:0;padding:0;border:0;background:var(--hh-highlight-bg, transparent);pointer-events:none'
    proxy.addEventListener('click', () => {
      const live = registry.get(zone.id)
      if (live) callbacks.onOpenRequest(live)
    })
    return proxy
  }

  function syncProxies() {
    if (!rootEl) return
    const zones = registry.all()
    const liveIds = new Set(zones.map((z) => z.id))
    for (const [id, proxy] of proxies) {
      if (!liveIds.has(id)) {
        proxy.remove()
        proxies.delete(id)
      }
    }
    for (const zone of zones) {
      let proxy = proxies.get(zone.id)
      if (!proxy) {
        proxy = makeProxy(zone)
        proxies.set(zone.id, proxy)
      }
      rootEl.appendChild(proxy) // re-append in document order
      proxy.setAttribute('aria-label', zone.label ?? labels.fallbackZoneLabel)
      applyState(zone.id)
    }
  }

  function onKeydown(e: KeyboardEvent) {
    const list = orderedProxies()
    const idx = list.indexOf(e.target as HTMLButtonElement)
    if (e.key === 'Tab') {
      e.preventDefault()
      if (!list.length) return
      const next = (idx + (e.shiftKey ? -1 : 1) + list.length) % list.length
      list[next]!.focus()
    } else if ((e.key === 'Enter' || e.key === ' ') && idx >= 0) {
      e.preventDefault()
      const id = list[idx]!.getAttribute('data-zone-id')!
      const zone = registry.get(id)
      if (zone) callbacks.onOpenRequest(zone)
    } else if (e.key === 'Escape') {
      callbacks.onEscape()
    }
  }

  return {
    mount() {
      if (rootEl) return
      rootEl = document.createElement('div')
      rootEl.setAttribute('data-hh-ui', '')
      rootEl.setAttribute('data-hh-overlay', '')
      rootEl.style.cssText =
        'position:fixed;inset:0;pointer-events:none;z-index:var(--hh-z, 2147483000)'
      if (scrim) {
        const scrimEl = document.createElement('div')
        scrimEl.setAttribute('data-hh-scrim', '')
        scrimEl.style.cssText = 'position:fixed;inset:0'
        rootEl.appendChild(scrimEl)
      }
      rootEl.addEventListener('keydown', onKeydown)
      ;(container ?? document.body).appendChild(rootEl)
      offRegistry = registry.onChange(syncProxies)
      syncProxies()
    },
    unmount() {
      offRegistry?.()
      offRegistry = null
      rootEl?.remove()
      rootEl = null
      proxies.clear()
      openId = null
      hoveredId = null
    },
    updatePositions(entries: MeasuredZone[]) {
      for (const { zone, rect, visible } of entries) {
        const proxy = proxies.get(zone.id)
        if (!proxy) continue
        proxy.style.display = visible ? '' : 'none'
        proxy.style.transform = `translate(${rect.left}px, ${rect.top}px)`
        proxy.style.width = `${rect.width}px`
        proxy.style.height = `${rect.height}px`
      }
    },
    setOpenZone(id: string | null) {
      const prev = openId
      openId = id
      if (prev) applyState(prev)
      if (id) applyState(id)
    },
    setHoveredZone(id: string | null) {
      const prev = hoveredId
      hoveredId = id
      if (prev) applyState(prev)
      if (id) applyState(id)
    },
    focusFirst(last = false) {
      const list = orderedProxies()
      ;(last ? list[list.length - 1] : list[0])?.focus()
    },
    focusProxy(id: string) {
      proxies.get(id)?.focus()
    },
    containsFocus: () => !!rootEl && rootEl.contains(document.activeElement),
    root: () => rootEl,
  }
}
