import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { watchDay } from './dayWatch'

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 10, 28, 23, 59, 30))
})
afterEach(() => {
  vi.useRealTimers()
})

describe('watchDay', () => {
  it('tells the new date within a minute of the day turning, on a page left open', () => {
    const told: string[] = []
    watchDay(new EventTarget(), (today) => told.push(today))
    vi.advanceTimersByTime(60_000)
    expect(told).toEqual(['2026-11-29'])
  })

  it('looks again when the page comes back into view, as when a phone is picked up the next morning', () => {
    const page = new EventTarget()
    const told: string[] = []
    watchDay(page, (today) => told.push(today))
    // The clock moves on with no timer running, as on a sleeping phone.
    vi.setSystemTime(new Date(2026, 10, 30, 8, 0))
    page.dispatchEvent(new Event('visibilitychange'))
    expect(told).toEqual(['2026-11-30'])
  })

  it('says no more once stopped', () => {
    const page = new EventTarget()
    const tell = vi.fn()
    const stop = watchDay(page, tell)
    stop()
    vi.advanceTimersByTime(600_000)
    page.dispatchEvent(new Event('visibilitychange'))
    expect(tell).not.toHaveBeenCalled()
  })
})
