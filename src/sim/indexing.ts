import type { Mission } from './mission'

export const ROWS = 1_000_000
const IN_NORWAY = 20_000
const TODAY = 500
const PAGE = 20 // customers wanted by the Norway query

export type IndexId = 'email' | 'country' | 'country-date' | 'date'
export type QueryId = 'email' | 'norway' | 'today'

export const indexes: { id: IndexId; name: string; columns: string }[] = [
  { id: 'email', name: 'Email', columns: '(email)' },
  { id: 'country', name: 'Country', columns: '(country)' },
  { id: 'country-date', name: 'Country, then sign-up date', columns: '(country, signed_up)' },
  { id: 'date', name: 'Sign-up date', columns: '(signed_up)' },
]
export const queries: { id: QueryId; name: string; sql: string }[] = [
  { id: 'email', name: 'Find one customer by email', sql: "SELECT * FROM customers\nWHERE email = 'mia@example.com'" },
  { id: 'norway', name: 'Newest 20 customers in Norway', sql: "SELECT * FROM customers\nWHERE country = 'Norway'\nORDER BY signed_up DESC LIMIT 20" },
  { id: 'today', name: 'Everyone who signed up today', sql: "SELECT * FROM customers\nWHERE signed_up >= '2026-05-04'" },
]

export interface Plan { query: QueryId; index: IndexId | null; rows: number; returned: number; ms: number; why: string }

// Reading the table in order is fast per row. Jumping to rows through an index costs more for each one.
const scanMs = (rows: number) => rows * 0.0005
const indexMs = (rows: number) => 0.2 + rows * 0.005

function options(query: QueryId): Omit<Plan, 'query' | 'returned' | 'ms'>[] {
  const scan = { index: null, rows: ROWS, why: 'No index helps here, so every row is checked.' }
  switch (query) {
    case 'email': return [scan, { index: 'email', rows: 1, why: 'The index leads straight to the one matching row.' }]
    case 'norway': return [
      scan,
      { index: 'country', rows: IN_NORWAY, why: 'The index finds everyone in Norway. All of them are read and sorted to pick the newest 20.' },
      { index: 'country-date', rows: PAGE, why: 'Within Norway the index is already sorted by date, so the first 20 entries are the answer.' },
      // 2% of customers are Norwegian, so about 1,000 are passed before 20 match.
      { index: 'date', rows: PAGE * (ROWS / IN_NORWAY), why: 'The index lists the newest customers first. The database walks along it until 20 of them are from Norway.' },
    ]
    case 'today': return [scan, { index: 'date', rows: TODAY, why: 'Today’s customers are next to each other in the index.' }]
  }
}

/** The database compares its options and takes the fastest. */
export function plan(query: QueryId, available: IndexId[]): Plan {
  const returned = { email: 1, norway: PAGE, today: TODAY }[query]
  return options(query)
    .filter((o) => o.index === null || available.includes(o.index))
    .map((o) => ({ ...o, query, returned, ms: o.index === null ? scanMs(o.rows) : indexMs(o.rows) }))
    .reduce((best, o) => (o.ms < best.ms ? o : best))
}

/** A new row goes into the table and into every index. */
export const writesPerInsert = (available: IndexId[]) => 1 + available.length

export type IndexEvent = { type: 'query'; plan: Plan } | { type: 'insert'; available: IndexId[] }

export const indexingMissions: Mission<IndexEvent>[] = [
  {
    title: 'Read the whole table',
    task: 'Find one customer by email without any index. How many rows are read?',
    learned: 'Without an index the database cannot know where the row is, so it checks all of them.',
    done: (e) => e.type === 'query' && e.plan.query === 'email' && e.plan.index === null,
  },
  {
    title: 'Go straight to the row',
    task: 'Add the index that helps, then run the same query again.',
    learned: 'An index is a sorted copy of one or more columns. A few steps through it are enough to find a row among millions.',
    done: (e) => e.type === 'query' && e.plan.query === 'email' && e.plan.index === 'email',
  },
  {
    title: 'Filter and sort at once',
    task: 'Get the newest 20 customers in Norway while reading no more than 100 rows.',
    learned: 'Sorted by country and then by date, the 20 rows you want are next to each other.',
    done: (e) => e.type === 'query' && e.plan.query === 'norway' && e.plan.rows <= 100,
  },
  {
    title: 'Pay as little as possible',
    task: 'Make all three queries read 500 rows or fewer, using as few indexes as you can. Then add a customer.',
    learned: 'Three indexes mean four writes for each new customer. The index on country alone was not needed, because the one that starts with country covers it.',
    done: (e) => e.type === 'insert' && writesPerInsert(e.available) === 4 && queries.every((q) => plan(q.id, e.available).rows <= 500),
  },
]
