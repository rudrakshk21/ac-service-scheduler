import { describe, expect, it } from 'vitest'
import { markRouteSent, readSentRoutes, sendState, type SentRoute } from './sent'
import { emptyWorkspace, readWorkspace } from './workspace'

const TODAY = '2026-11-30'
const route = (technician: string, date: string, caseIds: string[], over: Partial<SentRoute> = {}): SentRoute => ({
  date, technician, caseIds, at: `${date}T04:00:00.000Z`, how: 'shared', ...over,
})

describe('markRouteSent', () => {
  it('keeps what was sent, and leaves the workspace it was given as it was', () => {
    const before = emptyWorkspace()
    const after = markRouteSent(before, route('Asha', TODAY, ['1', '2']), TODAY)
    expect(after.sentRoutes).toEqual([route('Asha', TODAY, ['1', '2'])])
    expect(before.sentRoutes).toEqual([])
  })
  it('keeps one record for a technician and a day: the last sending', () => {
    const once = markRouteSent(emptyWorkspace(), route('Asha', TODAY, ['1']), TODAY)
    const twice = markRouteSent(once, route('Asha', TODAY, ['1', '3'], { how: 'saved' }), TODAY)
    expect(twice.sentRoutes).toEqual([route('Asha', TODAY, ['1', '3'], { how: 'saved' })])
  })
  it('drops records of days that have gone by, and keeps today and later days', () => {
    let w = markRouteSent(emptyWorkspace(), route('Asha', '2026-11-28', ['1']), '2026-11-28')
    w = markRouteSent(w, route('Bo', '2026-12-01', ['2']), '2026-11-28')
    w = markRouteSent(w, route('Chitra', TODAY, ['3']), TODAY)
    expect(w.sentRoutes.map((r) => r.technician)).toEqual(['Bo', 'Chitra'])
  })
})

describe('sendState', () => {
  const sent = [route('Asha', TODAY, ['1', '2'])]
  it('is none when nothing was sent for that technician and day', () => {
    expect(sendState(sent, TODAY, 'Bo', ['1'])).toEqual({ state: 'none' })
    expect(sendState(sent, '2026-12-01', 'Asha', ['1', '2'])).toEqual({ state: 'none' })
  })
  it('is sent while the route holds the same visits in the same order', () => {
    expect(sendState(sent, TODAY, 'Asha', ['1', '2'])).toEqual({ state: 'sent', route: sent[0] })
  })
  it('is changed when a visit was added, taken away or moved', () => {
    for (const now of [['1'], ['1', '2', '3'], ['2', '1']]) expect(sendState(sent, TODAY, 'Asha', now)).toEqual({ state: 'changed', route: sent[0] })
  })
})

describe('sent routes in a saved or restored workspace', () => {
  it('are none in a workspace saved before they were kept', () => {
    const old: Record<string, unknown> = { ...emptyWorkspace() }
    delete old.sentRoutes
    expect(readWorkspace(old).sentRoutes).toEqual([])
  })
  it('are kept', () => {
    const w = markRouteSent(emptyWorkspace(), route('Asha', TODAY, ['1']), TODAY)
    expect(readWorkspace(JSON.parse(JSON.stringify(w))).sentRoutes).toEqual(w.sentRoutes)
  })
  it('lose damaged records and extra fields, and a second record of the same technician and day', () => {
    const good = route('Asha', TODAY, ['1'])
    const raw = [
      { ...good, extra: 'x' },
      { ...good, caseIds: ['2'] },
      { ...good, technician: ' ' },
      { ...good, technician: 'Bo', date: 'today' },
      { ...good, technician: 'Bo', caseIds: [] },
      { ...good, technician: 'Bo', caseIds: [3] },
      { ...good, technician: 'Bo', at: 'then' },
      { ...good, technician: 'Bo', how: 'posted' },
      null,
      'route',
    ]
    expect(readSentRoutes(raw)).toEqual([good])
    expect(readSentRoutes('nothing')).toEqual([])
  })
})
