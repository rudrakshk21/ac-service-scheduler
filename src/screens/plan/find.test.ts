import { describe, expect, it } from 'vitest'
import { findTechnicians, matchesName, SEARCH_FROM } from './find'

describe('matchesName', () => {
  it('matches every name when nothing is typed', () => {
    for (const q of ['', '   ']) expect(matchesName('Asha Kumari', q)).toBe(true)
  })
  it('matches part of a name, whatever the capitals', () => {
    expect(matchesName('Asha Kumari', 'kum')).toBe(true)
    expect(matchesName('Asha Kumari', 'ASHA')).toBe(true)
    expect(matchesName('Asha Kumari', 'bo')).toBe(false)
  })
  it('needs every word typed to be somewhere in the name, in any order', () => {
    expect(matchesName('Technician 07', 'tech 07')).toBe(true)
    expect(matchesName('Asha Kumari', 'kumari asha')).toBe(true)
    expect(matchesName('Technician 17', 'tech 07')).toBe(false)
  })
  it('ignores extra spaces', () => {
    expect(matchesName('Asha  Kumari', '  asha   kum ')).toBe(true)
  })
  it('works for a name in any script', () => {
    expect(matchesName('आशा कुमारी', 'कुमा')).toBe(true)
    expect(matchesName('Élodie Marin', 'élo')).toBe(true)
  })
  it('treats what is typed as text, not a pattern', () => {
    expect(matchesName('A.(B)', '(b)')).toBe(true)
    expect(matchesName('Asha', '.*')).toBe(false)
  })
})

describe('findTechnicians', () => {
  const names = ['Asha', 'Bilal', 'Asif', 'Chitra']
  it('gives the places in the list of the names that match', () => {
    expect(findTechnicians(names, 'as')).toEqual([0, 2])
    expect(findTechnicians(names, 'chitra')).toEqual([3])
    expect(findTechnicians(names, 'zz')).toEqual([])
    expect(findTechnicians(names, '')).toEqual([0, 1, 2, 3])
  })
})

describe('SEARCH_FROM', () => {
  it('offers the search only when there are too many to see at a glance', () => {
    expect(SEARCH_FROM).toBe(9)
  })
})
