'use client'

import * as React from 'react'
import { HelpingHand } from '@helpinghand/react'

export type MissPoint = { x: number; y: number; n: number }

// Mounted ABOVE HelpingHand.Provider deliberately: the single explainer host renders `content`
// as a SIBLING of the app tree, so only context mounted above the Provider reaches content.
// (Documented on the API page under "Where content renders".)
const MissContext = React.createContext<MissPoint[]>([])

export function useMisses(): MissPoint[] {
  return React.useContext(MissContext)
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [misses, setMisses] = React.useState<MissPoint[]>([])
  return (
    <MissContext.Provider value={misses}>
      <HelpingHand.Provider
        shortcut="shift+slash"
        zoneDefaults={{ popoverProps: { positioner: { sideOffset: 10 }, arrow: true } }}
        onZoneMiss={(point) => setMisses((all) => [...all, { ...point, n: all.length + 1 }])}
      >
        {children}
        <HelpingHand.Button floating position="bottom-right" />
      </HelpingHand.Provider>
    </MissContext.Provider>
  )
}
