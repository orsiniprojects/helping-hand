'use client'

import Link from 'next/link'
import { HelpingHand } from '@helpinghand/react'

export function SheetCard() {
  return (
    <HelpingHand.Zone
      id="pg-sheet"
      label="Bottom-sheet zone"
      presentation="sheet"
      content={
        <div>
          <p>
            This zone forces <code>presentation=&quot;sheet&quot;</code>, so it opens as a Base UI
            Drawer bottom sheet even on desktop. On phones, every zone does this automatically
            (<code>presentation=&quot;auto&quot;</code> + <code>sheetMedia</code>).
          </p>
          <p>Drag the handle down to dismiss, tap the ×, or press Escape — all equivalent.</p>
          <p>
            <Link href="/docs/api/">Presentation docs →</Link>
          </p>
        </div>
      }
      render={<section className="card" data-testid="card-sheet" />}
    >
      <h2>Sheet presentation</h2>
      <p>Opens as a bottom sheet everywhere — swipe it away on a phone.</p>
    </HelpingHand.Zone>
  )
}
