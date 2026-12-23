import type { Mission } from './mission'

export type Resource = '/home' | '/photo' | '/missing'

export interface Outcome {
  client: string
  resource: Resource
  status: number | null // null means no reply arrived
  text: string
  /** Most clients that were waiting for this server at the same time. */
  together: number
}

export function respond(resource: Resource, serverUp: boolean): Pick<Outcome, 'status' | 'text'> {
  if (!serverUp) return { status: null, text: 'No reply. The client gives up.' }
  if (resource === '/home') return { status: 200, text: 'OK, here is the home page' }
  if (resource === '/photo') return { status: 200, text: 'OK, here is the photo' }
  return { status: 404, text: 'Not found, no such page' }
}

export const clientServerMissions: Mission<Outcome>[] = [
  {
    title: 'Get a page',
    task: 'Send a request for /home from any client and wait for the reply.',
    learned: 'The client always starts. The server waits, does the work and answers.',
    done: (o) => o.status === 200 && o.resource === '/home',
  },
  {
    title: 'Ask for something missing',
    task: 'Request /missing and look at what comes back.',
    learned: 'A 404 is still a reply. The server is working; it just does not have that page.',
    done: (o) => o.status === 404,
  },
  {
    title: 'Lose the server',
    task: 'Stop the server, then send any request.',
    learned: 'With no server there is no reply at all, not even an error page. The client has to decide when to give up.',
    done: (o) => o.status === null,
  },
  {
    title: 'Serve three clients together',
    task: 'Start the server. Then send from all three clients quickly, so that all of them are waiting at once.',
    learned: 'One server handles many clients at the same time, until it runs out of capacity.',
    done: (o) => o.status !== null && o.together >= 3,
  },
]
