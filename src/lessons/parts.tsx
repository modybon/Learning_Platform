import type { ReactNode } from 'react'

export const Columns = ({ children }: { children: ReactNode }) => <div className="grid gap-x-16 lg:grid-cols-2">{children}</div>

/** Short terms with explanations, side by side. */
export const Terms = ({ items }: { items: [string, ReactNode][] }) => (
  <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
    {items.map(([term, text]) => (
      <div key={term} className="border-t-2 border-ink pt-3">
        <dt className="font-display text-lg font-semibold">{term}</dt>
        <dd className="mt-1">{text}</dd>
      </div>
    ))}
  </dl>
)

/** One design that works, hidden until the reader asks for it. */
export const Solution = ({ steps }: { steps: [string, ReactNode][] }) => (
  <details className="mt-10 rounded-xl border border-line p-4 sm:p-6">
    <summary className="font-display text-xl font-semibold">Stuck? Show one design that passes every stage</summary>
    <ol className="mt-5 grid gap-x-16 gap-y-5 lg:grid-cols-2">
      {steps.map(([stage, text]) => (
        <li key={stage}><strong>{stage}</strong><p className="mt-1">{text}</p></li>
      ))}
    </ol>
  </details>
)
