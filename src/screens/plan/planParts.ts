/** The plan screen shows one of four tabs; its parts can be gone to by the id of their element. */
export const PLAN_TABS = ['timetable', 'map', 'send', 'reports'] as const
export type PlanTab = (typeof PLAN_TABS)[number]

export type PlanPart = 'plan-board' | 'day-map' | 'plan-share' | 'plan-reports' | 'plan-left-out'

const TAB_OF: Record<PlanPart, PlanTab> = { 'plan-board': 'timetable', 'plan-left-out': 'timetable', 'day-map': 'map', 'plan-share': 'send', 'plan-reports': 'reports' }

export const tabId = (tab: PlanTab): string => `plan-tab-${tab}`
/** The one panel that shows the chosen tab. */
export const PANEL_ID = 'plan-panel'

export const tabOfPart = (part: PlanPart): PlanTab => TAB_OF[part]

/** The tab a key of the tab list goes to, or null for a key that does not move. Arrows follow the reading direction. */
export function tabAfterKey(tab: PlanTab, key: string, rtl: boolean): PlanTab | null {
  if (key === 'Home') return PLAN_TABS[0]
  if (key === 'End') return PLAN_TABS[PLAN_TABS.length - 1]
  if (key !== 'ArrowLeft' && key !== 'ArrowRight') return null
  const step = (key === 'ArrowRight') === rtl ? -1 : 1
  return PLAN_TABS[(PLAN_TABS.indexOf(tab) + step + PLAN_TABS.length) % PLAN_TABS.length]
}

/** Brings a part of the screen into view and puts the keyboard at its start. */
export function goToPart(part: PlanPart): void {
  const element = document.getElementById(part)
  element?.scrollIntoView({ block: 'start' })
  element?.focus({ preventScroll: true })
}
