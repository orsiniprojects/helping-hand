import { createEmitter } from './emitter'
import type { ZoneOptions, ZoneRecord } from './types'

export type ZoneRegistry = ReturnType<typeof createZoneRegistry>

export function createZoneRegistry() {
  const byElement = new Map<Element, ZoneRecord>()
  const byId = new Map<string, ZoneRecord>()
  const changed = createEmitter<void>()
  let autoId = 0

  function unstamp(element: Element) {
    element.removeAttribute('data-hh-zone')
    element.removeAttribute('data-zone-id')
    element.removeAttribute('data-hh-hover')
  }

  function drop(record: ZoneRecord) {
    byElement.delete(record.element)
    byId.delete(record.id)
    unstamp(record.element)
  }

  function all(): ZoneRecord[] {
    return [...byElement.values()]
      .filter((r) => !r.disabled)
      .sort((a, b) =>
        a.element.compareDocumentPosition(b.element) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
      )
  }

  return {
    register(element: Element, options: ZoneOptions = {}) {
      const existing = byElement.get(element)
      if (existing) drop(existing)
      const record: ZoneRecord = {
        id: options.id ?? `hh-zone-${++autoId}`,
        element,
        label: options.label,
        disabled: options.disabled ?? false,
      }
      // Guard against duplicate IDs for different elements
      const idHolder = byId.get(record.id)
      if (idHolder && idHolder.element !== element) {
        console.warn(`[helpinghand] duplicate zone id "${record.id}" — replacing previous registration`)
        drop(idHolder)
      }
      byElement.set(element, record)
      byId.set(record.id, record)
      element.setAttribute('data-hh-zone', '')
      element.setAttribute('data-zone-id', record.id)
      changed.emit()
      let dead = false
      return () => {
        if (dead) return
        dead = true
        if (byElement.get(element) === record) drop(record)
        changed.emit()
      }
    },
    get: (id: string) => byId.get(id),
    resolveFromPath(path: EventTarget[]) {
      for (const target of path) {
        if (target instanceof Element) {
          const record = byElement.get(target)
          if (record && !record.disabled) return record
        }
      }
      return undefined
    },
    all,
    count: () => all().length,
    onChange: changed.subscribe,
    clear() {
      for (const record of [...byElement.values()]) drop(record)
      changed.emit()
    },
  }
}
