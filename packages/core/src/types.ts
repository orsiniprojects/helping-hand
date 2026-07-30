import type { HelpingHandLabels } from './labels'

export type HelpingHandState =
  | { active: false }
  | { active: true; openZoneId: string | null; hoveredZoneId: string | null }

export type ZoneOptions = { id?: string; label?: string; disabled?: boolean }

export type ZoneRecord = {
  id: string
  element: Element
  label: string | undefined
  disabled: boolean
}

export type MeasuredZone = { zone: ZoneRecord; rect: DOMRect; visible: boolean }

export type CursorConfig = string | { default?: string; overZone?: string } | false

export type HelpingHandConfig = {
  cursor?: CursorConfig
  scrim?: boolean
  container?: HTMLElement
  shortcut?: string
  labels?: Partial<HelpingHandLabels>
  onActiveChange?: (active: boolean) => void
  onZoneOpenChange?: (zoneId: string | null) => void
  onZoneMiss?: (point: { x: number; y: number }) => void
}
