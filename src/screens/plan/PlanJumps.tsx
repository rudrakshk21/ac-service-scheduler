import { t } from '../../i18n'

const PARTS = [
  { id: 'plan-board', label: 'plan.jump.board' },
  { id: 'day-map', label: 'plan.jump.map' },
  { id: 'plan-share', label: 'plan.jump.share' },
  { id: 'plan-reports', label: 'plan.jump.reports' },
] as const

/** Brings a part of the long plan screen into view and puts the keyboard at its start. */
function jump(id: string): void {
  const part = document.getElementById(id)
  part?.scrollIntoView({ block: 'start' })
  part?.focus({ preventScroll: true })
}

/** Buttons that stay in reach while the plan scrolls. They are buttons, not links: the address's # chooses the screen. */
export function PlanJumps() {
  return (
    <nav className="plan-jumps no-print" aria-label={t('plan.jump.aria')}>
      {PARTS.map((p) => (
        <button key={p.id} type="button" className="plan-jump" onClick={() => jump(p.id)}>{t(p.label)}</button>
      ))}
    </nav>
  )
}
