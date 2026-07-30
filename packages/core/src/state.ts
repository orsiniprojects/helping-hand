import { createEmitter } from './emitter'
import type { HelpingHandState } from './types'

export type StateStore = ReturnType<typeof createStateStore>

export function createStateStore() {
  let state: HelpingHandState = { active: false }
  const emitter = createEmitter<HelpingHandState>()

  function set(next: HelpingHandState) {
    state = next
    emitter.emit(state)
  }

  return {
    getState: () => state,
    subscribe: emitter.subscribe,
    activate() {
      if (state.active) return
      set({ active: true, openZoneId: null, hoveredZoneId: null })
    },
    deactivate() {
      if (!state.active) return
      set({ active: false })
    },
    openZone(id: string) {
      if (!state.active || state.openZoneId === id) return
      set({ ...state, openZoneId: id })
    },
    close() {
      if (!state.active || state.openZoneId === null) return
      set({ ...state, openZoneId: null })
    },
    setHovered(id: string | null) {
      if (!state.active || state.hoveredZoneId === id) return
      set({ ...state, hoveredZoneId: id })
    },
  }
}
