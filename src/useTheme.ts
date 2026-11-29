import { useSyncExternalStore } from 'react'
import { applyTheme, otherTheme, readTheme, saveTheme, type Theme } from './theme'

/** The browser's storage, or one that keeps nothing when even reaching for it is refused. */
function browserStore(): Pick<Storage, 'getItem' | 'setItem'> {
  try {
    return window.localStorage
  } catch {
    return { getItem: () => null, setItem: () => undefined }
  }
}

const listeners = new Set<() => void>()
const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
const current = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')

/** Puts the remembered theme on the page, once, as the app starts. */
export const startTheme = (): void => applyTheme(document, readTheme(browserStore()))

/** The theme in use, and the switch to the other one. Every place that shows the switch stays in step. */
export function useTheme(): { theme: Theme; change: () => void } {
  const theme = useSyncExternalStore(subscribe, current)
  return {
    theme,
    change: () => {
      const next = otherTheme(current())
      applyTheme(document, next)
      saveTheme(browserStore(), next)
      listeners.forEach((listener) => listener())
    },
  }
}
