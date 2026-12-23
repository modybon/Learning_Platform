import type { Total } from '../content/total'

export const Bar = ({ percent, className = 'h-3' }: { percent: number; className?: string }) => (
  <div className={`overflow-hidden rounded-full border border-ink bg-panel ${className}`} aria-hidden="true">
    <div className="h-full bg-accent" style={{ width: `${percent}%` }} />
  </div>
)

export const countsOf = ({ lessons, tests }: Total) => `${lessons[0]} of ${lessons[1]} lessons and ${tests[0]} of ${tests[1]} tests complete`

/** A large percentage with a bar below it. */
export const TotalProgress = ({ title, total }: { title: string; total: Total }) => (
  <div>
    <div className="flex items-end justify-between gap-4">
      <h2 className="text-xl">{title}</h2>
      <strong className="font-display text-4xl leading-none font-semibold tabular-nums">{total.percent}%</strong>
    </div>
    <Bar percent={total.percent} className="mt-3 h-4" />
    <p className="mt-2 text-sm">{countsOf(total)}</p>
  </div>
)
