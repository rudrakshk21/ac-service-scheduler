import type { PlanInput, PlanResult } from '../engine'
import type { RoutePack } from '../share/routePack'
import type { LatLon } from './project'

/** Technician colours are taken from a palette of this many, by the technician's place in the list. */
export const PALETTE_SIZE = 8

export interface MapStop extends LatLon {
  visit: number
  caseId: string
  /** `HH:MM`. */
  arrival: string
  place: string
}

/** One technician's route on a day: where it goes, in order, and its colour. */
export interface MapLayer {
  key: string
  name: string
  /** Index into the palette. */
  colour: number
  stops: MapStop[]
  /** The line to draw: start, every stop in order, end. */
  path: LatLon[]
}

export interface MapData {
  /** The base of the centre, or null when it is not known (a route pack does not carry it). */
  base: LatLon | null
  layers: MapLayer[]
}

/** The routes of every technician who has visits on `day`: stops in visit order, a line from start to end. */
export function dayLayers(input: PlanInput, result: PlanResult, day: number): MapData {
  const base: LatLon = { lat: input.settings.baseLat, lon: input.settings.baseLon }
  const caseById = new Map(input.cases.map((c) => [c.id, c]))
  const techs = [...new Set(result.scheduled.filter((s) => s.day === day).map((s) => s.tech))].sort((a, b) => a - b)
  const spot = (index: number | undefined): LatLon => (index === undefined ? base : { lat: input.places[index].lat, lon: input.places[index].lon })

  const layers = techs.map((t): MapLayer => {
    const tech = input.technicians[t]
    const stops = result.scheduled
      .filter((s) => s.tech === t && s.day === day)
      .sort((a, b) => a.visit - b.visit)
      .map((s): MapStop => {
        const c = caseById.get(s.id)
        const place = c === undefined ? undefined : input.places[c.place]
        return { visit: s.visit, caseId: s.id, arrival: s.eta, place: place?.name ?? '', lat: place?.lat ?? base.lat, lon: place?.lon ?? base.lon }
      })
    return {
      key: String(t),
      name: tech.name,
      colour: t % PALETTE_SIZE,
      stops,
      path: [spot(tech.startPlace), ...stops.map((s) => ({ lat: s.lat, lon: s.lon })), spot(tech.endPlace)],
    }
  })
  return { base, layers }
}

/** The stops of a route pack as one route. A pack does not say where the day starts, so there is no base and the line only joins the stops. */
export function packLayers(pack: RoutePack): MapData {
  const stops = pack.stops.map((s): MapStop => ({ visit: s.visit, caseId: s.caseId, arrival: s.arrival, place: s.place, lat: s.lat, lon: s.lon }))
  return {
    base: null,
    layers: [{ key: pack.technician, name: pack.technician, colour: 0, stops, path: stops.map((s) => ({ lat: s.lat, lon: s.lon })) }],
  }
}
