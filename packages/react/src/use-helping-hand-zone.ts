import * as React from 'react'
import { useHelpingHandContext } from './context'
import type { UseHelpingHandZoneOptions, UseHelpingHandZoneReturn } from './types'

// Layout effect on the client (registration must precede paint and detach synchronously on
// unmount so the open explainer closes before its anchor disappears); plain effect on the
// server, where it never runs — avoids the React 18 renderToString warning.
const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? React.useLayoutEffect : React.useEffect

export function useHelpingHandZone(options: UseHelpingHandZoneOptions = {}): UseHelpingHandZoneReturn {
  const { engine, metaStore } = useHelpingHandContext('useHelpingHandZone')
  const autoId = React.useId()
  const id = options.id ?? `hh-${autoId}`
  const { label, disabled = false, content, presentation, popoverProps, sheetProps } = options

  // Callback ref + state so a render-prop element swap (new DOM node, same component)
  // re-runs registration against the new element.
  const [element, setElement] = React.useState<Element | null>(null)
  const ref = React.useCallback((node: Element | null) => setElement(node), [])

  useIsomorphicLayoutEffect(() => {
    if (!engine || !element) return
    return engine.registerZone(element, { id, label, disabled })
  }, [engine, element, id, label, disabled])

  // No dep array: content is a ReactNode whose identity changes render-to-render, and the
  // open explainer must always see the latest. The store bumps a version; only the host
  // subscribes, and it renders null while no explainer is open.
  React.useEffect(() => {
    if (!element) return
    metaStore.set(id, { element, label, content, presentation, popoverProps, sheetProps })
  })

  React.useEffect(() => () => metaStore.delete(id), [metaStore, id])

  React.useEffect(() => {
    if (process.env.NODE_ENV !== 'production' && !label) {
      console.warn(
        `helpinghand: zone "${id}" has no label — screen-reader users get the fallback name. Pass label (spec §6).`,
      )
    }
  }, [id, label])

  return { id, ref, zoneProps: { 'data-hh-zone': '' } }
}
