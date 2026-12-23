import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  BaseEdge, getBezierPath, Handle, Position, ReactFlow,
  type Edge, type EdgeProps, type Node, type NodeProps, type ReactFlowInstance,
} from '@xyflow/react'
import { capacityOf, type Config, type SimState } from '../sim/loadBalancer'

interface Live { config: Config; state: SimState; running: boolean; onToggle?: (id: number) => void }

// Live numbers go through context so the nodes and edges themselves stay
// stable and React Flow does not re-measure the graph on every tick.
const LiveContext = createContext<Live | null>(null)
const useLive = () => useContext(LiveContext)!

function UsersNode() {
  const { config } = useLive()
  return (
    <div className="flex h-full flex-col items-center justify-center rounded-xl border-2 border-[#10223a] bg-[#10223a] text-center text-white dark:border-[#a9bacb]">
      <strong className="font-display text-base">Users</strong>
      <span className="text-sm tabular-nums">{config.traffic}/s</span>
      <Handle type="source" position={Position.Right} />
    </div>
  )
}

function BalancerNode() {
  const { config } = useLive()
  return (
    <div className="flex h-full flex-col items-center justify-center rounded-xl bg-accent text-center leading-tight text-[#10223a]">
      <Handle type="target" position={Position.Left} />
      <strong className="font-display text-base">Load balancer</strong>
      <span className="mt-1 text-[13px]">{config.algorithm === 'round-robin' ? 'Round robin' : 'Least conn.'}</span>
      <Handle type="source" position={Position.Right} />
    </div>
  )
}

function ServerNode({ data }: NodeProps<Node<{ id: number }>>) {
  const { config, state, onToggle } = useLive()
  const server = state.servers[data.id - 1]
  const up = server?.up ?? true
  const capacity = capacityOf(data.id, config)
  const load = Math.min(1, (server?.handled ?? 0) / capacity)
  const queue = Math.round(server?.queue ?? 0)
  const hot = up && queue > capacity * 0.5
  const status = !up
    ? config.balancer && !server.inRotation ? 'Removed' : 'Down'
    : config.balancer && server && !server.inRotation ? 'Rejoining'
    : hot ? 'Overloaded' : capacityOf(data.id, config) < capacityOf(1, config) ? 'Slow' : 'Healthy'
  return (
    <div className={`flex h-full flex-col justify-between rounded-xl border-2 bg-panel px-3 py-2 text-ink ${!up || hot ? 'border-bad' : 'border-line'}`}>
      <Handle type="target" position={Position.Left} />
      <div className="flex items-baseline justify-between gap-1">
        <strong className="font-display text-base">Server {data.id}</strong>
        <span className="text-[13px] tabular-nums text-muted">{Math.round(server?.handled ?? 0)}/s</span>
      </div>
      <div className="h-2 overflow-hidden rounded bg-line">
        <div className={`h-full ${hot ? 'bg-bad' : 'bg-good'}`} style={{ width: `${load * 100}%` }} />
      </div>
      <div className="flex items-center justify-between gap-1 text-[13px]">
        <span className={!up || hot ? 'font-semibold text-bad' : 'text-muted'}>{status}</span>
        {onToggle ? (
          <button
            type="button"
            onClick={() => onToggle(data.id)}
            aria-label={`${up ? 'Crash' : 'Restart'} server ${data.id}`}
            className="nodrag nopan pointer-events-auto min-h-8 rounded-md border border-ink px-2 font-semibold hover:bg-soft"
          >
            {up ? 'Crash' : 'Restart'}
          </button>
        ) : <span className="tabular-nums text-muted">Queue {queue}</span>}
      </div>
    </div>
  )
}

function TrafficEdge(props: EdgeProps<Edge<{ server?: number }>>) {
  const { config, state, running } = useLive()
  const [path] = getBezierPath(props)
  const id = props.data?.server
  const server = id ? state.servers[id - 1] : undefined
  const rate = id ? server?.received ?? 0 : config.traffic
  const broken = server ? !server.up : false
  const dots = running ? Math.min(6, Math.ceil(rate / 50 - 0.1)) : 0
  const color = broken ? 'var(--bad)' : 'var(--ink)'
  return (
    <>
      <BaseEdge path={path} style={{ stroke: color, strokeOpacity: rate > 1 ? 0.55 : 0.2, strokeWidth: 1.5 + Math.min(rate, 600) / 150 }} />
      {Array.from({ length: Math.max(0, dots) }, (_, i) => (
        <circle key={`${dots}-${i}`} className="packet" r={5} fill={broken ? 'var(--bad)' : 'var(--accent)'} stroke="#10223a" strokeWidth={1}>
          <animateMotion dur="1.5s" begin={`${(-1.5 * i) / dots}s`} repeatCount="indefinite" path={path} />
        </circle>
      ))}
    </>
  )
}

const nodeTypes = { users: UsersNode, balancer: BalancerNode, server: ServerNode }
const edgeTypes = { traffic: TrafficEdge }
const ROW = 104
const FIT = { padding: 10, maxZoom: 1.25 }

export function FlowDiagram(props: Live & { className?: string }) {
  const { config, className } = props
  const { serverCount, balancer } = config
  const box = useRef<HTMLDivElement>(null)
  const flow = useRef<ReactFlowInstance | null>(null)
  const [narrow, setNarrow] = useState(() => window.innerWidth < 640)

  const { nodes, edges } = useMemo(() => {
    const gap = narrow ? 30 : 90
    const middle = ((serverCount - 1) * ROW) / 2
    const lbX = 80 + gap
    const nodes: Node[] = [
      { id: 'users', type: 'users', position: { x: 0, y: (balancer ? middle : 0) + 8 }, width: 80, height: 72, data: {} },
    ]
    const edges: Edge[] = []
    if (balancer) {
      nodes.push({ id: 'lb', type: 'balancer', position: { x: lbX, y: middle }, width: 104, height: 88, data: {} })
      edges.push({ id: 'in', type: 'traffic', source: 'users', target: 'lb', data: {} })
    }
    for (let id = 1; id <= serverCount; id++) {
      nodes.push({ id: `s${id}`, type: 'server', position: { x: lbX + 104 + gap, y: (id - 1) * ROW }, width: 168, height: 90, data: { id } })
      if (balancer || id === 1) edges.push({ id: `e${id}`, type: 'traffic', source: balancer ? 'lb' : 'users', target: `s${id}`, data: { server: id } })
    }
    return { nodes, edges }
  }, [serverCount, balancer, narrow])

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setNarrow(entry.contentRect.width < 520)
      void flow.current?.fitView(FIT)
    })
    observer.observe(box.current!)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const frame = requestAnimationFrame(() => void flow.current?.fitView(FIT))
    return () => cancelAnimationFrame(frame)
  }, [nodes])

  return (
    <LiveContext.Provider value={props}>
      <div ref={box} className={className} role="group" aria-label="Live diagram of requests flowing from users to servers">
        <ReactFlow
          nodes={nodes} edges={edges} nodeTypes={nodeTypes} edgeTypes={edgeTypes}
          onInit={(instance) => { flow.current = instance }}
          fitView fitViewOptions={FIT} minZoom={0.3}
          nodesDraggable={false} nodesConnectable={false} nodesFocusable={false} edgesFocusable={false} elementsSelectable={false}
          panOnDrag={false} zoomOnScroll={false} zoomOnPinch={false} zoomOnDoubleClick={false} preventScrolling={false}
        />
      </div>
    </LiveContext.Provider>
  )
}
