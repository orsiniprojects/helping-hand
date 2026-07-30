export type ParsedShortcut = {
  shift: boolean
  ctrl: boolean
  alt: boolean
  meta: boolean
  code: string
}

const NAMED: Record<string, string> = {
  slash: 'Slash', period: 'Period', comma: 'Comma', space: 'Space',
  backquote: 'Backquote', minus: 'Minus', equal: 'Equal',
}

function toCode(token: string): string {
  if (/^[a-z]$/.test(token)) return `Key${token.toUpperCase()}`
  if (/^[0-9]$/.test(token)) return `Digit${token}`
  if (/^f([1-9]|1[0-2])$/.test(token)) return token.toUpperCase()
  return NAMED[token] ?? token.charAt(0).toUpperCase() + token.slice(1)
}

export function parseShortcut(s: string): ParsedShortcut {
  const tokens = s.toLowerCase().split('+').map((t) => t.trim())
  const key = tokens.pop() ?? ''
  return {
    shift: tokens.includes('shift'),
    ctrl: tokens.includes('ctrl'),
    alt: tokens.includes('alt'),
    meta: tokens.includes('meta'),
    code: toCode(key),
  }
}

export function matchesShortcut(e: KeyboardEvent, p: ParsedShortcut): boolean {
  return (
    e.code === p.code &&
    e.shiftKey === p.shift &&
    e.ctrlKey === p.ctrl &&
    e.altKey === p.alt &&
    e.metaKey === p.meta
  )
}
