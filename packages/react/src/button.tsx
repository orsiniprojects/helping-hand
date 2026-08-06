import * as React from 'react'
import { useRender } from '@base-ui/react/use-render'
import { mergeProps } from '@base-ui/react/merge-props'
import { useHelpingHandContext } from './context'
import { useHelpingHand } from './use-helping-hand'
import type { HelpingHandButtonProps } from './types'

export const HelpingHandButton = React.forwardRef<HTMLButtonElement, HelpingHandButtonProps>(
  function HelpingHandButton(props, forwardedRef) {
    const { render, floating = false, position = 'bottom-right', children, ...elementProps } = props
    const { labels } = useHelpingHandContext('HelpingHand.Button')
    const { active, toggle } = useHelpingHand()

    return useRender({
      render,
      defaultTagName: 'button',
      ref: forwardedRef,
      props: mergeProps<'button'>(
        {
          type: 'button',
          'aria-pressed': active,
          'aria-label': labels.trigger,
          onClick: () => toggle(),
          children: children ?? '?',
          // Cast only the data-* record: @types/react has no index signature for data-* keys
          // outside JSX syntax. Spread members skip excess-property checking, so the typed
          // keys above keep their typo protection (the M2 whole-literal cast lost it).
          ...({
            'data-hh-ui': '',
            'data-hh-trigger': '',
            ...(floating ? { 'data-floating': '', 'data-position': position } : null),
          } as Record<`data-${string}`, string>),
        },
        elementProps,
      ),
    })
  },
)
