import type { Mission } from './mission'

export const steps: { name: string; slip?: string }[] = [
  { name: 'Rename d to discount' },
  { name: 'Give 0.2 the name TAX_RATE' },
  { name: 'Move adding up into sum()', slip: 'The quantity got lost while moving the code.' },
  { name: 'Use sum() for the invoice too' },
  { name: 'Move the tax into withTax()' },
  { name: 'Replace the chain of ifs by a price table', slip: 'Two prices were swapped in the table.' },
  { name: 'Move delivery into its own file' },
  { name: 'Delete the function nobody calls' },
]

export interface Work {
  done: number // steps taken
  bugs: number[] // steps that broke something, still in the code
  safe: number // steps taken when the tests last passed
  known: number[] // slips you have found once and will not make again
  longest: number // most steps ever taken without testing
  tests: 'none' | 'green' | 'red'
  suspects: number
  released: 'no' | 'fine' | 'broken'
  feature: number // places changed for the new feature, 0 if not added
}
export const startWork: Work = { done: 0, bugs: [], safe: 0, known: [], longest: 0, tests: 'none', suspects: 0, released: 'no', feature: 0 }

export type Action = 'step' | 'test' | 'undo' | 'release' | 'feature'
export function canDo(w: Work, action: Action): boolean {
  if (w.released !== 'no') return false
  if (action === 'step') return w.done < steps.length && w.feature === 0
  if (action === 'undo') return w.done > w.safe && w.feature === 0
  return action !== 'feature' || w.feature === 0
}

export function work(w: Work, action: Action): Work {
  if (!canDo(w, action)) return w
  switch (action) {
    case 'step': {
      const slips = steps[w.done].slip && !w.known.includes(w.done)
      return { ...w, done: w.done + 1, bugs: slips ? [...w.bugs, w.done] : w.bugs, tests: 'none', longest: Math.max(w.longest, w.done + 1 - w.safe) }
    }
    case 'test':
      return w.bugs.length ? { ...w, tests: 'red', suspects: w.done - w.safe } : { ...w, tests: 'green', safe: w.done, suspects: 0 }
    case 'undo':
      // You learn about a slip only if the tests have shown it.
      return { ...w, done: w.safe, bugs: [], known: w.tests === 'red' ? [...w.known, ...w.bugs] : w.known, tests: 'none', suspects: 0 }
    case 'release':
      return { ...w, released: w.bugs.length ? 'broken' : 'fine' }
    case 'feature':
      return { ...w, feature: w.done >= 6 ? 1 : 4, tests: 'none' }
  }
}

export const refactoringMissions: Mission<Work>[] = [
  {
    title: 'Just be careful', task: 'Take all 8 steps and release, without running the tests.',
    learned: 'Every step looked harmless, and two of them went wrong. Now your customers are the ones who find out.',
    done: (w) => w.released === 'broken' && w.done === steps.length,
  },
  {
    title: 'Test at the end', task: 'Start again. Take all 8 steps, and only then run the tests.',
    learned: 'The tests fail, and any of the eight steps may be the cause. Knowing that something is broken is not knowing what.',
    done: (w) => w.tests === 'red' && w.suspects === steps.length,
  },
  {
    title: 'Small steps', task: 'Start again. Finish all 8 steps with passing tests, and never take more than 2 steps between two test runs.',
    learned: 'When a test failed, only one or two steps could be the reason. Going back cost almost nothing.',
    done: (w) => w.tests === 'green' && w.done === steps.length && w.longest <= 2,
  },
  {
    title: 'Now the feature', task: 'Add express delivery so that it changes the code in one place only, with nothing broken.',
    learned: 'In the old code, it would have touched four places. Refactoring first made the change easy. Do both at once, and you no longer know which of them broke something.',
    done: (w) => w.feature === 1 && w.bugs.length === 0,
  },
]
