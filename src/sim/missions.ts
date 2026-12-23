import { metricsOf, type Config, type SimState } from './loadBalancer'

export interface Mission {
  title: string
  task: string
  learned: string
  done: (config: Config, state: SimState) => boolean
}

const TARGET = 500
const healthy = (state: SimState) => metricsOf(state).errorRate < 0.01

export const missions: Mission[] = [
  {
    title: 'Overload the server',
    task: 'One server handles 200 requests a second. Raise the traffic until more than 5% of requests fail.',
    learned: 'Past its limit, a server first gets slow as the queue grows, then starts dropping requests.',
    done: (_, state) => metricsOf(state).errorRate > 0.05,
  },
  {
    title: 'Bring it back',
    task: 'Set traffic to 500 or more. Turn on the load balancer and add servers until errors fall below 1%.',
    learned: 'Extra servers only help once something shares the traffic between them.',
    done: (c, state) => c.balancer && c.traffic >= TARGET && healthy(state),
  },
  {
    title: 'Survive a crash',
    task: 'Keep traffic at 500 or more and crash a server. Get errors back below 1% without restarting it.',
    learned: 'Health checks remove the dead server, but you also need spare capacity to absorb its share.',
    done: (c, state) =>
      c.balancer && c.traffic >= TARGET && state.servers.some((s) => !s.up) && healthy(state),
  },
  {
    title: 'Work around a slow server',
    task: 'Restart every server, keep traffic at 500 or more, then slow down server 2. Find the algorithm that keeps errors below 1%.',
    learned: 'Round robin ignores how busy a server is. Least connections sends less work to the slow one.',
    done: (c, state) =>
      c.balancer && c.slowServer && c.serverCount >= 2 && c.traffic >= TARGET &&
      c.algorithm === 'least-connections' && state.servers.every((s) => s.up) && healthy(state),
  },
]
