'use client'

import { HelpingHand } from '@helpinghand/react'

const PARAS = [
  'Inner containers keep native momentum scrolling while explore mode is on — suppression is capture-phase listeners, not a glass pane.',
  'Zones inside this box are measured through the inner scroll position; highlights track frame-accurately.',
  'This paragraph is a zone. Scroll it out of view and its highlight is culled by an IntersectionObserver, so hundreds of zones stay cheap.',
  "Sticky positioning, transforms, pinch zoom — geometry is the engine's job, not yours.",
  'The end. Scroll back up.',
]

export function ScrollSticky() {
  return (
    <section className="card" data-testid="card-scroll">
      <h2>Scroll container + sticky</h2>
      <div className="scrollbox" data-testid="scrollbox" tabIndex={0} role="region" aria-label="Scrollable demo content">
        <HelpingHand.Zone
          id="pg-sticky"
          label="Sticky heading"
          content={
            <p>
              This heading is sticky INSIDE the scrollbox — exactly the kind of geometry the
              engine owns. The highlight hugs it wherever it sticks.
            </p>
          }
          render={<h3 className="sticky-head" />}
        >
          Sticky heading (scroll me)
        </HelpingHand.Zone>
        {PARAS.map((text, index) =>
          index === 2 ? (
            <HelpingHand.Zone
              key={index}
              id="pg-boxed"
              label="Paragraph inside a scroll container"
              content={
                <p>
                  This zone lives inside an overflow container — measured through the inner scroll,
                  culled when it leaves the box.
                </p>
              }
            >
              <p>{text}</p>
            </HelpingHand.Zone>
          ) : (
            <p key={index}>{text}</p>
          ),
        )}
      </div>
    </section>
  )
}
