const VISUALLY_HIDDEN =
  'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap'

export function createAnnouncer() {
  let el: HTMLElement | null = null
  return {
    announce(text: string) {
      if (!el) {
        el = document.createElement('div')
        el.setAttribute('data-hh-live', '')
        el.setAttribute('aria-live', 'polite')
        el.style.cssText = VISUALLY_HIDDEN
        document.body.appendChild(el)
      }
      el.textContent = text
    },
    destroy() {
      el?.remove()
      el = null
    },
  }
}
