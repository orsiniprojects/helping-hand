import * as React from 'react'
import type { HelpingHandState } from '@helpinghand/core'
import { useHelpingHandContext } from './context'
import type { UseHelpingHandReturn } from './types'

const INACTIVE: HelpingHandState = { active: false }
const getInactive = () => INACTIVE
const noopSubscribe = () => () => {}

export function useHelpingHand(): UseHelpingHandReturn {
  const { engine } = useHelpingHandContext('useHelpingHand')
  const state = React.useSyncExternalStore(
    engine ? engine.subscribe : noopSubscribe,
    engine ? engine.getState : getInactive,
    getInactive,
  )
  const activate = React.useCallback(() => { engine?.activate() }, [engine])
  const deactivate = React.useCallback(() => { engine?.deactivate() }, [engine])
  const toggle = React.useCallback(() => { engine?.toggle() }, [engine])
  const openZone = React.useCallback((id: string) => { engine?.openZone(id) }, [engine])
  const close = React.useCallback(() => { engine?.close() }, [engine])

  return {
    active: state.active,
    openZoneId: state.active ? state.openZoneId : null,
    activate, deactivate, toggle, openZone, close,
  }
}
