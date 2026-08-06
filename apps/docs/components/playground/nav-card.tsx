'use client'

import Link from 'next/link'
import { HelpingHand } from '@helpinghand/react'

export function NavCard() {
  return (
    <HelpingHand.Zone
      id="pg-nav"
      label="Take me there"
      content={
        <div>
          <p>
            Explore mode survives route changes. Follow this link — the docs arrive with the mode
            still on, zones already highlighted. Interactive content + a live registry adds up to
            guided-<em>feeling</em> flows without tours.
          </p>
          <p>
            <Link href="/docs/getting-started/" data-testid="take-me-there">
              Take me to Getting started →
            </Link>
          </p>
        </div>
      }
      render={<section className="card" data-testid="card-nav" />}
    >
      <h2>Mode survives navigation</h2>
      <p>Open this zone and follow the link inside its explainer.</p>
    </HelpingHand.Zone>
  )
}
