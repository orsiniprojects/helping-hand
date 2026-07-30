import type { CursorConfig } from './types'

export function createCursorManager(config: CursorConfig | undefined) {
  let styleEl: HTMLStyleElement | null = null
  const resolved =
    config === false
      ? null
      : typeof config === 'string'
        ? { default: config, overZone: config }
        : { default: config?.default ?? 'help', overZone: config?.overZone ?? config?.default ?? 'help' }

  return {
    apply() {
      if (!resolved || styleEl) return
      styleEl = document.createElement('style')
      styleEl.setAttribute('data-hh-cursor', '')
      styleEl.textContent = [
        `html[data-hh-active], html[data-hh-active] * { cursor: ${resolved.default}; }`,
        `html[data-hh-active] [data-hh-zone][data-hh-hover], html[data-hh-active] [data-hh-zone][data-hh-hover] * { cursor: ${resolved.overZone}; }`,
        `html[data-hh-active] [data-hh-ui], html[data-hh-active] [data-hh-ui] * { cursor: auto !important; }`,
      ].join('\n')
      document.head.appendChild(styleEl)
    },
    remove() {
      styleEl?.remove()
      styleEl = null
    },
  }
}
