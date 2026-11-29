import { describe, expect, it } from 'vitest'
import { PLAN_TABS, tabAfterKey, tabOfPart } from './planParts'

describe('the parts of the plan screen', () => {
  it('are four tabs', () => {
    expect(PLAN_TABS).toEqual(['timetable', 'map', 'send', 'reports'])
  })
  it.each([['plan-board', 'timetable'], ['plan-left-out', 'timetable'], ['day-map', 'map'], ['plan-share', 'send'], ['plan-reports', 'reports']] as const)(
    'put %s under the %s tab', (part, tab) => {
      expect(tabOfPart(part)).toBe(tab)
    })
})

describe('the keys of the tab list', () => {
  it('move along it with the arrows, round the ends', () => {
    expect(tabAfterKey('timetable', 'ArrowRight', false)).toBe('map')
    expect(tabAfterKey('reports', 'ArrowRight', false)).toBe('timetable')
    expect(tabAfterKey('timetable', 'ArrowLeft', false)).toBe('reports')
  })
  it('run the other way in a right-to-left language', () => {
    expect(tabAfterKey('timetable', 'ArrowLeft', true)).toBe('map')
    expect(tabAfterKey('timetable', 'ArrowRight', true)).toBe('reports')
  })
  it('go to the ends with Home and End, and leave other keys alone', () => {
    expect(tabAfterKey('send', 'Home', false)).toBe('timetable')
    expect(tabAfterKey('map', 'End', false)).toBe('reports')
    expect(tabAfterKey('map', 'a', false)).toBeNull()
    expect(tabAfterKey('map', 'Enter', false)).toBeNull()
  })
})
