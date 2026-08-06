'use client'

import { HelpingHand } from '@helpinghand/react'
import { useMisses } from '../../app/providers'

export function MissLog() {
  const misses = useMisses()
  return (
    <HelpingHand.Zone
      id="pg-miss"
      label="Miss telemetry"
      content={
        <p>
          Clicking empty space while nothing is open fires <code>onZoneMiss(point)</code> — free
          telemetry on where users wanted help that does not exist yet. A click that merely closes
          an explainer stays silent. (This count reaches the explainer because its context is
          mounted ABOVE the Provider: {`currently `}
          <strong>{misses.length}</strong>.)
        </p>
      }
      render={<section className="card" data-testid="card-miss" />}
    >
      <h2>onZoneMiss</h2>
      <p>
        Misses this visit: <output data-testid="miss-log">{misses.length}</output>
      </p>
      <p>Turn explore mode on and click empty page space to raise it.</p>
    </HelpingHand.Zone>
  )
}
