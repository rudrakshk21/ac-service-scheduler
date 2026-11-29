import { describe, expect, it } from 'vitest'
import type { StoredCase, StoredState } from '../../intake/import/merge'
import type { RoutePack } from '../../share/routePack'
import type { StoredReport } from '../../workspace/reportRecords'
import { emptyWorkspace, type Workspace } from '../../workspace/workspace'
import type { SentRoute } from '../../workspace/sent'
import type { TechDay } from './homeData'
import { attention, greetingFor, isNewcomer, latestReports, routeToShow, setupSteps, initials, peopleOrder, technicianDay, toSend } from './homeData'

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
    expect(attention(w, { notPlanned: 3, noPlace: 2, baseFar: false }, TODAY)).toEqual([
      { id: 'notPlanned', count: 3, tone: 'act', href: '#/plan', part: 'plan-left-out' },
      { id: 'review', count: 2, tone: 'act', href: '#/data' },
      { id: 'noPlace', count: 2, tone: 'act', href: '#/data' },
      { id: 'notDone', count: 1, tone: 'act', href: '#/plan', part: 'plan-reports' },
      { id: 'markDone', count: 1, tone: 'act', href: '#/plan', part: 'plan-reports' },
      { id: 'backup', count: 58, tone: 'act', href: null },
      { id: 'hold', count: 1, tone: 'note', href: '#/data' },
      { id: 'techsOff', count: 1, tone: 'note', href: '#/setup', section: 'set-techs' },
    ])
  })
  it('offers to move a far base where it stands, and says nothing of the cases that this alone leaves out', () => {
    const w = ws({ technicians: [tech('Asha')], cases: [kase('1')], lastBackupAt: TODAY })
    expect(attention(w, { notPlanned: 300, noPlace: 0, baseFar: true }, TODAY)).toEqual([{ id: 'baseFar', count: 1, tone: 'act', href: null }])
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

describe('the greeting', () => {
  it.each([[0, 'evening'], [4, 'evening'], [5, 'morning'], [11, 'morning'], [12, 'afternoon'], [16, 'afternoon'], [17, 'evening'], [23, 'evening']] as const)(
    'at %i o’clock is for the %s', (hour, part) => {
      expect(greetingFor(hour)).toBe(part)
    })
})

const planned = [{ technician: 'Asha', caseIds: ['1', '2', '3'] }, { technician: 'Bo', caseIds: ['4'] }]
const sentRoute = (technician: string, caseIds: string[], date = TODAY): SentRoute => ({ date, technician, caseIds, at: `${date}T04:00:00.000Z`, how: 'shared' })

describe('each technician’s day', () => {
  it('has a place for each planned visit, none reported before reports are opened', () => {
    expect(technicianDay(planned, [], [], TODAY)).toEqual([
      { technician: 'Asha', visits: [null, null, null], done: 0, reported: 0, planned: true, send: 'none' },
      { technician: 'Bo', visits: [null], done: 0, reported: 0, planned: true, send: 'none' },
    ])
  })
  it('shows what was reported for that day, in the order of the visits', () => {
    const reports = [report('2', TODAY, 'done'), report('1', TODAY, 'not_done'), report('4', '2026-11-27', 'done')]
    const [asha, bo] = technicianDay(planned, reports, [], TODAY)
    expect(asha).toMatchObject({ visits: ['not_done', 'done', null], done: 1, reported: 2 })
    expect(bo).toMatchObject({ visits: [null], reported: 0 })
  })
  it('keeps a reported visit that has left the plan, and a technician who has only reports', () => {
    const reports = [report('9', TODAY, 'done'), { ...report('8', TODAY, 'partly'), technician: 'Chitra' }]
    const rows = technicianDay(planned, reports, [], TODAY)
    expect(rows[0]).toMatchObject({ visits: [null, null, null, 'done'], done: 1, reported: 1 })
    expect(rows[2]).toEqual({ technician: 'Chitra', visits: ['partly'], done: 0, reported: 1, planned: false, send: 'none' })
  })
  it('counts a report for the technician who made it, wherever the plan puts the case now', () => {
    // A case reported not done stays in the plan, and a new plan may give it to someone else for the same day.
    const reports = [{ ...report('4', TODAY, 'not_done'), technician: 'Asha' }]
    const rows = technicianDay(planned, reports, [], TODAY)
    expect(rows.map((r) => [r.technician, r.visits, r.reported])).toEqual([['Asha', [null, null, null, 'not_done'], 1], ['Bo', [null], 0]])
    expect(toSend(rows)).toBe(1)
  })
  it('says whether the route was sent as it is, or has changed since', () => {
    const sent = [sentRoute('Asha', ['1', '2', '3']), sentRoute('Bo', ['7'])]
    const [asha, bo] = technicianDay(planned, [], sent, TODAY)
    expect(asha).toMatchObject({ send: 'sent', sentRoute: sent[0] })
    expect(bo).toMatchObject({ send: 'changed', sentRoute: sent[1] })
  })
})

describe('routes still to send', () => {
  it('are those of planned technicians not sent as they are now, and not reported yet', () => {
    const three = [...planned, { technician: 'Chitra', caseIds: ['5'] }, { technician: 'Dev', caseIds: ['6'] }]
    const sent = [sentRoute('Asha', ['1', '2', '3']), sentRoute('Bo', ['7']), sentRoute('Dev', ['0'])]
    const reports = [{ ...report('6', TODAY, 'done'), technician: 'Dev' }, { ...report('8', TODAY, 'done'), technician: 'Esha' }]
    // Bo's changed and Chitra's was never sent; Asha's is sent; Dev has reported; Esha has no visits left to send.
    expect(toSend(technicianDay(three, reports, sent, TODAY))).toBe(2)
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

describe('the letters in a technician’s circle', () => {
  it.each([
    ['Technician 01', '01'], ['Technician 123', '123'], ['Asha', 'A'], ['Asha K.', 'AK'], ['  ravi   kumar  ', 'RK'], ['Team 7 North', 'TN'], ['किरण', 'कि'], ['', ''],
  ])('for %j are %j', (name, letters) => {
    expect(initials(name)).toBe(letters)
  })
})

describe('the order of the technicians on Home', () => {
  const row = (technician: string, over: Partial<TechDay> = {}): TechDay => ({ technician, visits: [null], done: 0, reported: 0, planned: true, send: 'none', ...over })
  it('is those still to be sent, then those whose report is awaited, then those who reported; each keeps its place in the plan', () => {
    const rows = [
      row('A', { send: 'sent', reported: 1 }),
      row('B', { send: 'sent' }),
      row('C'),
      row('D', { send: 'changed' }),
      row('E', { planned: false, reported: 1 }),
    ]
    expect(peopleOrder(rows).map((p) => [p.row.technician, p.place])).toEqual([['C', 2], ['D', 3], ['B', 1], ['A', 0], ['E', 4]])
  })
})
