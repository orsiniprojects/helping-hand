'use client'

import * as React from 'react'
import { HelpingHand } from '@helpinghand/react'
import { playgroundStore } from './store'

export function CounterCard() {
  const [count, setCount] = React.useState(0)
  return (
    <HelpingHand.Zone
      id="pg-counter"
      label="Counter card"
      content={
        <div>
          <p>
            A live widget. With explore mode on, clicking Increment is <strong>suppressed</strong>{' '}
            — the count cannot change. That is the one rule: app interactions never fire.
          </p>
          <p>
            Interactive content is the sanctioned escape hatch, though — this button drives real
            app state from inside an explainer:
          </p>
          <button
            type="button"
            className="app-btn primary"
            onClick={() => playgroundStore.openModal()}
          >
            Show me the modal
          </button>
        </div>
      }
      render={<section className="card" data-testid="card-counter" />}
    >
      <h2>Suppression</h2>
      <p>
        Count: <output data-testid="counter-value">{count}</output>
      </p>
      <button
        type="button"
        className="app-btn"
        data-testid="increment"
        onClick={() => setCount((current) => current + 1)}
      >
        Increment
      </button>
    </HelpingHand.Zone>
  )
}
