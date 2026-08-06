import type { Presentation } from './types'

export function resolvePresentation(preferred: Presentation, sheetMatches: boolean): 'popover' | 'sheet' {
  return preferred === 'auto' ? (sheetMatches ? 'sheet' : 'popover') : preferred
}

/** Per-part shallow merge: `{...defaults.part, ...overrides.part}` when both are objects;
 * otherwise the override replaces wholesale (e.g. `arrow: false`). NOTE: parts present on only
 * one side are returned BY REFERENCE (shallow by design) — treat part bags as immutable config;
 * mutation is unsupported. */
export function mergePartBags<T extends Record<string, unknown>>(
  defaults: T | undefined,
  overrides: T | undefined,
): T {
  if (!defaults) return overrides ?? ({} as T)
  if (!overrides) return defaults
  const out: Record<string, unknown> = { ...defaults }
  for (const key of Object.keys(overrides)) {
    const d = defaults[key]
    const o = overrides[key]
    out[key] =
      d && o && typeof d === 'object' && typeof o === 'object' && !Array.isArray(d) && !Array.isArray(o)
        ? { ...d, ...o }
        : o
  }
  return out as T
}
