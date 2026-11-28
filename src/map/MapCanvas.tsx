import { useCallback, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { formatNumber, t, tn } from '../i18n'
import { declutter } from './declutter'
import type { MapData } from './layers'
import { fitProjection, fullView, MAX_ZOOM, panView, scaleBar, zoomOf, zoomView, type View } from './project'
import { allPlaces, legCurve, placeGroups, routeLegs, travelOrder, visitText, type Node } from './route'
import './map.css'

const W = 720
const H = 480
const PAD = 52
const CANVAS = { w: W, h: H }
/** The choice that shows every place of the day at once, without routes. */
const ALL = '*all'
/** Markers nearer than this many screen pixels overlap (a marker is about 38 px high with its ring). */
const MARKER_SPACING = 46
/** A route has few markers, so they are kept further apart: the arrow between two neighbours has room to be seen. */
const ROUTE_SPACING = 64
/** Half the widest and half the tallest marker in screen pixels: a moved marker is kept this far inside the frame. */
const HALF_WIDE = 34
const HALF_HIGH = 19
/** A marker moved less than this many screen pixels is not marked as moved. */
const MOVED = 6
/** A press that moves less than this many screen pixels is a tap, not a drag. */
const DRAG_FROM = 4
/** At most this many stops are named when a place of the overview is chosen. */
const NAMED = 12

interface Props {
  data: MapData
  title: string
  /** The route to show (a layer's key, or the overview), when the screen around the map holds the choice. */
  chosen?: string | null
  onChoose?: (key: string) => void
}

/** Where a marker is drawn, and where its place really is, in frame units. */
interface Placed {
  x: number
  y: number
  trueX: number
  trueY: number
  moved: boolean
}

/** The length of the scale bar written in the language in use: kilometres, or metres when it is under one. */
const scaleLabel = (km: number): string => (km >= 1 ? t('unit.km', { n: formatNumber(km) }) : t('unit.m', { n: formatNumber(Math.round(km * 1000)) }))

/**
 * The width in pixels an element is drawn at, and the callback ref to put on it. It is measured as soon as the element
 * appears (which does not wait for the page to paint) and then kept up to date when the element changes size.
 */
function useWidth(): [number, (el: Element | null) => (() => void) | undefined] {
  const [width, setWidth] = useState(0)
  const attach = useCallback((el: Element | null) => {
    if (el === null) return undefined
    setWidth(el.clientWidth)
    const watch = new ResizeObserver((entries) => setWidth(entries[0].contentRect.width))
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  return [width, attach]
}

/**
 * A map drawn from the coordinates alone (FR-18.3), with no network. It shows **one route at a time**: one marker for each
 * place with the numbers of the stops made there, and an arrow from each place to the next in the order travelled, so the way
 * can be followed. Where a day has several routes, a list chooses between them; "all technicians" shows every place once with
 * its number of stops, and no lines. Sizes are in screen pixels, so a marker is as easy to tap on a phone as on a large screen.
 */
export default function MapCanvas({ data, title, chosen, onChoose }: Props) {
  // The choice can be held by the screen around the map (so that other things can set it), or by the map itself.
  const [own, setOwn] = useState<string | null>(null)
  const choice = chosen !== undefined ? chosen : own
  const setChoice = onChoose ?? setOwn
  const many = data.layers.length > 1
  // The first route is shown until one is chosen; a choice that is no longer there (another day) falls back to it.
  const focus = choice === ALL && many ? ALL : (data.layers.find((l) => l.key === choice) ?? data.layers[0])?.key
  const layer = data.layers.find((l) => l.key === focus)
  /** What is on the map; the zoom and the chosen marker belong to it and start afresh when it changes. */
  const shown = `${title}|${focus}`

  const [viewed, setViewed] = useState<{ shown: string; view: View }>(() => ({ shown: '', view: fullView(W, H) }))
  const view = viewed.shown === shown ? viewed.view : fullView(W, H)
  const setView = (change: (v: View) => View): void => setViewed((old) => ({ shown, view: change(old.shown === shown ? old.view : fullView(W, H)) }))
  const [picked, setPicked] = useState<{ shown: string; key: string } | null>(null)
  const pickedKey = picked?.shown === shown ? picked.key : null
  const drag = useRef<{ x: number; y: number; moving: boolean } | null>(null)
  const [width, measure] = useWidth()
  const keysId = useId()

  const groups = useMemo(() => (layer === undefined ? [] : placeGroups(layer.stops)), [layer])
  const legs = useMemo(() => (layer === undefined ? [] : routeLegs(layer, data.base)), [layer, data.base])
  const places = useMemo(() => (layer === undefined ? allPlaces(data.layers) : []), [layer, data.layers])
  /** The base is drawn in the overview, and with a route that starts or ends there. */
  const showBase = data.base !== null && (layer === undefined || legs.some((l) => l.from.key === 'base' || l.to.key === 'base'))
  // The map is fitted to what is shown, so one technician's route fills the frame.
  const projection = useMemo(() => {
    const points = layer === undefined ? [...places, ...(data.base === null ? [] : [data.base])] : [...layer.path, ...layer.stops]
    return fitProjection(points, W, H, PAD)
  }, [layer, places, data.base])

  const zoom = zoomOf(view, CANVAS)
  /** Screen pixels for one frame unit. */
  const scale = (width > 0 ? width : W) / view.w
  /** Frame units for a length in screen pixels. */
  const px = (n: number): number => n / scale
  const at = (p: { lat: number; lon: number }) => projection.project(p)

  // Places close together would have markers on top of each other; those are moved apart in screen pixels, so zooming in,
  // which spreads the places, moves them back.
  const placed = useMemo(() => {
    const items = [...(showBase && data.base !== null ? [{ key: 'base', ...data.base }] : []), ...groups, ...places]
    const home = items.map((i) => {
      const p = projection.project(i)
      return { x: p.x * scale, y: p.y * scale }
    })
    const spacing = layer === undefined ? MARKER_SPACING : ROUTE_SPACING
    const apart = declutter(home, spacing, 3 * spacing, { x0: HALF_WIDE, y0: HALF_HIGH, x1: W * scale - HALF_WIDE, y1: H * scale - HALF_HIGH })
    return new Map<string, Placed>(items.map((item, i) => [item.key, {
      x: apart[i].x / scale, y: apart[i].y / scale, trueX: home[i].x / scale, trueY: home[i].y / scale,
      moved: Math.hypot(apart[i].x - home[i].x, apart[i].y - home[i].y) > MOVED,
    }]))
  }, [showBase, data.base, layer, groups, places, projection, scale])
  const where = (n: Node): { x: number; y: number } => placed.get(n.key) ?? at(n)
  const base = showBase ? placed.get('base') : undefined

  const zoomBy = (factor: number): void => setView((v) => zoomView(v, CANVAS, factor))
  const onPointerDown = (e: PointerEvent<SVGSVGElement>): void => {
    if (zoom <= 1) return
    drag.current = { x: e.clientX, y: e.clientY, moving: false }
  }
  const onPointerMove = (e: PointerEvent<SVGSVGElement>): void => {
    const from = drag.current
    if (from === null) return
    if (!from.moving) {
      // A press that hardly moves is a tap on a marker. The pointer is taken only once it is a drag: taking it at the
      // press would send the click to the map instead of the marker.
      if (Math.hypot(e.clientX - from.x, e.clientY - from.y) < DRAG_FROM) return
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    const k = view.w / e.currentTarget.getBoundingClientRect().width
    const dx = -(e.clientX - from.x) * k
    const dy = -(e.clientY - from.y) * k
    drag.current = { x: e.clientX, y: e.clientY, moving: true }
    setView((v) => panView(v, CANVAS, dx, dy))
  }
  const onKey = (e: KeyboardEvent<SVGSVGElement>): void => {
    const step = view.w / 10
    if (e.target !== e.currentTarget) return
    if (e.key === '+' || e.key === '=') zoomBy(1.5)
    else if (e.key === '-') zoomBy(1 / 1.5)
    else if (e.key === '0') setView(() => fullView(W, H))
    else if (e.key === 'ArrowLeft') setView((v) => panView(v, CANVAS, -step, 0))
    else if (e.key === 'ArrowRight') setView((v) => panView(v, CANVAS, step, 0))
    else if (e.key === 'ArrowUp') setView((v) => panView(v, CANVAS, 0, -step))
    else if (e.key === 'ArrowDown') setView((v) => panView(v, CANVAS, 0, step))
    else return
    e.preventDefault()
  }

  if (data.layers.length === 0 || focus === undefined) return <p className="muted">{t('map.none')}</p>

  const bar = scaleBar(projection.kmPerPx, view.w / 5)
  const colour = layer === undefined ? 'map-all' : `map-c${layer.colour}`

  /** The next or the previous route, going round. */
  const turn = (by: 1 | -1): void => {
    const i = data.layers.findIndex((l) => l.key === focus)
    const n = data.layers.length
    setChoice(data.layers[i < 0 ? (by === 1 ? 0 : n - 1) : (i + by + n) % n].key)
  }

  const marker = (key: string, text: string, label: string) => {
    const p = placed.get(key)
    if (p === undefined) return null
    const on = pickedKey === key
    const wide = Math.max(30, 16 + 7.4 * Array.from(text).length)
    const choose = (): void => setPicked(on ? null : { shown, key })
    return (
      <g
        key={key}
        className={`map-stop ${colour}`}
        transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`}
        role="button"
        tabIndex={0}
        aria-pressed={on}
        aria-label={label}
        onClick={choose}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose() } }}
      >
        <rect className="hit" x={-px(wide / 2 + 5)} y={-px(24)} width={px(wide + 10)} height={px(48)} />
        <rect className="ring" x={-px(wide / 2 + 4)} y={-px(19)} width={px(wide + 8)} height={px(38)} rx={px(19)} strokeWidth={px(3)} />
        <rect className="dot" x={-px(wide / 2)} y={-px(15)} width={px(wide)} height={px(30)} rx={px(15)} strokeWidth={px(2)} />
        <text fontSize={px(12)}>{text}</text>
      </g>
    )
  }

  const arrows = legs.map((leg, i) => {
    const a = where(leg.from)
    const b = where(leg.to)
    const length = Math.hypot(b.x - a.x, b.y - a.y)
    // Bent at least enough for the arrow head to be seen beside the markers; a repeated trip is bent further.
    const bend = Math.max(px(18), Math.min(px(44), length * 0.2)) * (1 + 0.9 * leg.repeat)
    return { i, dashed: leg.dashed, curve: legCurve(a, b, bend, px(18)) }
  })

  const detail = (() => {
    const group = groups.find((g) => g.key === pickedKey)
    if (group !== undefined) {
      return t('map.detail.place', { place: group.place, stops: group.stops.map((s) => t('map.visit', { visit: s.visit, case: s.caseId, time: s.arrival })).join('; ') })
    }
    const place = places.find((p) => p.key === pickedKey)
    if (place !== undefined) {
      const named = place.entries.slice(0, NAMED).map((e) => t('map.who', { name: e.name, visit: e.stop.visit, time: e.stop.arrival })).join('; ')
      const more = place.entries.length > NAMED ? `; ${t('map.who.more', { count: formatNumber(place.entries.length - NAMED) })}` : ''
      return t('map.detail.all', { place: place.place, who: `${named}${more}` })
    }
    return layer === undefined ? t('map.hint.all') : t('map.hint')
  })()

  /** The order of travel in words, with where the day starts and ends when that is known. */
  const order = layer === undefined ? '' : (() => {
    const hasEnds = layer.path.length === layer.stops.length + 2
    const end = (key: string | undefined): string[] => (key === 'base' ? [t('map.base')] : key === 'start' || key === 'end' ? [t(key === 'start' ? 'map.start' : 'map.end')] : [])
    const stops = travelOrder(layer.stops).map((r) => `${visitText(r.visits)} ${r.place}`)
    return [...(hasEnds ? end(legs[0]?.from.key) : []), ...stops, ...(hasEnds ? end(legs.at(-1)?.to.key) : [])].join(' → ')
  })()

  return (
    <div className="map-block">
      {many && (
        <div className="map-choose no-print">
          <label className="field">
            <span className="label">{t('map.show')}</span>
            <select value={focus} onChange={(e) => setChoice(e.target.value)}>
              {data.layers.map((l) => <option key={l.key} value={l.key}>{t('map.show.option', { name: l.name, stops: tn('plan.visits', l.stops.length) })}</option>)}
              <option value={ALL}>{t('map.all')}</option>
            </select>
          </label>
          <div className="row">
            <button type="button" className="btn" aria-label={t('map.previous.aria')} onClick={() => turn(-1)}>{t('map.previous')}</button>
            <button type="button" className="btn" aria-label={t('map.next.aria')} onClick={() => turn(1)}>{t('map.next')}</button>
          </div>
        </div>
      )}

      <div className="map-wrap">
        <svg
          ref={measure}
          className={zoom > 1 ? 'map-svg zoomed' : 'map-svg'}
          viewBox={`${view.x.toFixed(1)} ${view.y.toFixed(1)} ${view.w.toFixed(1)} ${view.h.toFixed(1)}`}
          role="group"
          tabIndex={0}
          aria-describedby={keysId}
          onKeyDown={onKey}
          onPointerLeave={() => { if (drag.current?.moving === false) drag.current = null }}
          aria-label={t('map.aria', { title: layer === undefined ? title : `${layer.name}, ${title}` })}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={() => { drag.current = null }}
          onPointerCancel={() => { drag.current = null }}
        >
          {layer !== undefined && (
            <g className={colour} aria-hidden="true">
              {arrows.map(({ i, dashed, curve }) => (
                <path key={i} className={dashed ? 'map-leg' : 'map-line'} d={curve.d} strokeWidth={px(dashed ? 2.5 : 3.5)} strokeDasharray={dashed ? `${px(7)} ${px(6)}` : undefined} />
              ))}
              {arrows.map(({ i, curve }) => (
                <path key={i} className="map-arrow" d="M -9 -9 L 11 0 L -9 9 L -5 0 Z" transform={`translate(${curve.mid.x.toFixed(1)} ${curve.mid.y.toFixed(1)}) rotate(${curve.angle.toFixed(1)}) scale(${px(1).toFixed(4)})`} />
              ))}
            </g>
          )}

          {/* Where a moved marker really is: a small dot, joined to its marker by a thin line. */}
          <g className={`map-leader ${colour}`} aria-hidden="true">
            {[...placed.entries()].filter(([, p]) => p.moved).map(([key, p]) => (
              <g key={key}>
                <line x1={p.trueX.toFixed(1)} y1={p.trueY.toFixed(1)} x2={p.x.toFixed(1)} y2={p.y.toFixed(1)} strokeWidth={px(1.5)} />
                <circle cx={p.trueX.toFixed(1)} cy={p.trueY.toFixed(1)} r={px(3.5)} strokeWidth={px(1)} />
              </g>
            ))}
          </g>

          {base !== undefined && (
            <g className="map-base" transform={`translate(${base.x.toFixed(1)} ${base.y.toFixed(1)})`} role="img" aria-label={t('map.base.aria')}>
              <rect className="shape" x={-px(9)} y={-px(9)} width={px(18)} height={px(18)} transform="rotate(45)" />
              {/* The word goes above the diamond near the lower edge, where below it would fall off the map. */}
              <text y={(view.y + view.h - base.y) * scale < 42 ? -px(18) : px(28)} fontSize={px(12)}>{t('map.base')}</text>
            </g>
          )}

          {layer === undefined
            ? places.map((p) => marker(p.key, formatNumber(p.entries.length), tn('map.all.place', p.entries.length, { place: p.place })))
            : groups.map((g) => marker(g.key, visitText(g.stops.map((s) => s.visit)), t('map.place.aria', { visits: visitText(g.stops.map((s) => s.visit)), name: layer.name, place: g.place })))}

          <g className="map-scale" aria-hidden="true">
            <line x1={view.x + view.w * 0.04} x2={view.x + view.w * 0.04 + bar.px} y1={view.y + view.h * 0.95} y2={view.y + view.h * 0.95} strokeWidth={px(2.5)} />
            <text x={view.x + view.w * 0.04 + bar.px / 2} y={view.y + view.h * 0.95 - px(6)} fontSize={px(12)}>{scaleLabel(bar.km)}</text>
          </g>
        </svg>

        <p id={keysId} className="visually-hidden">{t('map.keys')}</p>

        <div className="map-tools no-print" role="group" aria-label={t('map.zoom.group')}>
          <button type="button" className="btn" aria-label={t('map.zoomIn')} disabled={zoom >= MAX_ZOOM} onClick={() => zoomBy(1.5)}>+</button>
          <button type="button" className="btn" aria-label={t('map.zoomOut')} disabled={zoom <= 1} onClick={() => zoomBy(1 / 1.5)}>−</button>
          <button type="button" className="btn" disabled={zoom <= 1} onClick={() => setView(() => fullView(W, H))}>{t('map.whole')}</button>
        </div>

        {order !== '' && <p className="map-order">{t('map.order', { path: order })}</p>}
        <p className="muted small no-print" role="status" aria-live="polite">{detail}</p>
        {[...placed.values()].some((p) => p.moved) && <p className="muted small">{t('map.moved')}</p>}
      </div>
    </div>
  )
}
