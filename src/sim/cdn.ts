import type { Mission } from './mission'

export interface City { id: string; name: string; lat: number; lon: number }
export const ORIGIN: City = { id: 'origin', name: 'Virginia', lat: 39, lon: -77.5 }
export const cities: City[] = [
  { id: 'los-angeles', name: 'Los Angeles', lat: 34.1, lon: -118.2 },
  { id: 'new-york', name: 'New York', lat: 40.7, lon: -74 },
  { id: 'sao-paulo', name: 'São Paulo', lat: -23.6, lon: -46.6 },
  { id: 'london', name: 'London', lat: 51.5, lon: -0.1 },
  { id: 'lagos', name: 'Lagos', lat: 6.5, lon: 3.4 },
  { id: 'cairo', name: 'Cairo', lat: 30, lon: 31.2 },
  { id: 'johannesburg', name: 'Johannesburg', lat: -26.2, lon: 28 },
  { id: 'mumbai', name: 'Mumbai', lat: 19.1, lon: 72.9 },
  { id: 'singapore', name: 'Singapore', lat: 1.35, lon: 103.8 },
  { id: 'tokyo', name: 'Tokyo', lat: 35.7, lon: 139.7 },
  { id: 'sydney', name: 'Sydney', lat: -33.9, lon: 151.2 },
]
export const placeOf = (id: string) => (id === ORIGIN.id ? ORIGIN : cities.find((c) => c.id === id)!)

export const MAX_EDGES = 3
export const GOAL_MS = 220
const PROCESSING = 10

export type Content = 'image' | 'account'
export interface CdnState {
  edges: string[]
  /** Image version that each edge has stored. */
  copies: Record<string, number>
  version: number
  content: Content
}
export interface CityResult {
  city: string
  via: string // edge id, or origin
  source: 'edge' | 'edge-miss' | 'origin'
  ms: number
  stale: boolean
}
export interface LoadResult { cities: CityResult[]; worst: number; stale: number; edges: number; content: Content; version: number }

export const createCdn = (): CdnState => ({ edges: [], copies: {}, version: 1, content: 'image' })

export function distanceKm(a: City, b: City) {
  const rad = Math.PI / 180
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(h))
}
/** Light covers about 200 km per ms in fibre, and cables run about 1.5 times the direct distance. */
export const roundTrip = (a: City, b: City) => 5 + (2 * 1.5 * distanceKm(a, b)) / 200

/** One visitor in every city opens the page. */
export function loadEverywhere(state: CdnState): { state: CdnState; result: LoadResult } {
  const copies = { ...state.copies }
  const results = cities.map((city): CityResult => {
    // Images go to the nearest server. Personal pages always end at the origin,
    // so there the whole route counts and a detour is never taken.
    const cost = (id: string) => state.content === 'image' || id === ORIGIN.id
      ? 2 * roundTrip(city, placeOf(id))
      : 2 * roundTrip(city, placeOf(id)) + roundTrip(placeOf(id), ORIGIN)
    const via = [ORIGIN.id, ...state.edges].reduce((best, id) => (cost(id) < cost(best) ? id : best))
    // One round trip to connect and one for the request.
    const near = 2 * roundTrip(city, placeOf(via)) + PROCESSING
    if (via === ORIGIN.id) return { city: city.id, via, source: 'origin', ms: near, stale: false }
    if (state.content === 'image' && copies[via] !== undefined) {
      return { city: city.id, via, source: 'edge', ms: near, stale: copies[via] !== state.version }
    }
    if (state.content === 'image') copies[via] = state.version
    // Edges keep a connection to the origin open, so this adds a single trip.
    return { city: city.id, via, source: 'edge-miss', ms: near + roundTrip(placeOf(via), ORIGIN), stale: false }
  })
  return {
    state: { ...state, copies },
    result: {
      cities: results,
      worst: Math.max(...results.map((r) => r.ms)),
      stale: results.filter((r) => r.stale).length,
      edges: state.edges.length, content: state.content, version: state.version,
    },
  }
}

export function toggleEdge(state: CdnState, id: string): CdnState {
  if (state.edges.includes(id)) {
    const { [id]: _removed, ...copies } = state.copies
    return { ...state, edges: state.edges.filter((e) => e !== id), copies }
  }
  return state.edges.length >= MAX_EDGES ? state : { ...state, edges: [...state.edges, id] }
}

export const cdnMissions: Mission<LoadResult>[] = [
  {
    title: 'Measure the distance',
    task: 'Load the image in every city with no edge servers. Which city waits longest?',
    learned: 'One location cannot be close to everyone. Every trip to Virginia and back costs faraway users up to a quarter of a second.',
    done: (r) => r.edges === 0 && r.worst > 400,
  },
  {
    title: 'Place three edges',
    task: `Choose up to 3 cities for edge servers so that every city loads the image in under ${GOAL_MS} ms. Load it twice: the first load only fills the edges.`,
    learned: 'The first visitor near an edge still waits for the origin. Everyone after that gets the stored copy.',
    done: (r) => r.content === 'image' && r.edges > 0 && r.worst < GOAL_MS,
  },
  {
    title: 'Publish a new image',
    task: 'Replace the image, then get the new version to every city on a single load.',
    learned: 'Edges keep serving their copy until it expires or is purged. A new file name for each version avoids the problem.',
    done: (r) => r.content === 'image' && r.edges > 0 && r.version > 1 && r.stale === 0,
  },
  {
    title: 'Try a personal page',
    task: 'Switch to the account page and load it twice, with your edges in place.',
    learned: 'Personal pages must not be stored for others, so every load goes to the origin. The edge only shortens the connection.',
    done: (r) => r.content === 'account' && r.edges > 0,
  },
]
