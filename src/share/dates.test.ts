import { afterEach, describe, expect, it, vi } from 'vitest'
import { localToday } from './dates'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('localToday', () => {
  // Greenwich's date is not the person's: a day behind early in the morning east of it, a day ahead late in the evening
  // west of it.
  it.each([
    ['Asia/Kolkata', '2026-11-28T20:00:00Z', '2026-11-29'],
    ['America/New_York', '2026-11-29T01:00:00Z', '2026-11-28'],
    ['Asia/Kolkata', '2026-01-04T06:00:00Z', '2026-01-04'],
    ['UTC', '2026-11-28T23:59:59Z', '2026-11-28'],
  ])('is the calendar date in %s at %s', (zone, instant, date) => {
    vi.stubEnv('TZ', zone)
    expect(localToday(new Date(instant))).toBe(date)
  })

  it('is a date when no time is given', () => {
    expect(localToday()).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})
