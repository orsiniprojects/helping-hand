export const version = '0.1.0'

import { HelpingHandProvider } from './provider'
import { HelpingHandZone } from './zone'
import { HelpingHandButton } from './button'

export { HelpingHandProvider, HelpingHandZone, HelpingHandButton }
export { defaultReactLabels } from './provider'
export { useHelpingHand } from './use-helping-hand'
export { useHelpingHandZone } from './use-helping-hand-zone'

/** Namespace access per spec §5: <HelpingHand.Provider> / <HelpingHand.Zone> / <HelpingHand.Button>. */
export const HelpingHand = {
  Provider: HelpingHandProvider,
  Zone: HelpingHandZone,
  Button: HelpingHandButton,
}

export type {
  HelpingHandButtonProps, HelpingHandProviderProps, HelpingHandReactLabels, HelpingHandZoneProps,
  PopoverPartProps, Presentation, SheetPartProps, UseHelpingHandReturn, UseHelpingHandZoneOptions,
  UseHelpingHandZoneReturn, ZoneDefaults, ZoneMeta,
} from './types'
export type { CursorConfig, HelpingHandLabels, HelpingHandState, ZoneOptions } from '@helpinghand/core'
