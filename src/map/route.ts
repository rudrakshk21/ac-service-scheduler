import type { MapLayer, MapStop } from './layers'
import type { LatLon } from './project'

/** One spot on the map, as text: stops there share a marker. Six decimals are about ten centimetres. */
export const placeKey = (p: LatLon): string => `${p.lat.toFixed(6)} ${p.lon.toFixed(6)}`

/** A place of one route, with every stop made there (in visit order). */
export interface PlaceGroup extends LatLon {
  key: string
  place: string
  stops: MapStop[]
}

/** One group for each place the stops are at, in the order the places are first visited. */
export function placeGroups(stops: MapStop[]): PlaceGroup[] {
  const groups = new Map<string, PlaceGroup>()
  for (const s of stops) {
    const key = placeKey(s)
    const g = groups.get(key)
    if (g === undefined) groups.set(key, { key, place: s.place, lat: s.lat, lon: s.lon, stops: [s] })
    else g.stops.push(s)
  }
  return [...groups.values()]
}

/** The longest text a marker holds. */
const MAX_MARKER_TEXT = 7

/** The stop numbers a marker shows: "1", "1,4", "1–3". A long list becomes the first and how many more ("1+4"). */
export function visitText(visits: number[]): string {
  const sorted = [...visits].sort((a, b) => a - b)
  const parts: string[] = []
  for (let i = 0; i < sorted.length; ) {
    let j = i
    while (j + 1 < sorted.length && sorted[j + 1] === sorted[j] + 1) j++
    if (j - i >= 2) parts.push(`${sorted[i]}–${sorted[j]}`)
    else for (let k = i; k <= j; k++) parts.push(String(sorted[k]))
    i = j + 1
  }
  const text = parts.join(',')
  return Array.from(text).length <= MAX_MARKER_TEXT ? text : `${sorted[0]}+${sorted.length - 1}`
}

/** A part of the order of travel: stops in a row at one place. */
export interface Run {
  key: string
  place: string
  visits: number[]
}

/** The order of travel, joining stops in a row at one place; a place comes again when the route comes back to it. */
export function travelOrder(stops: MapStop[]): Run[] {
  const runs: Run[] = []
  for (const s of stops) {
    const key = placeKey(s)
    const last = runs.at(-1)
    if (last !== undefined && last.key === key) last.visits.push(s.visit)
    else runs.push({ key, place: s.place, visits: [s.visit] })
  }
  return runs
}

/** An end of a leg: a place of the route (its key is the place's), the base (`base`), or a start or end of its own. */
export interface Node extends LatLon {
  key: string
}

export interface Leg {
  from: Node
  to: Node
  /** The way from the start of the day, or back at its end. */
  dashed: boolean
  /** How many legs from the same place to the same place came before this one, so the arrows can be drawn apart. */
  repeat: number
}

/**
 * The legs of a route, from place to place in the order travelled. Stops in a row at one place make no leg (they share a
 * marker). A route with a known start and end (a day of the plan) has legs from the start and back to the end; a route file
 * does not say where the day starts, so it has none.
 */
export function routeLegs(layer: MapLayer, base: LatLon | null): Leg[] {
  const stops: Node[] = layer.stops.map((s) => ({ key: placeKey(s), lat: s.lat, lon: s.lon }))
  const hasEnds = layer.path.length === layer.stops.length + 2
  const end = (p: LatLon, name: 'start' | 'end'): Node => {
    const key = placeKey(p)
    const visited = stops.find((n) => n.key === key)
    if (visited !== undefined) return visited
    return { key: base !== null && key === placeKey(base) ? 'base' : name, lat: p.lat, lon: p.lon }
  }
  const nodes = hasEnds ? [end(layer.path[0], 'start'), ...stops, end(layer.path[layer.path.length - 1], 'end')] : stops
  const legs: Leg[] = []
  for (let i = 0; i + 1 < nodes.length; i++) {
    const from = nodes[i]
    const to = nodes[i + 1]
    if (from.key === to.key) continue
    const repeat = legs.filter((l) => l.from.key === from.key && l.to.key === to.key).length
    legs.push({ from, to, dashed: hasEnds && (i === 0 || i === nodes.length - 2), repeat })
  }
  return legs
}

export interface Curve {
  /** The SVG path of the leg. */
  d: string
  /** The middle of the curve, where the arrow head goes. */
  mid: { x: number; y: number }
  /** The way travelled at the middle, in degrees (0 east, 90 south). */
  angle: number
}

const num = (v: number): string => (Math.abs(v) < 0.05 ? 0 : v).toFixed(1)

/**
 * A leg from `a` to `b` as a curve bent by `bend` to the left of the way travelled, so that going and coming back between two
 * places are drawn apart. It stops `trim` short of each end, where the markers are, unless the ends are too close for that.
 */
export function legCurve(a: { x: number; y: number }, b: { x: number; y: number }, bend: number, trim: number): Curve {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const length = Math.hypot(dx, dy)
  const nx = length > 0 ? dy / length : 0
  const ny = length > 0 ? -dx / length : 0
  const c = { x: (a.x + b.x) / 2 + nx * (length > 0 ? bend : 0), y: (a.y + b.y) / 2 + ny * (length > 0 ? bend : 0) }
  const toward = (p: { x: number; y: number }): { x: number; y: number } => {
    const d = Math.hypot(c.x - p.x, c.y - p.y)
    return d > 0 ? { x: p.x + ((c.x - p.x) / d) * trim, y: p.y + ((c.y - p.y) / d) * trim } : p
  }
  const short = length <= 2 * trim
  const s = short ? a : toward(a)
  const e = short ? b : toward(b)
  return {
    d: `M ${num(s.x)} ${num(s.y)} Q ${num(c.x)} ${num(c.y)} ${num(e.x)} ${num(e.y)}`,
    mid: { x: (s.x + 2 * c.x + e.x) / 4, y: (s.y + 2 * c.y + e.y) / 4 },
    angle: length > 0 ? (Math.atan2(dy, dx) * 180) / Math.PI : 0,
  }
}

/** A place of the day with every stop anyone makes there: the overview shows each place once. */
export interface DayPlace extends LatLon {
  key: string
  place: string
  entries: { layer: string; name: string; stop: MapStop }[]
}

export function allPlaces(layers: MapLayer[]): DayPlace[] {
  const places = new Map<string, DayPlace>()
  for (const l of layers) {
    for (const stop of l.stops) {
      const key = placeKey(stop)
      let p = places.get(key)
      if (p === undefined) {
        p = { key, place: stop.place, lat: stop.lat, lon: stop.lon, entries: [] }
        places.set(key, p)
      }
      p.entries.push({ layer: l.key, name: l.name, stop })
    }
  }
  return [...places.values()]
}
