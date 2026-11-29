import type { KeyboardEvent } from 'react'
import { t } from '../../i18n'
import { PANEL_ID, PLAN_TABS, tabAfterKey, tabId, type PlanTab } from './planParts'

/** The four tabs of the plan, kept in reach while it scrolls. One is a stop of the Tab key; the arrows move between them. */
export function PlanTabs({ chosen, onChoose }: { chosen: PlanTab; onChoose: (tab: PlanTab) => void }) {
  const keys = (e: KeyboardEvent): void => {
    const next = tabAfterKey(chosen, e.key, document.documentElement.dir === 'rtl')
    if (next === null) return
    e.preventDefault()
    onChoose(next)
    document.getElementById(tabId(next))?.focus()
  }
  return (
    <div className="plan-tabs no-print" role="tablist" aria-label={t('plan.tabs.aria')} onKeyDown={keys}>
      {PLAN_TABS.map((tab) => (
        <button key={tab} id={tabId(tab)} type="button" role="tab" aria-selected={tab === chosen} aria-controls={PANEL_ID} tabIndex={tab === chosen ? 0 : -1} onClick={() => onChoose(tab)}>
          {t(`plan.tab.${tab}`)}
        </button>
      ))}
    </div>
  )
}
