import { localToday } from './dates'

/** How often an open page looks at the date. */
const LOOK_EVERY_MS = 60_000

/**
 * Tells `tell` today's date again and again: when the page comes back into view (an app on a phone is resumed the next
 * morning, not loaded again) and every minute (a computer left open). Returns the way to stop.
 */
export function watchDay(page: EventTarget, tell: (today: string) => void): () => void {
  const look = (): void => tell(localToday())
  page.addEventListener('visibilitychange', look)
  const timer = setInterval(look, LOOK_EVERY_MS)
  return () => {
    page.removeEventListener('visibilitychange', look)
    clearInterval(timer)
  }
}
