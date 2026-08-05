import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { version } from '../src/index'

describe('package smoke', () => {
  it('exports a version', () => {
    expect(version).toBe('0.1.0')
  })

  it('renders JSX under jsdom with the toolchain wired', () => {
    render(<button type="button">ok</button>)
    expect(screen.getByText('ok')).toBeDefined()
  })
})
