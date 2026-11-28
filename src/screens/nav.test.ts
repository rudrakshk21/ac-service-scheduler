import { describe, expect, it } from 'vitest'
import { t } from '../i18n'
import { hashFor, TABS, tabFromHash } from './nav'

describe('destinations and the URL hash', () => {
  it('reads each destination from its hash and writes it back', () => {
    for (const t of TABS) {
      expect(tabFromHash(hashFor(t.id))).toBe(t.id)
      expect(hashFor(t.id)).toBe(`#/${t.id}`)
    }
  })
  it('accepts a hash without the slash', () => {
    expect(tabFromHash('#import')).toBe('import')
  })
  it('opens on home for an empty or unknown hash', () => {
    for (const h of ['', '#', '#/', '#/nope', '#/DATA', 'data']) expect(tabFromHash(h)).toBe('home')
  })
  it('still understands the addresses of earlier versions', () => {
    for (const id of ['plan', 'data', 'import', 'setup', 'route'] as const) expect(tabFromHash(`#/${id}`)).toBe(id)
  })
  it('lists the destinations with plain labels, in the order of the day', () => {
    expect(TABS.map((tab) => t(tab.labelKey))).toEqual(['Home', 'Plan', 'Cases', 'Import', 'Route', 'Set-up'])
  })
  it('keeps five destinations for the bar of a phone, and Set-up apart', () => {
    expect(TABS.filter((tab) => tab.place !== 'secondary')).toHaveLength(5)
    expect(TABS.filter((tab) => tab.place === 'secondary').map((tab) => tab.id)).toEqual(['setup'])
  })
})
