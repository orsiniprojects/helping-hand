import type { ZoneMeta } from './types'

export type ZoneMetaStore = ReturnType<typeof createZoneMetaStore>

export function createZoneMetaStore() {
  const map = new Map<string, ZoneMeta>()
  const listeners = new Set<() => void>()
  let version = 0

  function bump() {
    version++
    for (const fn of [...listeners]) fn()
  }

  return {
    set(id: string, meta: ZoneMeta) {
      map.set(id, meta)
      bump()
    },
    delete(id: string) {
      if (map.delete(id)) bump()
    },
    get: (id: string) => map.get(id),
    getVersion: () => version,
    subscribe(fn: () => void) {
      listeners.add(fn)
      return () => {
        listeners.delete(fn)
      }
    },
  }
}
