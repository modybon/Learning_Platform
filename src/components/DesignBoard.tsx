import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  BaseEdge, ConnectionMode, Handle, Position, ReactFlow, useInternalNode,
  type Edge, type EdgeProps, type Node, type NodeProps, type OnConnectEnd, type ReactFlowInstance,
} from '@xyflow/react'
import { kinds, parts, type Design, type Kind, type Place } from '../sim/design'

interface Live {
  design: Design
  selected: Place | null
  busy: Partial<Record<Kind, number>> | null
  running: boolean
  onSelect: (place: Place) => void
}
const LiveContext = createContext<Live | null>(null)
const useLive = () => useContext(LiveContext)!

const wide: Record<Place, [number, number]> = {
  users: [0, 135], cdn: [180, 0], balancer: [180, 135], server: [360, 135], socket: [360, 250], bus: [360, 365],
  storage: [540, 0], cache: [540, 115], db: [540, 230], queue: [540, 345], worker: [720, 200],
}
const narrow: Record<Place, [number, number]> = {
  users: [112, 0], balancer: [40, 95], cdn: [224, 95], server: [0, 190], socket: [112, 190], storage: [224, 190],
  cache: [0, 285], db: [112, 285], bus: [224, 285], queue: [40, 380], worker: [184, 380],
}

const nameOf = (place: Place) => (place === 'users' ? 'Users' : parts[place].name)

function PartNode({ data }: NodeProps<Node<{ place: Place }>>) {
  const { design, selected, busy, onSelect } = useLive()
  const { place } = data
  const placed = place === 'users' ? undefined : design.parts[place]
  const load = place === 'users' ? undefined : busy?.[place]
  const over = load !== undefined && load > 1.0101
  const amount = !placed ? '' : place === 'db'
    ? `${placed.count} ${placed.count === 1 ? 'shard' : 'shards'}${placed.followers ? `, +${placed.followers}` : ''}`
    : place !== 'users' && parts[place].many ? `× ${placed.count}` : ''
  return (
    <div className="h-full">
      <button
        type="button" onClick={() => onSelect(place)} aria-pressed={selected === place}
        className={`pointer-events-auto flex h-full w-full flex-col items-center justify-center rounded-xl border-2 px-1 text-center leading-tight ${
          place === 'users' ? 'border-[#10223a] bg-[#10223a] text-white dark:border-[#a9bacb]' : `bg-panel text-ink ${over ? 'border-bad' : 'border-line'}`
        } ${selected === place ? 'outline-3 outline-offset-2 outline-accent' : ''}`}
      >
        <strong className="font-display text-[15px]">{nameOf(place)}</strong>
        {amount && <span className="text-[13px] tabular-nums text-muted">{amount}</span>}
        {load !== undefined && load > 0 && (
          <span className={`text-[13px] tabular-nums ${over ? 'font-semibold text-bad' : 'text-good'}`}>
            {over ? 'Overloaded' : `${Math.max(1, Math.round(load * 100))}% busy`}
          </span>
        )}
      </button>
      <Handle type="source" position={Position.Bottom} />
    </div>
  )
}

/** A straight line between the centres; the nodes cover its ends. */
function LinkEdge({ source, target }: EdgeProps) {
  const { running, busy } = useLive()
  const a = useInternalNode(source)
  const b = useInternalNode(target)
  if (!a || !b) return null
  const centre = (n: typeof a) => [n.internals.positionAbsolute.x + (n.width ?? 0) / 2, n.internals.positionAbsolute.y + (n.height ?? 0) / 2]
  const path = `M${centre(a).join()} L${centre(b).join()}`
  const over = [source, target].some((k) => (busy?.[k as Kind] ?? 0) > 1.0101)
  return (
    <>
      <BaseEdge path={path} style={{ stroke: over ? 'var(--bad)' : 'var(--ink)', strokeOpacity: 0.6, strokeWidth: 2 }} />
      {running && [0, 1, 2].map((i) => (
        <circle key={i} className="packet" r={5} fill="var(--accent)" stroke="#10223a" strokeWidth={1}>
          <animateMotion dur="1.2s" begin={`${-0.4 * i}s`} repeatCount="indefinite" path={path} />
        </circle>
      ))}
    </>
  )
}

const nodeTypes = { part: PartNode }
const edgeTypes = { link: LinkEdge }
const FIT = { padding: '16px', maxZoom: 1.15 } as const
const order: Place[] = ['users', ...kinds]

export function DesignBoard({ onConnect, onMove, ...live }: Live & {
  onConnect: (a: Place, b: Place) => void
  onMove: (kind: Kind, x: number, y: number) => void
}) {
  const { design } = live
  const box = useRef<HTMLDivElement>(null)
  const flow = useRef<ReactFlowInstance | null>(null)
  const [small, setSmall] = useState(() => window.innerWidth < 640)
  const [dragged, setDragged] = useState<{ id: string; x: number; y: number } | null>(null)
  const present = kinds.filter((k) => design.parts[k]).join()

  const nodes = useMemo(() => order.filter((p) => p === 'users' || design.parts[p]).map((place): Node => {
    const own = place === 'users' ? undefined : design.parts[place]
    const [x, y] = small ? narrow[place] : wide[place]
    const position = dragged?.id === place ? { x: dragged.x, y: dragged.y } : small ? { x, y } : { x: own?.x ?? x, y: own?.y ?? y }
    return { id: place, type: 'part', data: { place }, width: small ? 104 : 132, height: 70, position, draggable: !small && place !== 'users' }
  }), [design.parts, small, dragged])
  const edges = useMemo(() => design.links.map(([a, b]): Edge => {
    const [source, target] = order.indexOf(a) < order.indexOf(b) ? [a, b] : [b, a]
    return { id: `${source}-${target}`, type: 'link', source, target }
  }), [design.links])

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setSmall(entry.contentRect.width < 520)
      void flow.current?.fitView(FIT)
    })
    observer.observe(box.current!)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    const frame = requestAnimationFrame(() => void flow.current?.fitView(FIT))
    return () => cancelAnimationFrame(frame)
  }, [present, small])

  // A line may be dropped anywhere on a part, not only on its small dot.
  const drop: OnConnectEnd = (event, state) => {
    const point = 'changedTouches' in event ? event.changedTouches[0] : event
    const target = document.elementFromPoint(point.clientX, point.clientY)?.closest<HTMLElement>('.react-flow__node')?.dataset.id
    const from = state.fromNode?.id
    if (from && target && from !== target) onConnect(from as Place, target as Place)
  }

  return (
    <LiveContext.Provider value={live}>
      <div ref={box} className="board h-[480px] w-full" role="group" aria-label="Design board">
        <ReactFlow
          nodes={nodes} edges={edges} nodeTypes={nodeTypes} edgeTypes={edgeTypes}
          onInit={(instance) => { flow.current = instance }}
          onNodesChange={(changes) => {
            for (const c of changes) if (c.type === 'position' && c.position) setDragged({ id: c.id, ...c.position })
          }}
          onNodeDragStop={(_, node) => {
            onMove(node.id as Kind, node.position.x, node.position.y)
            setDragged(null)
          }}
          onConnectEnd={drop} connectionMode={ConnectionMode.Loose} connectionRadius={0}
          fitView fitViewOptions={FIT} minZoom={0.3} nodeDragThreshold={4}
          nodesFocusable={false} edgesFocusable={false} elementsSelectable={false} deleteKeyCode={null}
          panOnDrag={false} zoomOnScroll={false} zoomOnPinch={false} zoomOnDoubleClick={false} preventScrolling={false}
        />
      </div>
    </LiveContext.Provider>
  )
}
