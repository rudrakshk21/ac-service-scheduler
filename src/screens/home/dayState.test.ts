import { describe, expect, it } from 'vitest'
import { dayState } from './dayState'
import type { TechDay } from './homeData'

const row = (over: Partial<TechDay> = {}): TechDay => ({ technician: 'Asha', visits: [null, null, null], done: 0, reported: 0, planned: true, send: 'none', ...over })
const sent = (how: 'shared' | 'saved') => ({ date: '2026-11-30', technician: 'Asha', caseIds: ['1'], at: '2026-11-30T04:05:00.000Z', how })

describe('what is known about a technician’s day', () => {
  it('is the reports, as soon as there are any', () => {
    const state = dayState(row({ visits: ['done', 'partly', null], done: 1, reported: 2, send: 'changed', sentRoute: sent('shared') }))
    expect(state).toEqual({ text: '1 of 3 reported done', kind: 'sent' })
  })
  it('is that the route changed since it was sent', () => {
    expect(dayState(row({ send: 'changed', sentRoute: sent('saved') }))).toEqual({ text: 'Route changed since you sent it', kind: 'changed' })
  })
  it('is when the route was shared, or its file saved', () => {
    const shared = dayState(row({ send: 'sent', sentRoute: sent('shared') }))
    expect(shared.kind).toBe('sent')
    expect(shared.text).toMatch(/^Route shared \d\d:\d\d/)
    expect(dayState(row({ send: 'sent', sentRoute: sent('saved') })).text).toMatch(/^Route file saved \d\d:\d\d/)
  })
  it('is otherwise that the route is not sent', () => {
    expect(dayState(row())).toEqual({ text: 'Route not sent yet', kind: 'none' })
  })
})
