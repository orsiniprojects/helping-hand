'use client'

import * as React from 'react'
import { HelpingHand } from '@helpinghand/react'

// Fixture hook (mirrors core's e2e fixture conventions): the e2e suite dispatches a window
// 'pg:swap' event to swap the rendered element WHILE explore mode is active — proving a
// render-prop element swap re-registers cleanly mid-lifecycle (M2 deferred minor, T6).
export function SwapZone() {
  const [swapped, setSwapped] = React.useState(false)
  React.useEffect(() => {
    const onSwap = () => setSwapped((current) => !current)
    window.addEventListener('pg:swap', onSwap)
    return () => window.removeEventListener('pg:swap', onSwap)
  }, [])
  return (
    <HelpingHand.Zone
      id="pg-swap"
      label="Shape-shifting zone"
      content={
        <p>
          This zone&apos;s element literally changes tag and size (render-prop swap) — the
          highlight follows, because registration rides a callback ref.
        </p>
      }
      render={
        swapped ? (
          <aside className="card" data-testid="card-swap" data-swapped="" style={{ minHeight: 180 }} />
        ) : (
          <section className="card" data-testid="card-swap" />
        )
      }
    >
      <h2>Render-prop swap</h2>
      <p>{swapped ? 'Now an aside, and taller.' : 'Currently a section.'}</p>
    </HelpingHand.Zone>
  )
}
