import type { Workspace } from './workspace'

/**
 * A route file the person shared or saved: for whom, for which day, which visits it held and when. The app cannot know
 * whether a file arrived. Records of days gone by are dropped the next time a route is sent.
 */
export interface SentRoute {
  /** The day of the route, `YYYY-MM-DD`. */
  date: string
  technician: string
  /** The cases in the file, in visit order. */
  caseIds: string[]
  /** When, an ISO time. */
  at: string
  /** Through the share sheet, or saved as a file to be sent by hand. */
  how: 'shared' | 'saved'
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const isText = (v: unknown): v is string => typeof v === 'string' && v.trim() !== ''
const keyOf = (r: { date: string; technician: string }): string => `${r.technician}|${r.date}`

/** The records in something saved or restored: damaged ones are dropped, as are fields that are not part of a record. */
export function readSentRoutes(raw: unknown): SentRoute[] {
  if (!Array.isArray(raw)) return []
  const seen = new Set<string>()
  const out: SentRoute[] = []
  for (const item of raw) {
    if (typeof item !== 'object' || item === null) continue
    const r = item as Record<string, unknown>
    if (!isText(r.technician) || typeof r.date !== 'string' || !ISO_DATE.test(r.date)) continue
    if (!Array.isArray(r.caseIds) || r.caseIds.length === 0 || !r.caseIds.every(isText)) continue
    if (typeof r.at !== 'string' || Number.isNaN(Date.parse(r.at))) continue
    if (r.how !== 'shared' && r.how !== 'saved') continue
    const route: SentRoute = { date: r.date, technician: r.technician, caseIds: r.caseIds, at: r.at, how: r.how }
    if (seen.has(keyOf(route))) continue
    seen.add(keyOf(route))
    out.push(route)
  }
  return out
}

/** The workspace with a route noted as sent, in place of an earlier one of the same technician and day. */
export function markRouteSent(w: Workspace, route: SentRoute, today: string): Workspace {
  const kept = w.sentRoutes.filter((r) => r.date >= today && keyOf(r) !== keyOf(route))
  return { ...w, sentRoutes: [...kept, route] }
}

export type SendState = 'none' | 'sent' | 'changed'

/** Whether a technician's route of a day, as it is now, is the one that was sent. */
export function sendState(sent: SentRoute[], date: string, technician: string, caseIds: string[]): { state: SendState; route?: SentRoute } {
  const route = sent.find((r) => r.date === date && r.technician === technician)
  if (route === undefined) return { state: 'none' }
  const same = route.caseIds.length === caseIds.length && route.caseIds.every((id, i) => id === caseIds[i])
  return { state: same ? 'sent' : 'changed', route }
}
