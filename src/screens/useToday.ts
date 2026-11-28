import { useEffect, useState } from 'react'
import { localToday } from '../share/dates'
import { watchDay } from '../share/dayWatch'

/** Today's date, kept current while the screen is open. Telling React the same date again changes nothing. */
export function useToday(): string {
  const [today, setToday] = useState(() => localToday())
  useEffect(() => watchDay(document, setToday), [])
  return today
}
