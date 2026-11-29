import type { Status } from '../../share/report'
import type { RoutePack } from '../../share/routePack'
import type { PlanPart } from '../plan/planParts'
import { backupDue } from '../../workspace/backup'
import type { StoredReport } from '../../workspace/reportRecords'
import { markReportedDone } from '../../workspace/reports'
import { sendState, type SendState, type SentRoute } from '../../workspace/sent'
import type { Workspace } from '../../workspace/workspace'
import type { SetupSection } from '../setup/sections'

/** What the home screen says, worked out from the data as plain values. */

export type StepId = 'technicians' | 'cases' | 'plan'

export interface Step {
  id: StepId
  done: boolean
  /** The first step not yet done. */
  current: boolean
  href: string
}

export const isNewcomer = (w: Workspace): boolean => w.technicians.length === 0 || w.cases.length === 0

/** The three first steps: technicians, cases, the plan. */
export function setupSteps(w: Workspace): Step[] {
  const steps: Omit<Step, 'current'>[] = [
    { id: 'technicians', done: w.technicians.length > 0, href: '#/import' },
    { id: 'cases', done: w.cases.length > 0, href: '#/import' },
    { id: 'plan', done: false, href: '#/plan' },
  ]
  const current = steps.findIndex((s) => !s.done)
  return steps.map((s, i) => ({ ...s, current: i === current }))
}

export interface LatestReports {
  date: string
  done: number
  partly: number
  notDone: number
}

/** How the visits of the latest day with reports went, or null when there are none. */
export function latestReports(reports: StoredReport[]): LatestReports | null {
  const date = reports.reduce((latest, r) => (r.date > latest ? r.date : latest), '')
  if (date === '') return null
  const day = reports.filter((r) => r.date === date)
  const count = (status: StoredReport['status']): number => day.filter((r) => r.status === status).length
  return { date, done: count('done'), partly: count('partly'), notDone: count('not_done') }
}

export type AttentionId = 'baseFar' | 'notPlanned' | 'review' | 'noPlace' | 'notDone' | 'markDone' | 'backup' | 'hold' | 'techsOff'

export interface Attention {
  id: AttentionId
  /** How many; for a backup, the days since the last one. */
  count: number
  /** `act`: something to do. `note`: worth knowing. */
  tone: 'act' | 'note'
  /** Where to go, or null when the action is on the home screen itself. */
  href: string | null
  /** The part of that screen where it is dealt with. */
  part?: PlanPart
  /** The section of the Set-up screen where it is dealt with. */
  section?: SetupSection
}

/** What the plan knows that the stored data alone does not. */
export interface PlanFacts {
  notPlanned: number
  noPlace: number
  /** The centre's base is far from every case, so little can be planned. */
  baseFar: boolean
}

/** Everything that exists and wants a look, what to act on first. */
export function attention(w: Workspace, facts: PlanFacts, today: string): Attention[] {
  const inState = (state: string): number => w.cases.filter((c) => c.state === state).length
  const latest = latestReports(w.reports)
  // A visit not wholly done wants a look only while its case is still open.
  const open = new Set(w.cases.filter((c) => c.state === 'active' || c.state === 'hold' || c.state === 'review').map((c) => c.caseId))
  const unfinished = w.reports.filter((r) => r.date === latest?.date && r.status !== 'done' && open.has(r.caseId)).length
  const backup = backupDue(w, today)
  const all: Attention[] = [
    // A far base is moved where this is said, and it alone is why cases are left out: they are not counted beside it.
    { id: 'baseFar', count: facts.baseFar ? 1 : 0, tone: 'act', href: null },
    { id: 'notPlanned', count: facts.baseFar ? 0 : facts.notPlanned, tone: 'act', href: '#/plan', part: 'plan-left-out' },
    { id: 'review', count: inState('review'), tone: 'act', href: '#/data' },
    { id: 'noPlace', count: facts.noPlace, tone: 'act', href: '#/data' },
    { id: 'notDone', count: unfinished, tone: 'act', href: '#/plan', part: 'plan-reports' },
    { id: 'markDone', count: markReportedDone(w).marked, tone: 'act', href: '#/plan', part: 'plan-reports' },
    { id: 'backup', count: backup.due ? backup.days : 0, tone: 'act', href: null },
    { id: 'hold', count: inState('hold'), tone: 'note', href: '#/data' },
    { id: 'techsOff', count: w.technicians.filter((t) => !t.active).length, tone: 'note', href: '#/setup', section: 'set-techs' },
  ]
  return all.filter((a) => a.count > 0)
}

export type DayPart = 'morning' | 'afternoon' | 'evening'

export const greetingFor = (hour: number): DayPart => (hour >= 5 && hour < 12 ? 'morning' : hour >= 12 && hour < 17 ? 'afternoon' : 'evening')

/** One technician's day, as far as this device knows: the plan, the report files opened and the route files sent. */
export interface TechDay {
  technician: string
  /** One for each visit of the day: how it was reported, or null when it has not been. */
  visits: (Status | null)[]
  done: number
  reported: number
  /** Whether the plan gives the technician visits that day. */
  planned: boolean
  send: SendState
  sentRoute?: SentRoute
}

/**
 * The technicians of a day: those the plan gives visits, in the plan's order, then those who have only reports. A report
 * counts for the technician who made it: the plan made now may give that case to someone else, or no longer hold it
 * (a case marked done, say), and the visit still counts for the one who reported it.
 */
export function technicianDay(planned: { technician: string; caseIds: string[] }[], reports: StoredReport[], sent: SentRoute[], date: string): TechDay[] {
  /** For each technician who reported on the day: how each of their cases went. */
  const reportedBy = new Map<string, Map<string, Status>>()
  for (const r of reports) {
    if (r.date !== date) continue
    const own = reportedBy.get(r.technician)
    if (own === undefined) reportedBy.set(r.technician, new Map([[r.caseId, r.status]]))
    else own.set(r.caseId, r.status)
  }
  const row = (technician: string, caseIds: string[], inThePlan: boolean): TechDay => {
    const own = reportedBy.get(technician) ?? new Map<string, Status>()
    const listed = new Set(caseIds)
    const visits = [...caseIds.map((id) => own.get(id) ?? null), ...[...own].filter(([id]) => !listed.has(id)).map(([, status]) => status)]
    const { state, route } = inThePlan ? sendState(sent, date, technician, caseIds) : { state: 'none' as const, route: undefined }
    return {
      technician,
      visits,
      done: visits.filter((v) => v === 'done').length,
      reported: visits.filter((v) => v !== null).length,
      planned: inThePlan,
      send: state,
      ...(route === undefined ? {} : { sentRoute: route }),
    }
  }
  const named = new Set(planned.map((p) => p.technician))
  return [
    ...planned.map((p) => row(p.technician, p.caseIds, true)),
    ...[...reportedBy.keys()].filter((name) => !named.has(name)).sort((a, b) => a.localeCompare(b)).map((name) => row(name, [], false)),
  ]
}

/** The first letter of a word as a reader sees it: with its vowel sign, in scripts that have them. */
const letter = (word: string): string =>
  typeof Intl.Segmenter === 'function' ? (new Intl.Segmenter().segment(word)[Symbol.iterator]().next().value?.segment ?? '') : ([...word][0] ?? '')

/**
 * The letters in a technician's circle: the number that ends a name like "Technician 07", or else the first letters of the
 * first and the last word.
 */
export function initials(name: string): string {
  const words = name.split(/\s+/).filter((w) => w !== '')
  const last = words.at(-1)
  if (last === undefined) return ''
  if (/^\d+$/.test(last)) return last.slice(-3)
  return (words.length > 1 ? letter(words[0]) + letter(last) : letter(last)).toLocaleUpperCase()
}

/**
 * The technicians in the order Home lists them: those still to be sent first, then those whose report is awaited, then
 * those who have reported. Each keeps its place in the plan, which also gives it its colour.
 */
export function peopleOrder(rows: TechDay[]): { row: TechDay; place: number }[] {
  const rank = (r: TechDay): number => (r.reported > 0 ? 2 : r.planned && r.send !== 'sent' ? 0 : 1)
  return rows.map((row, place) => ({ row, place })).sort((a, b) => rank(a.row) - rank(b.row) || a.place - b.place)
}

/** How many routes still want sending: not sent as they are now, and the technician has not reported yet. */
export const toSend = (rows: TechDay[]): number => rows.filter((r) => r.planned && r.reported === 0 && r.send !== 'sent').length

/** On a device with route files: the next one from today on, or else the latest past one. */
export function routeToShow(packs: RoutePack[], today: string): { pack: RoutePack; past: boolean } | null {
  const byDate = [...packs].sort((a, b) => a.date.localeCompare(b.date))
  const next = byDate.find((p) => p.date >= today)
  if (next !== undefined) return { pack: next, past: false }
  const last = byDate.at(-1)
  return last === undefined ? null : { pack: last, past: true }
}
