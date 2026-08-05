import * as React from 'react'
import { Popover } from '@base-ui/react/popover'
import type { HelpingHandState } from '@helpinghand/core'
import { useHelpingHandContext } from './context'
import { mergePartBags, resolvePresentation } from './presentation'
import { useMediaQuery } from './use-media-query'

const INACTIVE: HelpingHandState = { active: false }
const getInactive = () => INACTIVE
const noopSubscribe = () => () => {}
const getZero = () => 0

export function ExplainerHost() {
  const { engine, metaStore, labels, presentation, sheetMedia, zoneDefaults } =
    useHelpingHandContext('ExplainerHost')

  const state = React.useSyncExternalStore(
    engine ? engine.subscribe : noopSubscribe,
    engine ? engine.getState : getInactive,
    getInactive,
  )
  React.useSyncExternalStore(metaStore.subscribe, metaStore.getVersion, getZero)
  const sheetMatches = useMediaQuery(sheetMedia)

  const openZoneId = state.active ? state.openZoneId : null

  // The core overlay proxy is where focus returns when the explainer closes (spec §6).
  // Resolved in an effect (never during render); finalFocus reads it at close time.
  const proxyRef = React.useRef<HTMLElement | null>(null)
  React.useEffect(() => {
    proxyRef.current = openZoneId
      ? document.querySelector<HTMLElement>(
          `[data-hh-highlight][data-zone-id="${CSS.escape(openZoneId)}"]`,
        )
      : null
  }, [openZoneId])

  if (!engine || !openZoneId) return null
  const meta = metaStore.get(openZoneId)
  if (!meta) return null // zone registered outside React — core chrome only, no content host

  const mode = resolvePresentation(meta.presentation ?? presentation, sheetMatches)
  const onOpenChange = (open: boolean) => {
    if (!open) engine.close()
  }
  const ariaLabel = meta.label ?? labels.fallbackZoneLabel
  // Returning the proxy hands focus back to the zone; null falls back to Base UI's default.
  const finalFocusToProxy = () => proxyRef.current

  if (mode === 'popover') {
    const parts = mergePartBags(zoneDefaults.popoverProps ?? {}, meta.popoverProps ?? {})
    const arrow = parts.arrow
    return (
      <Popover.Root key={openZoneId} {...parts.root} open onOpenChange={onOpenChange}>
        <Popover.Portal {...parts.portal}>
          <Popover.Positioner
            {...parts.positioner}
            anchor={meta.element}
            data-hh-ui=""
            data-hh-overlay=""
            data-hh-explainer=""
          >
            <Popover.Popup
              aria-label={ariaLabel}
              {...parts.popup}
              data-presentation="popover"
              finalFocus={finalFocusToProxy}
            >
              {arrow ? <Popover.Arrow data-hh-arrow="" {...(typeof arrow === 'object' ? arrow : null)} /> : null}
              {meta.content}
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    )
  }

  return null // sheet presentation lands in the next task
}
