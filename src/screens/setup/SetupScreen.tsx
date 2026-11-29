import { useEffect, useRef, useState } from 'react'
import { t } from '../../i18n'
import { askedSection, forgetAskedSection, watchSection } from '../requests'
import { LevelsSection, SkillsSection, WorkTypesSection } from './CatalogueSection'
import { DataSection } from './DataSection'
import { HolidaysSection } from './HolidaysSection'
import { PlacesSection } from './PlacesSection'
import { SETUP_SECTIONS, type SetupSection } from './sections'
import { RulesSection, SiteSection } from './SiteSection'
import { TechniciansSection } from './TechniciansSection'
import '../import/import.css'
import './setup.css'

const SECTIONS: Record<SetupSection, () => React.JSX.Element> = {
  'set-site': SiteSection,
  'set-rules': RulesSection,
  'set-types': WorkTypesSection,
  'set-skills': SkillsSection,
  'set-levels': LevelsSection,
  'set-places': PlacesSection,
  'set-techs': TechniciansSection,
  'set-holidays': HolidaysSection,
  'set-data': DataSection,
}

/** Set-up shows one section at a time; the list beside it (above it on a phone) chooses which. */
export default function SetupScreen() {
  const [chosen, setChosen] = useState<SetupSection>(() => askedSection() ?? 'set-site')
  useEffect(forgetAskedSection, [])
  // Asked for while this screen is open, by the notice about what the retention period removed.
  useEffect(
    () =>
      watchSection(() => {
        const asked = askedSection()
        if (asked !== null) setChosen(asked)
        forgetAskedSection()
      }),
    [],
  )
  const list = useRef<HTMLElement>(null)
  // A section asked for from elsewhere may be out of sight in the phone's row: bring its button in.
  useEffect(() => {
    list.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [])
  const Section = SECTIONS[chosen]
  return (
    <section className="screen stack">
      <div>
        <h1 className="screen-title" tabIndex={-1}>{t('setup.title')}</h1>
        <p className="screen-lede">{t('setup.lede')}</p>
      </div>
      <div className="setup-layout">
        <nav className="setup-nav" ref={list} aria-label={t('setup.jump.aria')}>
          {SETUP_SECTIONS.map(({ id, labelKey }) => (
            <button key={id} type="button" aria-current={id === chosen ? 'true' : undefined} onClick={() => setChosen(id)}>{t(labelKey)}</button>
          ))}
        </nav>
        <div className="setup-panel">
          <Section />
        </div>
      </div>
    </section>
  )
}
