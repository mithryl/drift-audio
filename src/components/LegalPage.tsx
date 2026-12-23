import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

import DepthField from './DepthField'

/** Shared shell for the privacy and accessibility pages. */
export default function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <DepthField />
      <main className="mx-auto max-w-[680px] px-5 py-16 sm:py-24">
        <Link
          to="/"
          className="label-mono inline-flex items-center gap-1.5 text-accent transition-colors hover:text-accent-bright"
        >
          ← Drift
        </Link>
        <h1 className="mt-8 text-3xl font-semibold tracking-tight text-foreground">{title}</h1>
        <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-muted">{children}</div>
      </main>
    </>
  )
}
