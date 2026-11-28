/** The parts of the long plan screen that can be gone to, by the id of their element. */
export type PlanPart = 'plan-board' | 'day-map' | 'plan-share' | 'plan-reports' | 'plan-left-out'

/** Brings a part of the screen into view and puts the keyboard at its start. */
export function goToPart(part: PlanPart): void {
  const element = document.getElementById(part)
  element?.scrollIntoView({ block: 'start' })
  element?.focus({ preventScroll: true })
}
