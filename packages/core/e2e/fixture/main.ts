import { createHelpingHand } from '../../src/index'
import '../../src/styles.css'

declare global {
  interface Window {
    __clicks: number
    __earlyCapture: number
    __submits: number
    __lastOpen: string | null
    __misses: Array<{ x: number; y: number }>
    __hh: ReturnType<typeof createHelpingHand>
  }
}

window.__clicks = 0
window.__earlyCapture = 0
window.__submits = 0
window.__lastOpen = null
window.__misses = []

// Hostile listener registered BEFORE the engine ever installs — documents spec §4's known edge.
window.addEventListener('click', () => { window.__earlyCapture++ }, { capture: true })

const countEl = document.querySelector('#count')!
document.querySelector('#counter-btn')!.addEventListener('click', () => {
  window.__clicks++
  countEl.textContent = String(window.__clicks)
})
document.querySelector('#form')!.addEventListener('submit', (e) => {
  e.preventDefault()
  window.__submits++
})

const hh = createHelpingHand({
  shortcut: 'shift+slash',
  scrim: true,
  onZoneOpenChange: (id) => { window.__lastOpen = id },
  onZoneMiss: (p) => { window.__misses.push(p) },
})
window.__hh = hh

hh.registerZone(document.querySelector('#counter-btn')!, { id: 'counter', label: 'Click counter' })
hh.registerZone(document.querySelector('#card')!, { id: 'card', label: 'Card' })
hh.registerZone(document.querySelector('#chart')!, { id: 'chart', label: 'Chart' })
hh.registerZone(document.querySelector('#boxed-zone')!, { id: 'boxed', label: 'Boxed' })
hh.registerZone(document.querySelector('#tilted')!, { id: 'tilted', label: 'Tilted' })

document.querySelector('#toggle')!.setAttribute('data-hh-ui', '')
document.querySelector('#toggle')!.addEventListener('click', () => hh.toggle())
