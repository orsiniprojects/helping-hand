import { describe, expect, it } from 'vitest'
import { matchesShortcut, parseShortcut } from '../src/shortcut'

describe('parseShortcut', () => {
  it('parses modifiers and maps key tokens to codes', () => {
    expect(parseShortcut('shift+slash')).toEqual({ shift: true, ctrl: false, alt: false, meta: false, code: 'Slash' })
    expect(parseShortcut('ctrl+alt+k').code).toBe('KeyK')
    expect(parseShortcut('meta+1').code).toBe('Digit1')
    expect(parseShortcut('f1')).toMatchObject({ shift: false, code: 'F1' })
  })
})

describe('matchesShortcut', () => {
  const p = parseShortcut('shift+slash')
  it('requires exact modifier state', () => {
    expect(matchesShortcut(new KeyboardEvent('keydown', { code: 'Slash', shiftKey: true }), p)).toBe(true)
    expect(matchesShortcut(new KeyboardEvent('keydown', { code: 'Slash' }), p)).toBe(false)
    expect(matchesShortcut(new KeyboardEvent('keydown', { code: 'Slash', shiftKey: true, ctrlKey: true }), p)).toBe(false)
    expect(matchesShortcut(new KeyboardEvent('keydown', { code: 'KeyA', shiftKey: true }), p)).toBe(false)
  })
})
