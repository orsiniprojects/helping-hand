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
