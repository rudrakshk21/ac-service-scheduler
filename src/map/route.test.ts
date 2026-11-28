import { describe, expect, it } from 'vitest'
import type { MapData, MapLayer, MapStop } from './layers'
import { allPlaces, legCurve, placeKey, routeLegs, travelOrder, visitText, placeGroups } from './route'

const A = { lat: 20.1, lon: 30.05 }
const B = { lat: 19.95, lon: 30.1 }
const C = { lat: 20.0, lon: 30.2 }
const BASE = { lat: 20, lon: 30 }

const stop = (visit: number, at: { lat: number; lon: number }, place: string): MapStop => ({ visit, caseId: `C${visit}`, arrival: `1${visit}:00`, place, ...at })
const layer = (stops: MapStop[], over: Partial<MapLayer> = {}): MapLayer => ({
  key: 'k', name: 'Asha', colour: 0, stops, path: [BASE, ...stops.map((s) => ({ lat: s.lat, lon: s.lon })), BASE], ...over,
})

describe('placeKey', () => {
  it('is the same for the same spot and differs for different spots', () => {
    expect(placeKey(A)).toBe(placeKey({ ...A }))
    expect(placeKey(A)).toBe(placeKey({ lat: 20.1000000001, lon: 30.05 }))
    expect(placeKey(A)).not.toBe(placeKey(B))
    expect(placeKey({ lat: 1, lon: 23 })).not.toBe(placeKey({ lat: 12, lon: 3 }))
  })
})

describe('placeGroups: one group for each place a route visits', () => {
  it('collects every visit of a place, in the order the places are first visited', () => {
    const g = placeGroups([stop(1, A, 'North'), stop(2, B, 'South'), stop(3, B, 'South'), stop(4, A, 'North')])
    expect(g.map((x) => [x.place, x.stops.map((s) => s.visit)])).toEqual([['North', [1, 4]], ['South', [2, 3]]])
    expect(g[0]).toMatchObject({ ...A, key: placeKey(A) })
  })
  it('is empty for no stops', () => {
    expect(placeGroups([])).toEqual([])
  })
})

describe('visitText: the stop numbers a marker shows', () => {
  it('shows one number, or two with a comma', () => {
    expect(visitText([3])).toBe('3')
    expect(visitText([1, 2])).toBe('1,2')
    expect(visitText([1, 4])).toBe('1,4')
  })
  it('shortens three or more in a row to a range', () => {
    expect(visitText([1, 2, 3])).toBe('1–3')
    expect(visitText([1, 2, 4, 5, 6])).toBe('1,2,4–6')
    expect(visitText([2, 3, 4, 5, 6, 7, 8])).toBe('2–8')
  })
  it('does not depend on the order given', () => {
    expect(visitText([3, 1, 2])).toBe('1–3')
  })
  it('keeps a marker short: a long list becomes the first and how many more', () => {
    expect(visitText([1, 3, 5, 7, 9])).toBe('1+4')
    expect(visitText([10, 12, 14])).toBe('10+2')
    for (const v of [[1, 3, 5, 7, 9, 11, 13], [101, 103, 105], [1, 2, 4, 5, 7, 8]]) expect(Array.from(visitText(v)).length).toBeLessThanOrEqual(7)
  })
})

describe('travelOrder: the order of travel, in words', () => {
  it('joins stops in a row at one place, and lists a place again when the route comes back to it', () => {
    const o = travelOrder([stop(1, A, 'North'), stop(2, A, 'North'), stop(3, B, 'South'), stop(4, A, 'North')])
    expect(o).toEqual([{ key: placeKey(A), place: 'North', visits: [1, 2] }, { key: placeKey(B), place: 'South', visits: [3] }, { key: placeKey(A), place: 'North', visits: [4] }])
  })
})

describe('routeLegs: the arrows of a route, from place to place', () => {
  it('goes from the base through each place in order and back, base legs dashed', () => {
    const legs = routeLegs(layer([stop(1, A, 'North'), stop(2, B, 'South')]), BASE)
    expect(legs.map((l) => [l.from.key, l.to.key, l.dashed])).toEqual([['base', placeKey(A), true], [placeKey(A), placeKey(B), false], [placeKey(B), 'base', true]])
  })
  it('has no leg inside a place: stops in a row at one place are one marker', () => {
    const legs = routeLegs(layer([stop(1, A, 'North'), stop(2, A, 'North'), stop(3, B, 'South')]), BASE)
    expect(legs.map((l) => [l.from.key, l.to.key])).toEqual([['base', placeKey(A)], [placeKey(A), placeKey(B)], [placeKey(B), 'base']])
  })
  it('counts a repeated trip the same way, so the arrows can be drawn apart', () => {
    const legs = routeLegs(layer([stop(1, A, 'North'), stop(2, B, 'South'), stop(3, A, 'North'), stop(4, B, 'South')]), BASE)
    const ab = legs.filter((l) => l.from.key === placeKey(A) && l.to.key === placeKey(B))
    expect(ab.map((l) => l.repeat)).toEqual([0, 1])
    expect(legs.filter((l) => l.from.key === placeKey(B) && l.to.key === placeKey(A)).map((l) => l.repeat)).toEqual([0])
  })
  it('has no base legs for a route with no known start and end (a route file)', () => {
    const stops = [stop(1, A, 'North'), stop(2, B, 'South')]
    const legs = routeLegs(layer(stops, { path: stops.map((s) => ({ lat: s.lat, lon: s.lon })) }), null)
    expect(legs.map((l) => [l.from.key, l.to.key, l.dashed])).toEqual([[placeKey(A), placeKey(B), false]])
  })
  it('uses a technician’s own start and end when they differ from the base', () => {
    const stops = [stop(1, A, 'North')]
    const legs = routeLegs(layer(stops, { path: [C, A, B] }), BASE)
    expect(legs.map((l) => [l.from.key, l.to.key, l.dashed])).toEqual([['start', placeKey(A), true], [placeKey(A), 'end', true]])
    expect(legs[0].from).toMatchObject(C)
    expect(legs[1].to).toMatchObject(B)
  })
  it('does not draw a leg to a start or end at the very place of the first or last stop', () => {
    const stops = [stop(1, A, 'North'), stop(2, B, 'South')]
    const legs = routeLegs(layer(stops, { path: [A, A, B, B] }), BASE)
    expect(legs.map((l) => [l.from.key, l.to.key])).toEqual([[placeKey(A), placeKey(B)]])
  })
  it('has no legs for a route with one stop and no start or end', () => {
    expect(routeLegs(layer([stop(1, A, 'North')], { path: [A] }), null)).toEqual([])
  })
})

describe('legCurve: one arrow, bent to the left of the way it goes', () => {
  const p = { x: 0, y: 0 }
  const q = { x: 100, y: 0 }
  it('goes from one end to the other with the arrow head in the middle pointing the way', () => {
    const c = legCurve(p, q, 20, 0)
    expect(c.mid.x).toBeCloseTo(50, 6)
    expect(c.angle).toBeCloseTo(0, 6)
    expect(c.d.startsWith('M 0.0 0.0 Q')).toBe(true)
    expect(c.d.endsWith('100.0 0.0')).toBe(true)
  })
  it('bends to the same side of the way travelled, so going and coming back are drawn apart', () => {
    const out = legCurve(p, q, 20, 0)
    const back = legCurve(q, p, 20, 0)
    expect(out.mid.y).toBeLessThan(0)
    expect(back.mid.y).toBeGreaterThan(0)
    expect(back.angle).toBeCloseTo(180, 6)
    expect(Math.abs(out.mid.y - back.mid.y)).toBeGreaterThan(15)
  })
  it('stops short of the markers at both ends', () => {
    const c = legCurve(p, q, 0, 20)
    expect(c.d).toBe('M 20.0 0.0 Q 50.0 0.0 80.0 0.0')
  })
  it('does not trim a leg that is shorter than the two markers', () => {
    const c = legCurve(p, { x: 10, y: 0 }, 0, 20)
    expect(c.d).toBe('M 0.0 0.0 Q 5.0 0.0 10.0 0.0')
  })
  it('copes with two ends on one spot', () => {
    const c = legCurve(p, p, 20, 5)
    expect(c.d).not.toContain('NaN')
    expect(Number.isFinite(c.angle)).toBe(true)
  })
})

describe('allPlaces: the overview, each place once whoever visits it', () => {
  const data: MapData = {
    base: BASE,
    layers: [
      layer([stop(1, A, 'North'), stop(2, B, 'South')], { key: 'x', name: 'Asha' }),
      layer([stop(1, A, 'North'), stop(2, A, 'North')], { key: 'y', name: 'Bo', colour: 1 }),
    ],
  }
  it('lists each place once with every stop made there', () => {
    const p = allPlaces(data.layers)
    expect(p.map((x) => [x.place, x.entries.length])).toEqual([['North', 3], ['South', 1]])
    expect(p[0].entries.map((e) => [e.name, e.stop.visit])).toEqual([['Asha', 1], ['Bo', 1], ['Bo', 2]])
    expect(p[0]).toMatchObject({ ...A, key: placeKey(A) })
  })
  it('is empty without routes', () => {
    expect(allPlaces([])).toEqual([])
  })
})
