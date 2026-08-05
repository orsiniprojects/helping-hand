import { expectTypeOf, describe, it } from 'vitest'
import type {
  HelpingHandZoneProps, PopoverPartProps, Presentation, SheetPartProps, UseHelpingHandReturn,
} from '../src/types'

describe('public types', () => {
  it('host-owned props are typed out of the pass-through bags', () => {
    expectTypeOf<NonNullable<PopoverPartProps['positioner']>>().not.toHaveProperty('anchor')
    expectTypeOf<NonNullable<PopoverPartProps['root']>>().not.toHaveProperty('open')
    expectTypeOf<NonNullable<PopoverPartProps['root']>>().not.toHaveProperty('onOpenChange')
    expectTypeOf<NonNullable<SheetPartProps['root']>>().not.toHaveProperty('open')
    expectTypeOf<NonNullable<PopoverPartProps['popup']>>().not.toHaveProperty('finalFocus')
    expectTypeOf<NonNullable<SheetPartProps['popup']>>().not.toHaveProperty('finalFocus')
  })

  it('zone id is the zone id, presentation is the closed union, hook shape is exact', () => {
    expectTypeOf<HelpingHandZoneProps['id']>().toEqualTypeOf<string | undefined>()
    expectTypeOf<Presentation>().toEqualTypeOf<'auto' | 'popover' | 'sheet'>()
    expectTypeOf<UseHelpingHandReturn['openZone']>().toEqualTypeOf<(id: string) => void>()
    expectTypeOf<UseHelpingHandReturn['active']>().toEqualTypeOf<boolean>()
  })
})
