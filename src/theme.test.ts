import { describe, expect, it } from 'vitest'
import { applyTheme, otherTheme, readTheme, saveTheme, THEME_COLOURS } from './theme'

const storage = (saved?: string) => {
  const kept = new Map<string, string>(saved === undefined ? [] : [['theme', saved]])
  return { getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => void kept.set(key, value) }
}
const refusing = {
  getItem: (): string => {
    throw new Error('storage is refused')
  },
  setItem: (): void => {
    throw new Error('storage is refused')
  },
}

describe('the theme', () => {
  it('is light until dark has been chosen', () => {
    expect(readTheme(storage())).toBe('light')
    expect(readTheme(storage('dark'))).toBe('dark')
    expect(readTheme(storage('purple'))).toBe('light')
  })

  it('is remembered', () => {
    const store = storage()
    saveTheme(store, 'dark')
    expect(readTheme(store)).toBe('dark')
    saveTheme(store, 'light')
    expect(readTheme(store)).toBe('light')
  })

  it('is light, and saving does no harm, when the browser refuses storage', () => {
    expect(readTheme(refusing)).toBe('light')
    expect(() => saveTheme(refusing, 'dark')).not.toThrow()
  })

  it('switches to the other one', () => {
    expect(otherTheme('light')).toBe('dark')
    expect(otherTheme('dark')).toBe('light')
  })

  it('is put on the page, with the colour of the bar around it', () => {
    let barColour = ''
    const page = {
      documentElement: { dataset: {} as Record<string, string> },
      querySelector: (selector: string) => (selector === 'meta[name="theme-color"]' ? { setAttribute: (_: string, value: string) => (barColour = value) } : null),
    }
    applyTheme(page, 'dark')
    expect(page.documentElement.dataset.theme).toBe('dark')
    expect(barColour).toBe(THEME_COLOURS.dark)
    applyTheme(page, 'light')
    expect(page.documentElement.dataset.theme).toBe('light')
    expect(barColour).toBe(THEME_COLOURS.light)
  })
})
