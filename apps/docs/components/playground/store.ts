'use client'

import * as React from 'react'

// Module-level external store — the OTHER sanctioned way (besides context above the Provider)
// to share app state with explainer content, which renders at the host, not at the zone.
// This page teaches both: MissLog uses context-above-Provider; these widgets use this store.
export type PlaygroundState = { modalOpen: boolean; items: number[] }

let state: PlaygroundState = { modalOpen: false, items: [1, 2, 3] }
let nextItem = 4
const listeners = new Set<() => void>()

function update(patch: Partial<PlaygroundState>) {
  state = { ...state, ...patch }
  for (const listener of [...listeners]) listener()
}

export const playgroundStore = {
  openModal: () => update({ modalOpen: true }),
  closeModal: () => update({ modalOpen: false }),
  addItem: () => update({ items: [...state.items, nextItem++] }),
  removeItem: () => update({ items: state.items.slice(0, -1) }),
  subscribe: (listener: () => void) => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  getState: () => state,
}

export function usePlayground(): PlaygroundState {
  return React.useSyncExternalStore(
    playgroundStore.subscribe,
    playgroundStore.getState,
    playgroundStore.getState,
  )
}
