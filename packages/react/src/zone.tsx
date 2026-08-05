import * as React from 'react'
import { useRender } from '@base-ui/react/use-render'
import { mergeProps } from '@base-ui/react/merge-props'
import { useHelpingHandZone } from './use-helping-hand-zone'
import type { HelpingHandZoneProps } from './types'

export const HelpingHandZone = React.forwardRef<HTMLDivElement, HelpingHandZoneProps>(
  function HelpingHandZone(props, forwardedRef) {
    const {
      id, label, disabled, content, presentation, popoverProps, sheetProps,
      render, children, ...elementProps
    } = props
    const zone = useHelpingHandZone({ id, label, disabled, content, presentation, popoverProps, sheetProps })
    return useRender({
      render,
      defaultTagName: 'div',
      ref: [zone.ref as React.Ref<HTMLDivElement>, forwardedRef],
      props: mergeProps<'div'>({ ...zone.zoneProps, children }, elementProps),
    })
  },
)
