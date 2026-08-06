import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Providers } from './providers'
import { SiteHeader } from '../components/site-header'
import '@helpinghand/core/styles.css'
import '@helpinghand/react/styles.css'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'helpinghand — explore mode for your app', template: '%s · helpinghand' },
  description:
    'Freeze your app, click anything, learn what it is. A headless explore-mode library — user-directed exploration, not a tour.',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <SiteHeader />
          {children}
          <footer className="site-footer">
            MIT · <a href="https://github.com/orsiniprojects/helping-hand">GitHub</a> · This site
            explains itself — press the ? button and click anything.
          </footer>
        </Providers>
      </body>
    </html>
  )
}
