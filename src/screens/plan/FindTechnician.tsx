import { startTransition, useState } from 'react'
import { t } from '../../i18n'

interface Props {
  /** What was searched for when the box appears (it keeps what the screen already has). */
  initial: string
  /** What came of the search, in words; empty when nothing is typed. */
  note: string
  onSearch: (text: string) => void
}

/**
 * The box that finds a technician on a busy day. The box keeps its own text and tells the screen as a transition: with
 * hundreds of technicians the lists take a moment to redraw, and the typing must not wait for them.
 */
export function FindTechnician({ initial, note, onSearch }: Props) {
  const [text, setText] = useState(initial)
  return (
    <div className="find stack-tight no-print">
      <label className="field">
        <span className="label">{t('plan.find.label')}</span>
        <input
          type="search"
          autoComplete="off"
          value={text}
          onChange={(e) => {
            const next = e.target.value
            setText(next)
            startTransition(() => onSearch(next))
          }}
        />
      </label>
      <p className="muted small" role="status" aria-live="polite">{note}</p>
    </div>
  )
}
