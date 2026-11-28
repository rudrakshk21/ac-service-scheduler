import { describe, expect, it } from 'vitest'
import type { StoredCase, StoredState } from '../../intake/import/merge'
import type { RoutePack } from '../../share/routePack'
import type { StoredReport } from '../../workspace/reportRecords'
import { emptyWorkspace, type Workspace } from '../../workspace/workspace'
import { attention, isNewcomer, latestReports, MAX_LANES, routeToShow, setupSteps, splitLanes } from './homeData'

const TODAY = '2026-11-28'
const kase = (caseId: string, state: StoredState = 'active'): StoredCase => ({ caseId, state, overrides: {}, firstImported: TODAY, lastImported: TODAY }) as StoredCase
const tech = (name: string, active = true) => ({ name, skills: ['Service'], active })
const report = (caseId: string, date: string, status: StoredReport['status']): StoredReport => ({ caseId, status, date, technician: 'Asha', reportedAt: `${date}T10:00:00.000Z` })
const ws = (over: Partial<Workspace> = {}): Workspace => ({ ...emptyWorkspace(), ...over })
const none = { notPlanned: 0, noPlace: 0, baseFar: false }

describe('the first steps', () => {
  it('start with technicians, then cases, then the plan', () => {
    expect(setupSteps(ws())).toEqual([
      { id: 'technicians', done: false, current: true, href: '#/import' },
      { id: 'cases', done: false, current: false, href: '#/import' },
      { id: 'plan', done: false, current: false, href: '#/plan' },
    ])
  })
  it('move on as each is done', () => {
    expect(setupSteps(ws({ technicians: [tech('Asha')] })).map((s) => [s.done, s.current])).toEqual([[true, false], [false, true], [false, false]])
    expect(setupSteps(ws({ cases: [kase('1')] })).map((s) => [s.done, s.current])).toEqual([[false, true], [true, false], [false, false]])
  })
  it('are shown while technicians or cases are missing', () => {
    expect(isNewcomer(ws())).toBe(true)
    expect(isNewcomer(ws({ technicians: [tech('Asha')] }))).toBe(true)
    expect(isNewcomer(ws({ cases: [kase('1')] }))).toBe(true)
    expect(isNewcomer(ws({ technicians: [tech('Asha')], cases: [kase('1')] }))).toBe(false)
  })
})

describe('latestReports', () => {
  it('counts the reports of the latest day that has any', () => {
    expect(latestReports([report('1', '2026-11-26', 'done'), report('2', '2026-11-27', 'done'), report('3', '2026-11-27', 'partly'), report('4', '2026-11-27', 'not_done'), report('5', '2026-11-27', 'not_done')]))
      .toEqual({ date: '2026-11-27', done: 1, partly: 1, notDone: 2 })
  })
  it('is nothing without reports', () => {
    expect(latestReports([])).toBeNull()
  })
})

describe('what needs attention', () => {
  it('is nothing for a centre with nothing wrong and a fresh backup', () => {
    const w = ws({ technicians: [tech('Asha')], cases: [kase('1')], lastBackupAt: TODAY })
    expect(attention(w, none, TODAY)).toEqual([])
  })
  it('lists what to act on before what is only worth knowing, each with where to go', () => {
    const w = ws({
      technicians: [tech('Asha'), tech('Bo', false)],
      cases: [kase('1'), kase('2', 'review'), kase('3', 'review'), kase('4', 'hold'), kase('5')],
      reports: [report('1', '2026-11-27', 'done'), report('5', '2026-11-27', 'not_done')],
      imports: [{ at: '2026-10-01', fileName: 'x.csv', kind: 'cases', preview: { new: 1, updated: 0, unchanged: 0, duplicate: 0, incomplete: 0, removed: 0 } }],
    })
    expect(attention(w, { notPlanned: 3, noPlace: 2, baseFar: true }, TODAY)).toEqual([
      { id: 'baseFar', count: 1, tone: 'act', href: '#/plan' },
      { id: 'notPlanned', count: 3, tone: 'act', href: '#/plan', part: 'plan-left-out' },
      { id: 'review', count: 2, tone: 'act', href: '#/data' },
      { id: 'noPlace', count: 2, tone: 'act', href: '#/data' },
      { id: 'notDone', count: 1, tone: 'act', href: '#/plan', part: 'plan-reports' },
      { id: 'markDone', count: 1, tone: 'act', href: '#/plan', part: 'plan-reports' },
      { id: 'backup', count: 58, tone: 'act', href: null },
      { id: 'hold', count: 1, tone: 'note', href: '#/data' },
      { id: 'techsOff', count: 1, tone: 'note', href: '#/setup' },
    ])
  })
  it('counts only the latest report day for visits not wholly done', () => {
    const w = ws({ technicians: [tech('Asha')], cases: [kase('1', 'done')], reports: [report('9', '2026-11-20', 'not_done'), report('1', '2026-11-27', 'done')], lastBackupAt: TODAY })
    expect(attention(w, none, TODAY)).toEqual([])
  })
  it('counts a visit not wholly done only while its case is still open', () => {
    const w = ws({
      technicians: [tech('Asha')],
      cases: [kase('1', 'done'), kase('2', 'closed'), kase('3', 'ignored'), kase('4', 'hold'), kase('5'), kase('6', 'review')],
      reports: ['1', '2', '3', '4', '5', '6', '7'].map((id) => report(id, '2026-11-27', 'not_done')),
      lastBackupAt: TODAY,
    })
    expect(attention(w, none, TODAY).find((a) => a.id === 'notDone')?.count).toBe(3)
  })
})

describe('splitLanes', () => {
  const lanes = (n: number, busy = n) => Array.from({ length: n }, (_, i) => ({ tech: i, stops: i < busy ? [1] : [] }))
  it('shows the technicians with visits, up to the most that fit, and counts the rest', () => {
    expect(splitLanes(lanes(3))).toEqual({ shown: lanes(3), more: 0 })
    const many = splitLanes(lanes(40, 30))
    expect(many.shown).toHaveLength(MAX_LANES)
    expect(many.more).toBe(30 - MAX_LANES)
    expect(many.shown[0].tech).toBe(0)
  })
  it('leaves out a technician without visits', () => {
    expect(splitLanes(lanes(5, 2)).shown.map((l) => l.tech)).toEqual([0, 1])
  })
})

describe('the route of a technician, on a device that has route files', () => {
  const pack = (date: string, technician = 'Asha'): RoutePack => ({ packVersion: 1, site: 'C', technician, date, createdAt: `${date}T08:00:00.000Z`, validFor: date, stops: [] }) as RoutePack
  it('is the next one from today on', () => {
    expect(routeToShow([pack('2026-12-02'), pack('2026-11-28'), pack('2026-11-20')], TODAY)).toEqual({ pack: pack('2026-11-28'), past: false })
    expect(routeToShow([pack('2026-12-02'), pack('2026-11-30')], TODAY)).toEqual({ pack: pack('2026-11-30'), past: false })
  })
  it('is otherwise the latest past one, said to be past', () => {
    expect(routeToShow([pack('2026-11-20'), pack('2026-11-25')], TODAY)).toEqual({ pack: pack('2026-11-25'), past: true })
  })
  it('is nothing without route files', () => {
    expect(routeToShow([], TODAY)).toBeNull()
  })
})
