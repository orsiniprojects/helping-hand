import type * as React from 'react'
import type { CursorConfig, HelpingHandLabels } from '@helpinghand/core'
import type { Popover } from '@base-ui/react/popover'
import type { Drawer } from '@base-ui/react/drawer'
import type { useRender } from '@base-ui/react/use-render'

export type Presentation = 'auto' | 'popover' | 'sheet'

/** Core announcement labels plus the React-side strings. All overridable via Provider `labels` (i18n). */
export type HelpingHandReactLabels = HelpingHandLabels & {
  /** Accessible name of <HelpingHand.Button>. */
  trigger: string
  /** Accessible name of the sheet's close button. */
  close: string
}

/** Props the explainer host owns — never accepted through the pass-through bags. */
type HostOwnedRootProps = 'open' | 'defaultOpen' | 'onOpenChange' | 'children'

/** Per-part pass-through for the popover presentation, in Base UI's own vocabulary (spec §5). */
export type PopoverPartProps = {
  root?: Omit<Popover.Root.Props, HostOwnedRootProps>
  portal?: Omit<Popover.Portal.Props, 'children'>
  /** `anchor` is host-owned: always the zone element. */
  positioner?: Omit<Popover.Positioner.Props, 'anchor' | 'children'>
  /** `finalFocus` is host-owned — focus returns to the zone's overlay proxy on close (spec §6 focus contract). `initialFocus` passes through (honored). */
  popup?: Omit<Popover.Popup.Props, 'children' | 'finalFocus'>
  /** true renders a default arrow ([data-hh-arrow], styled by the optional stylesheet); an object passes Popover.Arrow props. */
  arrow?: boolean | Popover.Arrow.Props
}

/** Per-part pass-through for the sheet presentation (Base UI Drawer parts). */
export type SheetPartProps = {
  root?: Omit<Drawer.Root.Props, HostOwnedRootProps>
  portal?: Omit<Drawer.Portal.Props, 'children'>
  viewport?: Omit<Drawer.Viewport.Props, 'children'>
  /** `finalFocus` is host-owned — focus returns to the zone's overlay proxy on close (spec §6 focus contract). `initialFocus` passes through (honored). */
  popup?: Omit<Drawer.Popup.Props, 'children' | 'finalFocus'>
  content?: Omit<Drawer.Content.Props, 'children'>
}

export type ZoneDefaults = {
  popoverProps?: PopoverPartProps
  sheetProps?: SheetPartProps
}

export interface HelpingHandProviderProps {
  children?: React.ReactNode
  /** Mount-time core config (changing them requires remounting the Provider). */
  cursor?: CursorConfig
  scrim?: boolean
  container?: HTMLElement
  shortcut?: string
  /** Reactive React-side config. */
  presentation?: Presentation
  sheetMedia?: string
  zoneDefaults?: ZoneDefaults
  /**
   * Announcement + UI strings (i18n). The four core keys (`announceEnter`, `announceEnterOne`,
   * `announceExit`, `fallbackZoneLabel`) are MOUNT-TIME — the engine captures them at
   * construction, so changing them requires remounting the Provider. Only `trigger` and
   * `close` are reactive.
   */
  labels?: Partial<HelpingHandReactLabels>
  zIndex?: number
  onActiveChange?: (active: boolean) => void
  onZoneOpenChange?: (zoneId: string | null) => void
  onZoneMiss?: (point: { x: number; y: number }) => void
}

export interface UseHelpingHandReturn {
  active: boolean
  openZoneId: string | null
  activate: () => void
  deactivate: () => void
  toggle: () => void
  openZone: (id: string) => void
  close: () => void
}

export interface UseHelpingHandZoneOptions {
  /** Stable zone id (analytics + openZone). Defaults to a hydration-safe useId-derived id. */
  id?: string
  /** Accessible name of the zone (dev-warns when missing — spec §6). */
  label?: string
  disabled?: boolean
  content?: React.ReactNode
  presentation?: Presentation
  popoverProps?: PopoverPartProps
  sheetProps?: SheetPartProps
}

export interface UseHelpingHandZoneReturn {
  /** The resolved zone id. */
  id: string
  /** Attach to the zone element. */
  ref: React.RefCallback<Element>
  /** Spread onto the zone element (server-renders data-hh-zone so CSS hooks exist pre-hydration). */
  zoneProps: { 'data-hh-zone': '' }
}

/** Zone renders a plain <div data-hh-zone> by default; `render` merges onto your own element
 * (Base UI render-prop convention). NOTE: `id` here is the ZONE id, not the DOM id — set a DOM
 * id via render={<div id="…" />}. `content` is also omitted — React's generic HTML `content`
 * attribute (`string`, RDFa) would conflict with `UseHelpingHandZoneOptions.content: React.ReactNode`. */
export interface HelpingHandZoneProps
  extends Omit<useRender.ComponentProps<'div'>, 'id' | 'content'>, UseHelpingHandZoneOptions {}

export interface HelpingHandButtonProps extends useRender.ComponentProps<'button'> {
  /** Opt into the stylesheet's floating "?" FAB. */
  floating?: boolean
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'
}

/** React-side record the explainer host reads for the open zone. */
export type ZoneMeta = {
  element: Element
  label?: string
  content?: React.ReactNode
  presentation?: Presentation
  popoverProps?: PopoverPartProps
  sheetProps?: SheetPartProps
}
