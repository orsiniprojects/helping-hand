import type { Metadata } from 'next'
import { PlaygroundShell } from '../../components/playground/shell'
import { CounterCard } from '../../components/playground/counter-card'
import { DynamicList } from '../../components/playground/dynamic-list'
import { ModalCard } from '../../components/playground/modal-demo'
import { ScrollSticky } from '../../components/playground/scroll-sticky'
import { SwapZone } from '../../components/playground/swap-zone'
import { SheetCard } from '../../components/playground/sheet-card'
import { NavCard } from '../../components/playground/nav-card'
import { MissLog } from '../../components/playground/miss-log'

export const metadata: Metadata = { title: 'Playground' }

export default function PlaygroundPage() {
  return (
    <main>
      <h1>Kitchen-sink playground</h1>
      <p>
        Every hard case on one page: nested zones, a modal, sticky headers, scroll containers,
        dynamic lists. This page is simultaneously the docs playground, the dogfood, and the
        repo&apos;s Playwright fixture — the claims on these cards are enforced in CI. Toggle
        explore mode with the ? button or <kbd>Shift</kbd>+<kbd>/</kbd>.
      </p>
      <PlaygroundShell>
        <CounterCard />
        <DynamicList />
        <ModalCard />
        <ScrollSticky />
        <SwapZone />
        <SheetCard />
        <NavCard />
        <MissLog />
      </PlaygroundShell>
    </main>
  )
}
