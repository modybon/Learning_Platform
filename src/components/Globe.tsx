import { Canvas, invalidate, useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type PointerEvent } from 'react'
import * as THREE from 'three'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import landData from 'world-atlas/land-110m.json'
import { cities, GOAL_MS, ORIGIN, placeOf, type City, type CityResult } from '../sim/cdn'

interface GlobeProps {
  edges: string[]
  results: CityResult[] | null
  /** Changes with every load, which restarts the race of the dots. */
  loadId: number
  focus: string | null
  onToggle: (id: string) => void
}

const rad = THREE.MathUtils.degToRad
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function toVector({ lat, lon }: Pick<City, 'lat' | 'lon'>, radius = 1) {
  const across = Math.cos(rad(lat)) * radius
  return new THREE.Vector3(across * Math.cos(rad(lon)), Math.sin(rad(lat)) * radius, -across * Math.sin(rad(lon)))
}

/** World map drawn once onto a canvas, in the layout that a sphere expects. */
function makeMap() {
  const [w, h] = [2048, 1024]
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const g = canvas.getContext('2d')!
  g.fillStyle = '#1b4f80'
  g.fillRect(0, 0, w, h)
  g.strokeStyle = 'rgba(255,255,255,0.13)'
  g.lineWidth = 2
  for (let lon = 0; lon <= 360; lon += 30) g.strokeRect((lon / 360) * w, -5, 0, h + 10)
  for (let lat = 30; lat < 180; lat += 30) g.strokeRect(-5, (lat / 180) * h, w + 10, 0)
  const topology = landData as unknown as Topology<{ land: GeometryCollection }>
  g.fillStyle = '#8ed0f0'
  g.beginPath()
  for (const { geometry } of feature(topology, topology.objects.land).features) {
    const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.type === 'MultiPolygon' ? geometry.coordinates : []
    for (const ring of polygons.flat()) {
      ring.forEach(([lon, lat], i) => g[i ? 'lineTo' : 'moveTo'](((lon + 180) / 360) * w, ((90 - lat) / 180) * h))
      g.closePath()
    }
  }
  g.fill('evenodd')
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

function makeLabel(text: string, back: string, ink: string) {
  const canvas = document.createElement('canvas')
  const g = canvas.getContext('2d')!
  const font = "600 40px 'Inter Variable', system-ui, sans-serif"
  g.font = font
  canvas.width = Math.ceil(g.measureText(text).width) + 36
  canvas.height = 60
  g.font = font
  g.fillStyle = back
  g.beginPath()
  g.roundRect(0, 0, canvas.width, canvas.height, 18)
  g.fill()
  g.fillStyle = ink
  g.textBaseline = 'middle'
  g.fillText(text, 18, 32)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return { texture, ratio: canvas.width / canvas.height }
}

// Virginia and New York are close together, so the origin's name goes to the side.
const LEFT_OF_MARKER = new THREE.Vector2(1.06, 0.9)
const ABOVE_MARKER = new THREE.Vector2(0.5, 0.2)

function Marker({ city, edge, origin, onToggle }: { city: City; edge: boolean; origin?: boolean; onToggle?: () => void }) {
  const text = origin ? `${city.name} (origin)` : city.name
  const label = useMemo(() => makeLabel(text, origin ? '#10223a' : edge ? '#ff7a1a' : '#ffffff', origin ? '#ffffff' : '#10223a'), [text, edge, origin])
  useEffect(() => () => label.texture.dispose(), [label])
  const turn = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), toVector(city)), [city])
  const height = 0.092
  const group = useRef<THREE.Group>(null)
  const sprite = useRef<THREE.Sprite>(null)
  // Hide the names of places that have turned away.
  useFrame(() => {
    if (group.current && sprite.current) sprite.current.visible = group.current.getWorldPosition(new THREE.Vector3()).z > 0.2
  })
  return (
    <group ref={group} position={toVector(city)} quaternion={turn}>
      {origin || edge ? (
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.1, 20]} />
          <meshLambertMaterial color={edge ? '#ff7a1a' : '#ffffff'} />
        </mesh>
      ) : (
        <mesh>
          <sphereGeometry args={[0.02, 16, 12]} />
          <meshLambertMaterial color="#ffffff" />
        </mesh>
      )}
      <sprite ref={sprite} position={[0, origin ? 0.1 : 0.16, 0]} center={origin ? LEFT_OF_MARKER : ABOVE_MARKER} scale={[height * label.ratio, height, 1]}>
        <spriteMaterial map={label.texture} transparent />
      </sprite>
      {onToggle && (
        // Larger than the marker, so that it is easy to hit.
        <mesh
          position={[0, 0.08, 0]}
          onClick={(e) => { if (e.delta < 6) { e.stopPropagation(); onToggle() } }}
          onPointerOver={() => { document.body.style.cursor = 'pointer' }} onPointerOut={() => { document.body.style.cursor = '' }}
        >
          <sphereGeometry args={[0.11, 10, 8]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
    </group>
  )
}

/** The path of one request. With `ms`, a dot travels there and back, and slower requests take longer. */
function Trip({ from: startId, to: endId, ms, loadId }: { from: string; to: string; ms?: number; loadId: number }) {
  const dot = useRef<THREE.Mesh>(null)
  const start = useRef(0)
  const { curve, tube } = useMemo(() => {
    const from = toVector(placeOf(startId))
    const to = toVector(placeOf(endId))
    const angle = from.angleTo(to)
    const axis = new THREE.Vector3().crossVectors(from, to).normalize()
    const points = Array.from({ length: 33 }, (_, i) =>
      from.clone().applyAxisAngle(axis, (angle * i) / 32).multiplyScalar(1.01 + Math.sin((Math.PI * i) / 32) * angle * 0.1))
    const curve = new THREE.CatmullRomCurve3(points)
    return { curve, tube: new THREE.TubeGeometry(curve, 48, 0.006, 6) }
  }, [startId, endId])
  useEffect(() => () => tube.dispose(), [tube])
  useEffect(() => {
    start.current = performance.now()
    invalidate()
  }, [loadId])

  useFrame(() => {
    if (!dot.current || !ms) return
    const progress = still() ? 1 : (performance.now() - start.current) / (ms * 6)
    dot.current.visible = progress < 1
    if (progress < 1) {
      dot.current.position.copy(curve.getPoint(1 - Math.abs(1 - 2 * progress)))
      invalidate()
    }
  })
  return (
    <>
      <mesh geometry={tube}><meshBasicMaterial color={!ms ? '#ffb27a' : ms < GOAL_MS ? '#ffffff' : '#ff4b36'} /></mesh>
      <mesh ref={dot} visible={false}><sphereGeometry args={[0.028, 14, 10]} /><meshBasicMaterial color="#ff7a1a" /></mesh>
    </>
  )
}

type View = { x: number; y: number }

function World({ view, edges, results, loadId, onToggle }: Omit<GlobeProps, 'focus'> & { view: { current: View } }) {
  const tilt = useRef<THREE.Group>(null)
  const spin = useRef<THREE.Group>(null)
  const map = useMemo(makeMap, [])
  useFrame((_, delta) => {
    const [t, s, goal] = [tilt.current, spin.current, view.current]
    if (!t || !s) return
    const ease = still() ? 1 : 1 - Math.exp(-Math.min(delta, 0.05) * 9)
    t.rotation.x += (goal.x - t.rotation.x) * ease
    s.rotation.y += (goal.y - s.rotation.y) * ease
    if (Math.abs(goal.x - t.rotation.x) + Math.abs(goal.y - s.rotation.y) > 0.0005) invalidate()
  })
  return (
    <group ref={tilt} rotation-x={view.current.x}>
      <group ref={spin} rotation-y={view.current.y}>
        {/* The solid globe also stops clicks from reaching cities on the far side. */}
        <mesh onClick={(e) => e.stopPropagation()}>
          <sphereGeometry args={[1, 96, 64]} />
          <meshLambertMaterial map={map} />
        </mesh>
        <Marker city={ORIGIN} edge={false} origin />
        {cities.map((c) => <Marker key={c.id} city={c} edge={edges.includes(c.id)} onToggle={() => onToggle(c.id)} />)}
        {results?.filter((r) => r.city !== r.via).map((r) => <Trip key={r.city} from={r.city} to={r.via} ms={r.ms} loadId={loadId} />)}
        {/* Edges that had to ask the origin */}
        {[...new Set(results?.filter((r) => r.source === 'edge-miss').map((r) => r.via))].map((id) => <Trip key={`origin-${id}`} from={id} to={ORIGIN.id} loadId={loadId} />)}
      </group>
    </group>
  )
}

export default function Globe({ focus, ...world }: GlobeProps) {
  // Angles that bring a place to the front: tilt by its latitude, turn by its longitude.
  const view = useRef<View>({ x: rad(18), y: rad(-90 + 35) })
  const drag = useRef<{ x: number; y: number; active: boolean } | null>(null)

  useEffect(() => {
    if (!focus) return
    const { lat, lon } = placeOf(focus)
    const turn = 2 * Math.PI
    const goal = rad(-90 - lon)
    view.current = { x: rad(lat * 0.8), y: goal + Math.round((view.current.y - goal) / turn) * turn }
    invalidate()
  }, [focus])
  useEffect(() => () => { document.body.style.cursor = '' }, [])

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    const [dx, dy] = [e.clientX - d.x, e.clientY - d.y]
    if (!d.active) {
      if (Math.hypot(dx, dy) < 6) return
      // Capture only for a real drag; otherwise clicks on cities would be lost.
      e.currentTarget.setPointerCapture(e.pointerId)
      d.active = true
    }
    view.current = { x: THREE.MathUtils.clamp(view.current.x + dy * 0.005, -1.1, 1.1), y: view.current.y + dx * 0.006 }
    d.x = e.clientX
    d.y = e.clientY
    invalidate()
  }
  const stop = () => { drag.current = null }

  return (
    <div
      className="size-full cursor-grab active:cursor-grabbing" style={{ touchAction: 'pan-y' }} aria-hidden="true"
      onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, active: false } }}
      onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} onPointerLeave={() => { if (!drag.current?.active) stop() }}
    >
      <Canvas flat frameloop="demand" dpr={[1, 2]} camera={{ position: [0, 0, 3.7], fov: 40 }} style={{ touchAction: 'pan-y' }}>
        <ambientLight intensity={2.3} />
        <directionalLight position={[-3, 3, 4]} intensity={1.1} />
        <World view={view} {...world} />
      </Canvas>
    </div>
  )
}
