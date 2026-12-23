interface Base {
  prompt: string
  why: string
  /** A request, log or similar, shown as code. */
  detail?: string
}

export type Question = Base & (
  | { kind: 'one'; options: string[]; answer: number }
  | { kind: 'many'; options: string[]; answers: number[] }
  | { kind: 'order'; steps: string[] } // written in the correct order
  | { kind: 'sort'; groups: string[]; items: [text: string, group: number][] }
  | { kind: 'number'; answer: number; unit: string }
)

/**
 * one, many: chosen option indexes. order: step indexes from first to last.
 * sort: a group index per item, or -1 if not placed. number: the typed text.
 */
export type Answer = number[] | string

/** Three quarters of the questions. */
export const passMark = (questions: unknown[]) => Math.ceil(questions.length * 0.75)

export const parseNumber = (text: string) => {
  const cleaned = text.trim().replace(/,(?=\d{3}(\D|$))/g, '')
  return /^-?\d+([.,]\d+)?$/.test(cleaned) ? Number(cleaned.replace(',', '.')) : NaN
}

/** Whether there is enough of an answer to grade. */
export function isAnswered(question: Question, answer: Answer | undefined): boolean {
  if (answer === undefined) return false
  if (typeof answer === 'string') return !Number.isNaN(parseNumber(answer))
  return question.kind === 'sort' ? !answer.includes(-1) : answer.length > 0
}

export function isCorrect(question: Question, answer: Answer | undefined): boolean {
  if (answer === undefined) return false
  if (question.kind === 'number') return typeof answer === 'string' && Math.abs(parseNumber(answer) - question.answer) < 1e-6
  if (typeof answer === 'string') return false
  switch (question.kind) {
    case 'one': return answer.length === 1 && answer[0] === question.answer
    case 'many': return answer.length === question.answers.length && question.answers.every((i) => answer.includes(i))
    case 'order': return answer.length === question.steps.length && answer.every((step, place) => step === place)
    case 'sort': return answer.length === question.items.length && question.items.every(([, group], i) => answer[i] === group)
  }
}

function shuffle(count: number): number[] {
  const list = Array.from({ length: count }, (_, i) => i)
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

/** The order in which to show a question's options, items or steps. */
export function layoutOf(question: Question): number[] {
  if (question.kind === 'number') return []
  if (question.kind === 'one' || question.kind === 'many') return shuffle(question.options.length)
  if (question.kind === 'sort') return shuffle(question.items.length)
  const layout = shuffle(question.steps.length)
  // Never hand out the solution.
  return layout.every((step, place) => step === place) ? layout.reverse() : layout
}
