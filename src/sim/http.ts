import type { Mission } from './mission'

export type Method = 'GET' | 'POST' | 'PUT' | 'DELETE'
export interface Book { id: number; title: string }
export interface Store { books: Book[]; nextId: number }
export interface ApiRequest { method: Method; path: string; title: string }
export interface ApiResponse { status: number; reason: string; body: unknown }
export interface Exchange { request: ApiRequest; response: ApiResponse; previous?: Exchange }

export const createStore = (): Store => ({
  books: [{ id: 1, title: 'Dune' }, { id: 2, title: 'Emma' }, { id: 3, title: 'Dracula' }],
  nextId: 4,
})

export const sendsBody = (method: Method) => method === 'POST' || method === 'PUT'

const reply = (status: number, reason: string, body: unknown = null): ApiResponse => ({ status, reason, body })

export function handle(store: Store, request: ApiRequest): { store: Store; response: ApiResponse } {
  const same = (response: ApiResponse) => ({ store, response })
  const { method, path } = request
  const title = request.title.trim()
  const badTitle = same(reply(400, 'Bad Request', { error: 'title is required' }))

  if (path === '/books') {
    if (method === 'GET') return same(reply(200, 'OK', store.books))
    if (method !== 'POST') return same(reply(405, 'Method Not Allowed', { error: `${method} needs one book` }))
    if (!title) return badTitle
    const book = { id: store.nextId, title }
    return { store: { books: [...store.books, book], nextId: store.nextId + 1 }, response: reply(201, 'Created', book) }
  }

  const id = Number(path.replace('/books/', ''))
  if (method === 'POST') return same(reply(405, 'Method Not Allowed', { error: 'POST to /books instead' }))
  const book = store.books.find((b) => b.id === id)
  if (!book) return same(reply(404, 'Not Found', { error: `no book ${id}` }))
  if (method === 'GET') return same(reply(200, 'OK', book))
  if (method === 'DELETE') {
    return { store: { ...store, books: store.books.filter((b) => b.id !== id) }, response: reply(204, 'No Content') }
  }
  if (!title) return badTitle
  const updated = { id, title }
  return { store: { ...store, books: store.books.map((b) => (b.id === id ? updated : b)) }, response: reply(200, 'OK', updated) }
}

export const httpMissions: Mission<Exchange>[] = [
  {
    title: 'Read the list',
    task: 'Send GET /books and find the status code in the response.',
    learned: '200 means it worked. GET only reads, so the table did not change.',
    done: (e) => e.request.method === 'GET' && e.request.path === '/books' && e.response.status === 200,
  },
  {
    title: 'Create a book',
    task: 'Switch to POST on /books, type a title and send it.',
    learned: '201 means created. The server chose the new id and sent it back.',
    done: (e) => e.response.status === 201,
  },
  {
    title: 'Send a bad request',
    task: 'Make the API answer 400. Hint: what does a new book need?',
    learned: 'Codes in the 400s mean the client got something wrong. Codes in the 500s mean the server did.',
    done: (e) => e.response.status === 400,
  },
  {
    title: 'Delete it twice',
    task: 'Delete any book, then send exactly the same request again.',
    learned: 'The second reply differs, but the book is still gone. DELETE is idempotent: repeating it changes nothing more.',
    done: (e) =>
      e.request.method === 'DELETE' && e.response.status === 404 &&
      e.previous?.response.status === 204 && e.previous.request.path === e.request.path,
  },
]
