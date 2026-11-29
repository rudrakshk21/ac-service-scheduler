/**
 * Light or dark. Light unless the person has chosen dark; the choice is a convenience of this browser. `public/theme.js`
 * sets a chosen dark theme before the first paint, with the same key.
 */
export type Theme = 'light' | 'dark'

const KEY = 'theme'

/** The colour of the browser's bar around the page: the header's. */
export const THEME_COLOURS: Record<Theme, string> = { light: '#ffffff', dark: '#181c25' }

type Store = Pick<Storage, 'getItem' | 'setItem'>

interface Page {
  documentElement: { dataset: DOMStringMap | Record<string, string> }
  querySelector(selector: string): { setAttribute(name: string, value: string): void } | null
}

export function readTheme(store: Store): Theme {
  try {
    return store.getItem(KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export function saveTheme(store: Store, theme: Theme): void {
  try {
    store.setItem(KEY, theme)
  } catch {
    // Refused storage: the choice lasts until the page is loaded again.
  }
}

export const otherTheme = (theme: Theme): Theme => (theme === 'dark' ? 'light' : 'dark')

export function applyTheme(page: Page, theme: Theme): void {
  page.documentElement.dataset.theme = theme
  page.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOURS[theme])
}
