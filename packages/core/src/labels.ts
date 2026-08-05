export type HelpingHandLabels = {
  announceEnter: string
  announceEnterOne: string
  announceExit: string
  fallbackZoneLabel: string
}

export const defaultLabels: HelpingHandLabels = {
  announceEnter: 'Explore mode on — {count} topics. Tab between topics, Enter to open, Escape to exit.',
  announceEnterOne: 'Explore mode on — 1 topic. Tab to it, Enter to open, Escape to exit.',
  announceExit: 'Explore mode off.',
  fallbackZoneLabel: 'Help topic',
}

export function formatLabel(template: string, vars: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match,
  )
}
