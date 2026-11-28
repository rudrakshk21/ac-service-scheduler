import type { RoutePack } from '../../share/routePack'
import type { PlanPart } from '../plan/planParts'
import { backupDue } from '../../workspace/backup'
import type { StoredReport } from '../../workspace/reportRecords'
import { markReportedDone } from '../../workspace/reports'
import type { Workspace } from '../../workspace/workspace'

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
  /** The part of that screen where it is dealt with, when the screen is long. */
  part?: PlanPart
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
    { id: 'baseFar', count: facts.baseFar ? 1 : 0, tone: 'act', href: '#/plan' },
    { id: 'notPlanned', count: facts.notPlanned, tone: 'act', href: '#/plan', part: 'plan-left-out' },
    { id: 'review', count: inState('review'), tone: 'act', href: '#/data' },
    { id: 'noPlace', count: facts.noPlace, tone: 'act', href: '#/data' },
    { id: 'notDone', count: unfinished, tone: 'act', href: '#/plan', part: 'plan-reports' },
    { id: 'markDone', count: markReportedDone(w).marked, tone: 'act', href: '#/plan', part: 'plan-reports' },
    { id: 'backup', count: backup.due ? backup.days : 0, tone: 'act', href: null },
    { id: 'hold', count: inState('hold'), tone: 'note', href: '#/data' },
    { id: 'techsOff', count: w.technicians.filter((t) => !t.active).length, tone: 'note', href: '#/setup' },
  ]
  return all.filter((a) => a.count > 0)
}

/** The most technicians drawn on the home screen's picture of the day. */
export const MAX_LANES = 12

/** The technicians with visits, as many as fit, and how many more there are. */
export function splitLanes<T extends { stops: unknown[] }>(lanes: T[]): { shown: T[]; more: number } {
  const busy = lanes.filter((l) => l.stops.length > 0)
  return { shown: busy.slice(0, MAX_LANES), more: Math.max(0, busy.length - MAX_LANES) }
}

/** On a device with route files: the next one from today on, or else the latest past one. */
export function routeToShow(packs: RoutePack[], today: string): { pack: RoutePack; past: boolean } | null {
  const byDate = [...packs].sort((a, b) => a.date.localeCompare(b.date))
  const next = byDate.find((p) => p.date >= today)
  if (next !== undefined) return { pack: next, past: false }
  const last = byDate.at(-1)
  return last === undefined ? null : { pack: last, past: true }
}
