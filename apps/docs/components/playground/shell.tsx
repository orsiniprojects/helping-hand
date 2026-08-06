'use client'

import type { ReactNode } from 'react'
import { HelpingHand } from '@helpinghand/react'
import { playgroundStore, usePlayground } from './store'

export function PlaygroundShell({ children }: { children: ReactNode }) {
  const { modalOpen } = usePlayground()
  return (
    <>
      <div className="pg-grid">{children}</div>
      {modalOpen ? (
        <div className="modal-backdrop">
          <div role="dialog" aria-label="Demo modal" className="modal" data-testid="modal">
            <HelpingHand.Zone
              id="pg-modal"
              label="Demo modal"
              content={
                <p>
                  The app was frozen exactly as-is — this modal was open when explore mode came
                  on, so its zone works like any other. No snapshotting, no state manipulation:
                  freeze only means input suppression.
                </p>
              }
            >
              <h2>A real app modal</h2>
              <p>
                Enter explore mode while I am open (the ? button floats above the backdrop) and
                click me — hidden-behind-interaction UI is handled by freeze + interactive
                content.
              </p>
            </HelpingHand.Zone>
            <button
              type="button"
              className="app-btn"
              data-testid="close-modal"
              onClick={() => playgroundStore.closeModal()}
            >
              Close
            </button>
          </div>
        </div>
      ) : null}
    </>
  )
}
