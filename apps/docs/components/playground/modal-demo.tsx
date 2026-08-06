'use client'

import { HelpingHand } from '@helpinghand/react'
import { playgroundStore } from './store'

export function ModalCard() {
  return (
    <HelpingHand.Zone
      id="pg-modal-card"
      label="Modal demo card"
      content={
        <p>
          Open the modal, then enter explore mode: the app freezes as-is, so the modal&apos;s own
          zone is explorable. UI hidden behind interaction is handled by freeze + interactive
          content — no passthrough exceptions.
        </p>
      }
      render={<section className="card" data-testid="card-modal" />}
    >
      <h2>Frozen as-is</h2>
      <p>Open a real modal, then explore it.</p>
      <button
        type="button"
        className="app-btn"
        data-testid="open-modal"
        onClick={() => playgroundStore.openModal()}
      >
        Open modal
      </button>
    </HelpingHand.Zone>
  )
}
