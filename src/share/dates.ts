import { weekday } from '../engine/calendar'
import { t, type MessageKey } from '../i18n'

/** `YYYY-MM-DD` for a day number (days since 1970-01-01). */
export const isoOf = (day: number): string => new Date(day * 86_400_000).toISOString().slice(0, 10)

/**
 * Today's date where the person is, `YYYY-MM-DD`. The date inside an ISO time is not it: that is the date in Greenwich,
 * still yesterday early in the morning in India and already tomorrow in the evening in the Americas.
 */
export const localToday = (now: Date = new Date()): string =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

/** The name of the weekday of a day number, in the language in use. */
export const weekdayName = (day: number): string => t(`weekday.${weekday(day)}` as MessageKey)
