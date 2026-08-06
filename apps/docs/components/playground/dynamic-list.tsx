'use client'

import { HelpingHand } from '@helpinghand/react'
import { playgroundStore, usePlayground } from './store'

export function DynamicList() {
  const { items } = usePlayground()
  return (
    <HelpingHand.Zone
      id="pg-list"
      label="Dynamic list"
      content={
        <div>
          <p>
            Zones mount and unmount freely while the mode is active — the registry is live. Add an
            item from right here and watch it arrive already highlighted:
          </p>
          <button type="button" className="app-btn primary" onClick={() => playgroundStore.addItem()}>
            Add item
          </button>
        </div>
      }
      render={<section className="card" data-testid="card-list" />}
    >
      <h2>Dynamic zones</h2>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {items.map((n) => (
          <HelpingHand.Zone
            key={n}
            id={`pg-item-${n}`}
            label={`List item ${n}`}
            content={
              <p>
                Item {n} registered its own zone on mount — nested inside the list zone, so
                clicking it opens THIS explainer (deepest wins), while the list stays reachable by
                keyboard and via its header area.
              </p>
            }
            render={<li className="item-row" />}
          >
            <span>Item {n}</span>
            <button type="button" className="app-btn" onClick={() => playgroundStore.removeItem()}>
              Remove last
            </button>
          </HelpingHand.Zone>
        ))}
      </ul>
    </HelpingHand.Zone>
  )
}
