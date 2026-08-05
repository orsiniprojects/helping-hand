import { describe, expect, it } from 'vitest'
import { defaultLabels, formatLabel } from '../src/labels'

describe('labels', () => {
  it('interpolates {placeholders} and leaves unknown ones intact', () => {
    expect(formatLabel('Explore — {count} topics', { count: 3 })).toBe('Explore — 3 topics')
    expect(formatLabel('{missing} stays', {})).toBe('{missing} stays')
  })
  it('ships complete defaults', () => {
    expect(defaultLabels.announceEnter).toContain('{count}')
    expect(defaultLabels.announceEnterOne).toContain('1 topic')
    expect(defaultLabels.announceEnterOne).not.toContain('topics')
    expect(defaultLabels.announceExit.length).toBeGreaterThan(0)
    expect(defaultLabels.fallbackZoneLabel.length).toBeGreaterThan(0)
  })
})
