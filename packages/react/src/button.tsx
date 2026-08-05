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
        // Cast: @types/react's ButtonHTMLAttributes has no index signature for data-* keys, so
        // this literal (checked head-on as mergeProps's first argument) trips excess-property
        // checking even though data-* attributes are always valid at runtime. JSX call sites
        // (e.g. explainer-host.tsx) don't hit this — TS special-cases data-* only for JSX syntax.
        {
          type: 'button',
          'aria-pressed': active,
          'aria-label': labels.trigger,
          'data-hh-ui': '',
          'data-hh-trigger': '',
          ...(floating ? { 'data-floating': '', 'data-position': position } : null),
          onClick: () => toggle(),
          children: children ?? '?',
        } as React.ComponentPropsWithRef<'button'>,
        elementProps,
      ),
    })
  },
)
