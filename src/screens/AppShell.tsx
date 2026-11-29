import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { t } from '../i18n'
import { LanguageSelect } from '../i18n/LanguageSelect'
import { useWorkspace } from '../workspace/useWorkspace'
import { BackupNotice } from './BackupNotice'
import { BrandMark, Icon } from './Icon'
import { RetentionNotice } from './RetentionNotice'
import { hashFor, TABS, tabFromHash, type Tab } from './nav'
import { ThemeToggle } from './ThemeToggle'
import { UpdateBanner } from './UpdateBanner'
import './shell.css'

const Home = lazy(() => import('./home/HomeScreen'))
const Plan = lazy(() => import('./plan/PlanScreen'))
const SetupScreen = lazy(() => import('./setup/SetupScreen'))
const ImportScreen = lazy(() => import('./import/ImportScreen'))
const DataScreen = lazy(() => import('./data/DataScreen'))
const RouteScreen = lazy(() => import('./route/RouteScreen'))

function Screen({ tab }: { tab: Tab }) {
  if (tab === 'home') return <Home />
  if (tab === 'plan') return <Plan />
  if (tab === 'data') return <DataScreen />
  if (tab === 'import') return <ImportScreen />
  if (tab === 'route') return <RouteScreen />
  return <SetupScreen />
}

export function AppShell() {
  const { status, message } = useWorkspace()
  const [tab, setTab] = useState<Tab>(() => tabFromHash(window.location.hash))
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)

  useEffect(() => {
    const onHash = () => setTab(tabFromHash(window.location.hash))
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // After a change of screen, start at its top and move focus there, so keyboard and screen-reader users start with it.
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    window.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [tab])

  return (
    <div className="shell">
      {/* A button, not a link to #main: the address bar's # part is how the screens are chosen. */}
      <button type="button" className="btn btn-primary skip-link" onClick={() => main.current?.focus()}>
        {t('nav.skip')}
      </button>
      <header className="shell-top">
        <a className="brand" href={hashFor('home')}>
          <BrandMark />
          <span>{t('app.name')}</span>
        </a>
        <div className="shell-tools">
          <LanguageSelect />
          <ThemeToggle compact />
          <a className="icon-link gear-link" href={hashFor('setup')} aria-label={t('nav.setup')} aria-current={tab === 'setup' ? 'page' : undefined}>
            <Icon name="setup" />
          </a>
        </div>
      </header>
      <div className="banners">
        {status === 'memory' && message !== null && (
          <p className="banner" role="status">
            {message}
          </p>
        )}
        <UpdateBanner />
        {/* Home lists a backup that is due among the things that need attention. */}
        {tab !== 'home' && <BackupNotice />}
        <RetentionNotice />
      </div>
      <nav className="shell-nav" aria-label={t('nav.main')}>
        {/* On a wide screen the name lives in the rail (the one in the header is hidden there, and this one on a phone). */}
        <a className="brand rail-brand" href={hashFor('home')}>
          <BrandMark />
          <span>{t('app.name')}</span>
        </a>
        <ul>
          {TABS.map((item) => (
            <li key={item.id} className={item.place === undefined ? undefined : `nav-${item.place}`}>
              <a href={hashFor(item.id)} aria-current={item.id === tab ? 'page' : undefined}>
                <span className="nav-icon"><Icon name={item.icon} /></span>
                <span>{t(item.labelKey)}</span>
              </a>
            </li>
          ))}
        </ul>
        {/* On a wide screen there is no top bar: the language and the light or dark switch are at the foot of the rail. */}
        <div className="rail-extras">
          <ThemeToggle />
          <LanguageSelect />
        </div>
      </nav>
      <main className="shell-main" ref={main} tabIndex={-1}>
        <Suspense fallback={<p className="screen muted">{t('common.loading')}</p>}>
          <Screen tab={tab} />
        </Suspense>
      </main>
    </div>
  )
}
