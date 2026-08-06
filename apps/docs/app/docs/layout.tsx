import type { ReactNode } from 'react'
import Link from 'next/link'
import { HelpingHandZone } from '@helpinghand/react'

export default function DocsLayout({ children }: { children: ReactNode }) {
  return (
    <main className="docs-shell">
      <HelpingHandZone
        id="docs-sidebar"
        label="Docs navigation"
        content={
          <p>
            The guides, in reading order. Explore mode survives navigation — leave it on and click
            around each page as you land.
          </p>
        }
        render={<nav className="docs-nav" aria-label="Docs" />}
      >
        <Link href="/docs/getting-started/">Getting started</Link>
        <Link href="/docs/api/">API</Link>
        <Link href="/docs/theming/">Theming</Link>
        <Link href="/docs/accessibility/">Accessibility</Link>
      </HelpingHandZone>
      <article>{children}</article>
    </main>
  )
}
