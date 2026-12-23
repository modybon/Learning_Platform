import type { Mission } from './mission'

export const TICK = 0.1
export const CAPACITY = 100 // requests a second the server can answer
export const USERS = 20
export const PER_USER = 3 // requests a second
export const GALLERY = 15 // requests sent at once by Ana's photo page
const WINDOW = 15

export type Scope = 'none' | 'shared' | 'client'
export interface LimitConfig { scope: Scope; bot: number; refill: number; bucket: number }
export const defaultLimitConfig: LimitConfig = { scope: 'none', bot: 0, refill: 5, bucket: 5 }

interface Sample { userOk: number; userAll: number; botOk: number; botAll: number; server: number }
export interface LimitState {
  time: number
  /** Tokens left for the bot and for Ana. */
  botTokens: number
  anaTokens: number
  samples: Sample[]
  gallery: { accepted: number; scope: Scope } | null
}
export const createLimitSim = (): LimitState => ({ time: 0, botTokens: 5, anaTokens: 5, samples: [], gallery: null })

/** Amounts are averages, so parts of a request are fine. */
export function stepLimit(s: LimitState, c: LimitConfig): LimitState {
  const users = USERS * PER_USER * TICK
  const bot = c.bot * TICK
  const room = CAPACITY * TICK
  let [userPass, botPass, botTokens] = [users, bot, Math.min(c.bucket, s.botTokens)]
  if (c.scope === 'shared') {
    // One bucket for everybody: whoever sends more gets more of it.
    const share = Math.min(1, room / (users + bot))
    userPass *= share
    botPass *= share
  } else if (c.scope === 'client') {
    userPass *= Math.min(1, c.refill / PER_USER)
    botTokens = Math.min(c.bucket, botTokens + c.refill * TICK)
    botPass = Math.min(bot, botTokens)
    botTokens -= botPass
  }
  const server = userPass + botPass
  const answered = Math.min(1, room / server)
  const sample = { userOk: userPass * answered, userAll: users, botOk: botPass * answered, botAll: bot, server }
  return {
    ...s, time: s.time + TICK, botTokens, anaTokens: Math.min(c.bucket, s.anaTokens + c.refill * TICK),
    samples: [...s.samples.slice(1 - WINDOW), sample],
  }
}

export function limitMetrics(s: LimitState) {
  const sum = (key: keyof Sample) => s.samples.reduce((n, x) => n + x[key], 0)
  const seconds = Math.max(1, s.samples.length) * TICK
  return {
    userFail: s.samples.length ? 1 - sum('userOk') / sum('userAll') : 0,
    botRate: sum('botOk') / seconds,
    userRate: sum('userOk') / seconds,
    server: sum('server') / seconds,
    settled: s.samples.length >= WINDOW,
  }
}

/** Ana opens a page with many photos, which are all requested in the same moment. */
export function openGallery(s: LimitState, c: LimitConfig): LimitState {
  const tokens = Math.min(c.bucket, s.anaTokens)
  const accepted = c.scope === 'client' ? Math.min(GALLERY, Math.floor(tokens + 1e-9)) : Math.round(GALLERY * (1 - limitMetrics(s).userFail))
  return { ...s, anaTokens: c.scope === 'client' ? tokens - accepted : s.anaTokens, gallery: { accepted, scope: c.scope } }
}

export const limitMissions: Mission<{ config: LimitConfig; state: LimitState }>[] = [
  {
    title: 'Let one client take over',
    task: 'Without a limit, let the bot send at least 200 requests a second. What happens to the normal users?',
    learned: 'The server treats all requests alike, so the bot takes most of the room and everyone else suffers.',
    done: ({ config, state }) => config.scope === 'none' && config.bot >= 200 && limitMetrics(state).settled && limitMetrics(state).userFail > 0.5,
  },
  {
    title: 'Protect only the server',
    task: 'Keep the bot going and try one limit for everybody together.',
    learned: 'The server no longer gets more than it can handle, but normal users are turned away just as often. The limit cannot tell them from the bot.',
    done: ({ config, state }) => config.scope === 'shared' && config.bot >= 200 && limitMetrics(state).settled && limitMetrics(state).userFail > 0.5,
  },
  {
    title: 'Protect the users',
    task: 'With the bot still at 200 or more, get failures for normal users below 1%.',
    learned: 'Each client now has a limit of its own, so the bot can only use up its own share.',
    done: ({ config, state }) => config.scope === 'client' && config.bot >= 200 && limitMetrics(state).settled && limitMetrics(state).userFail < 0.01,
  },
  {
    title: 'Allow a short burst',
    task: `Ana’s gallery loads ${GALLERY} photos at once. Get all of them through, while the bot stays at 10 requests a second or fewer.`,
    learned: 'The size of the bucket decides how much is allowed at once. The refill rate decides how much is allowed over time.',
    done: ({ config, state }) => {
      const m = limitMetrics(state)
      return config.scope === 'client' && config.bot >= 200 && state.gallery?.scope === 'client' && state.gallery.accepted === GALLERY && m.settled && m.botRate <= 10.5
    },
  },
]
