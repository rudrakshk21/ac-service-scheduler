/**
 * What one screen asks of the next: which day the plan should open on, which cases the list should show. Kept in memory.
 * The next screen reads it as it starts and forgets it once it is shown, so going back later starts as usual. (Reading
 * and forgetting are apart because React may build a screen's first state twice.)
 */
import type { StoredState } from '../intake/import/merge'

let day: number | null = null
let state: StoredState | null = null
let demo = false
let route: string | null = null

export const askForDay = (d: number): void => {
  day = d
}
export const askedDay = (): number | null => day
export const forgetAskedDay = (): void => {
  day = null
}
export const askForDemo = (): void => {
  demo = true
}
export const askedDemo = (): boolean => demo
export const forgetAskedDemo = (): void => {
  demo = false
}
/** A route file, by `technician|date`. */
export const askForRoute = (key: string): void => {
  route = key
}
export const askedRoute = (): string | null => route
export const forgetAskedRoute = (): void => {
  route = null
}
export const askForState = (s: StoredState): void => {
  state = s
}
export const askedState = (): StoredState | null => state
export const forgetAskedState = (): void => {
  state = null
}
