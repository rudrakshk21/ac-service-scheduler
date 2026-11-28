import { lazy, Suspense, useMemo } from 'react'
import type { PlanInput, PlanResult } from '../../engine'
import { dayLabel } from '../../demo/viewModel'
import { t } from '../../i18n'
import { dayLayers } from '../../map/layers'

const MapCanvas = lazy(() => import('../../map/MapCanvas'))

interface Props {
  input: PlanInput
  result: PlanResult
  day: number
  /** The route the map shows (a technician's place in the list, as text), or null for the first one. */
  chosen: string | null
  onChoose: (key: string) => void
}

/** The routes of the chosen day on a map. The map code loads when this is first shown. */
export function DayMap({ input, result, day, chosen, onChoose }: Props) {
  const data = useMemo(() => dayLayers(input, result, day), [input, result, day])
  const label = dayLabel(day)
  const name = `${label.weekday} ${label.date}`
  return (
    <section id="day-map" tabIndex={-1} className="stack-tight" aria-label={t('map.day.aria')} style={{ marginTop: 24 }}>
      <h2 className="step-heading">{t('map.day.heading', { day: name })}</h2>
      <Suspense fallback={<p className="muted">{t('map.loading')}</p>}>
        <MapCanvas data={data} title={name} chosen={chosen} onChoose={onChoose} />
      </Suspense>
    </section>
  )
}
