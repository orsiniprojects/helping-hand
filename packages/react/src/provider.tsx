import * as React from 'react'
import { createHelpingHand, defaultLabels, type HelpingHand } from '@helpinghand/core'
import { HelpingHandContext, type HelpingHandContextValue } from './context'
import { ExplainerHost } from './explainer-host'
import { createZoneMetaStore } from './meta-store'
import type { HelpingHandProviderProps, HelpingHandReactLabels } from './types'

export const defaultReactLabels: HelpingHandReactLabels = {
  ...defaultLabels,
  trigger: 'Explore this page',
  close: 'Close',
}

const EMPTY_ZONE_DEFAULTS = {}

export function HelpingHandProvider(props: HelpingHandProviderProps) {
  const {
    children, cursor, scrim, container, shortcut, zIndex,
    presentation = 'auto', sheetMedia = '(max-width: 640px)',
    zoneDefaults, labels: labelOverrides,
    onActiveChange, onZoneOpenChange, onZoneMiss,
  } = props

  const parent = React.useContext(HelpingHandContext)
  const warnedNestedRef = React.useRef(false)
  React.useEffect(() => {
    if (process.env.NODE_ENV !== 'production' && parent && !warnedNestedRef.current) {
      warnedNestedRef.current = true // once per Provider instance — StrictMode re-runs effects, refs persist
      console.warn('helpinghand: nested <HelpingHand.Provider> detected — one engine per page (spec §5).')
    }
  }, [parent])

  const [engine, setEngine] = React.useState<HelpingHand | null>(null)
  const [metaStore] = React.useState(createZoneMetaStore)

  const callbacksRef = React.useRef({ onActiveChange, onZoneOpenChange, onZoneMiss })
  React.useEffect(() => {
    callbacksRef.current = { onActiveChange, onZoneOpenChange, onZoneMiss }
  })

  const labels = React.useMemo<HelpingHandReactLabels>(
    () => ({ ...defaultReactLabels, ...labelOverrides }),
    [labelOverrides],
  )

  // Core config is mount-time by design: the engine is constructed exactly once, client-side only
  // (createHelpingHand attaches a window keydown when `shortcut` is set, and constructs observers).
  // Changing cursor/scrim/container/shortcut/core labels requires remounting the Provider.
  // The empty dep array is deliberate; callbacks stay fresh through callbacksRef.
  React.useEffect(() => {
    const created = createHelpingHand({
      cursor, scrim, container, shortcut,
      labels: {
        announceEnter: labels.announceEnter,
        announceEnterOne: labels.announceEnterOne,
        announceExit: labels.announceExit,
        fallbackZoneLabel: labels.fallbackZoneLabel,
      },
      onActiveChange: (active) => callbacksRef.current.onActiveChange?.(active),
      onZoneOpenChange: (zoneId) => callbacksRef.current.onZoneOpenChange?.(zoneId),
      onZoneMiss: (point) => callbacksRef.current.onZoneMiss?.(point),
    })
    setEngine(created)
    return () => {
      setEngine(null)
      created.destroy()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount-time config, see comment above
  }, [])

  React.useEffect(() => {
    if (zIndex == null) return
    document.documentElement.style.setProperty('--hh-z', String(zIndex))
    return () => {
      document.documentElement.style.removeProperty('--hh-z')
    }
  }, [zIndex])

  const value = React.useMemo<HelpingHandContextValue>(
    () => ({
      engine, metaStore, labels, presentation, sheetMedia,
      zoneDefaults: zoneDefaults ?? EMPTY_ZONE_DEFAULTS,
    }),
    [engine, metaStore, labels, presentation, sheetMedia, zoneDefaults],
  )

  return (
    <HelpingHandContext.Provider value={value}>
      {children}
      <ExplainerHost />
    </HelpingHandContext.Provider>
  )
}
