import * as React from 'react'
import type { HelpingHand } from '@helpinghand/core'
import type { ZoneMetaStore } from './meta-store'
import type { HelpingHandReactLabels, Presentation, ZoneDefaults } from './types'

export type HelpingHandContextValue = {
  engine: HelpingHand | null
  metaStore: ZoneMetaStore
  labels: HelpingHandReactLabels
  presentation: Presentation
  sheetMedia: string
  zoneDefaults: ZoneDefaults
}

export const HelpingHandContext = React.createContext<HelpingHandContextValue | null>(null)

export function useHelpingHandContext(caller: string): HelpingHandContextValue {
  const ctx = React.useContext(HelpingHandContext)
  if (!ctx) {
    throw new Error(`helpinghand: ${caller} must be used inside <HelpingHand.Provider>.`)
  }
  return ctx
}
