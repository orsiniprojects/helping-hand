import Link from 'next/link'
import { HelpingHandZone } from '@helpinghand/react'

export function SiteHeader() {
  return (
    <HelpingHandZone
      id="site-nav"
      label="Site navigation"
      content={
        <div>
          <p>
            Jump between the pitch, the guides, and the kitchen-sink playground. In explore mode,
            navigation clicks are frozen like everything else — links inside an explainer are the
            sanctioned way to travel:
          </p>
          <p>
            <Link href="/playground/">Straight to the playground →</Link>
          </p>
        </div>
      }
      render={<header className="site-header" />}
    >
      <Link className="brand" href="/">
        helpinghand
      </Link>
      <nav aria-label="Site">
        <Link href="/docs/getting-started/">Docs</Link>
        <Link href="/playground/">Playground</Link>
        <a href="https://github.com/orsiniprojects/helping-hand">GitHub</a>
      </nav>
    </HelpingHandZone>
  )
}
