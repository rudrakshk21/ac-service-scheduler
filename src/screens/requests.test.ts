import { describe, expect, it } from 'vitest'
import { askedSection, askForSection, forgetAskedSection, watchSection } from './requests'

describe('asking for a Set-up section', () => {
  it('tells a Set-up screen that is open already, until it stops listening', () => {
    const told: (string | null)[] = []
    const stop = watchSection(() => told.push(askedSection()))
    askForSection('set-data')
    expect(told).toEqual(['set-data'])
    stop()
    askForSection('set-techs')
    expect(told).toEqual(['set-data'])
    // It is still kept for a screen that opens later.
    expect(askedSection()).toBe('set-techs')
    forgetAskedSection()
    expect(askedSection()).toBeNull()
  })
})
