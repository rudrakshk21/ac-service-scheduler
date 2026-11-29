import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { dayLabel, daysWithVisits } from '../../demo/viewModel'
import { dayNumber } from '../../engine/calendar'
import { formatNumber, localeCode, t, tn, type PluralKey } from '../../i18n'
import { intlLocale } from '../../i18n/locales'
import { starterSite } from '../../intake/site/starter'
import { isoOf } from '../../share/dates'
import { watchDay } from '../../share/dayWatch'
import { plannedRoutes, type RoutePack } from '../../share/routePack'
import { openIndexedStore } from '../../workspace/db'
import { useWorkspace } from '../../workspace/useWorkspace'
import { saveBackupFile } from '../files'
import { Icon, type IconName } from '../Icon'
import { baseAdvice, prepare } from '../plan/planData'
import { setBase } from '../setup/setupActions'
import { usePlan, type SwitchNote } from '../plan/usePlan'
import { askForDay, askForDemo, askForPart, askForRoute, askForSection, askForState } from '../requests'
import { longDate } from '../route/format'
import { loadPacks } from '../route/packStore'
import { useToday } from '../useToday'
import { dayState } from './dayState'
import { attention, greetingFor, initials, isNewcomer, latestReports, peopleOrder, routeToShow, setupSteps, technicianDay, toSend, type Attention, type StepId, type TechDay } from './homeData'
import './home.css'

/** How many attention items, and how many technicians, are shown before the rest are asked for. */
const ITEMS_SHOWN = 3
const PEOPLE_SHOWN = 8

/** The route files kept on this device (a technician's phone), or none. */
function useDevicePacks(): RoutePack[] {
  const [packs, setPacks] = useState<RoutePack[]>([])
  useEffect(() => {
    let live = true
    openIndexedStore().then(loadPacks).then((list) => { if (live) setPacks(list) }, () => undefined)
    return () => { live = false }
  }, [])
  return packs
}

interface TileProps {
  tone: 'blue' | 'teal' | 'amber' | 'violet'
  icon: IconName
  title: string
  note: string
  href: string
  onClick?: () => void
}

/** One of the big choices: a picture, what it does, and where things stand. */
function Tile({ tone, icon, title, note, href, onClick }: TileProps) {
  return (
    <a className={`tile tile-${tone}`} href={href} onClick={onClick}>
      <span className="tile-icon"><Icon name={icon} /></span>
      <span className="tile-text">
        <b className="tile-title">{title}</b>
        <span className="tile-note">{note}</span>
      </span>
      <span className="tile-go"><Icon name="forward" /></span>
    </a>
  )
}

/**
 * Home: a greeting and four big choices, each saying where things stand; what needs attention; and the technicians of the
 * next working day. A device with a technician's route files shows the route first; a centre with no data yet is shown
 * the first steps.
 */
export default function HomeScreen() {
  const { workspace, update } = useWorkspace()
  const today = useToday()
  const [hour, setHour] = useState(() => new Date().getHours())
  // The greeting follows the clock like the date does.
  useEffect(() => watchDay(document, () => setHour(new Date().getHours())), [])
  const newcomer = isNewcomer(workspace)
  const prepared = useMemo(() => prepare(workspace, today), [workspace, today])
  const noteRef = useRef<SwitchNote | null>(null)
  const { input, result, error } = usePlan(!newcomer && prepared.ok ? prepared.input : null, noteRef)
  const advice = useMemo(() => baseAdvice(workspace), [workspace])
  const route = routeToShow(useDevicePacks(), today)
  const named = workspace.site.name !== starterSite().name
  const date = new Intl.DateTimeFormat(intlLocale(localeCode()), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${today}T00:00:00Z`))

  const items = newcomer
    ? []
    : attention(workspace, { notPlanned: result?.unscheduled.length ?? 0, noPlace: prepared.ok ? prepared.left.noPlace : 0, baseFar: advice !== null }, today)
  const moveBase = (): void => {
    if (advice === null) return
    update((w) => {
      const outcome = setBase(w, advice.lat, advice.lon)
      return outcome.ok ? outcome.workspace : w
    })
  }
  /** The plan is still being worked out, so it is not yet known whether it leaves a case out: no "all is well" before that. */
  const planning = prepared.ok && error === null && (input === null || result === null)

  return (
    <section className="home">
      <header>
        <h1 className="screen-title" tabIndex={-1}>{t(`home.greeting.${greetingFor(hour)}`)}</h1>
        <p className="screen-lede">{named ? t('home.ask', { site: workspace.site.name, date }) : t('home.askNoSite', { date })}</p>
      </header>

      {route !== null && (
        <Tile
          tone="teal"
          icon="route"
          title={route.past ? t('home.route.past') : t('home.route.title')}
          note={t('home.route.line', { name: route.pack.technician, date: longDate(route.pack.date), visits: tn('plan.visits', route.pack.stops.length) })}
          href="#/route"
          onClick={() => askForRoute(`${route.pack.technician}|${route.pack.date}`)}
        />
      )}

      {newcomer ? (
        <FirstSteps technician={route !== null && workspace.technicians.length === 0 && workspace.cases.length === 0}>
          <ol className="start-steps">
            {setupSteps(workspace).map((step, i) => (
              <li key={step.id}>
                <a className={`start-step tile-${STEP_TONE[step.id]}`} href={step.href} data-done={step.done} data-current={step.current}>
                  <span className="start-mark">{step.done ? <Icon name="check" /> : <span aria-hidden="true">{formatNumber(i + 1)}</span>}</span>
                  <span className="tile-text">
                    <b className="tile-title">{t(`home.step.${step.id}.title`)}{step.done && <span className="visually-hidden"> ({t('home.step.done')})</span>}</b>
                    <span className="tile-note">{t(`home.step.${step.id}.text`)}</span>
                  </span>
                  <span className="tile-go"><Icon name="forward" /></span>
                </a>
              </li>
            ))}
          </ol>
          <div className="row">
            <a className="btn" href="#/route">{t('home.haveRoute')}</a>
            <a className="btn" href="#/plan" onClick={askForDemo}>{t('home.demo')}</a>
          </div>
        </FirstSteps>
      ) : (
        centre()
      )}
    </section>
  )

  /**
   * The choices, the attention list and the technicians, for a centre with its data in place. Drawn by a plain function,
   * not a component of its own: a component made inside another would start afresh, and forget, at every change.
   */
  function centre() {
    const first = result === null ? undefined : daysWithVisits(result)[0]
    const iso = first === undefined ? undefined : isoOf(first.day)
    const isToday = first !== undefined && first.day === dayNumber(today)
    const dayName = first === undefined ? '' : `${dayLabel(first.day).weekday} ${dayLabel(first.day).date}`
    const rows = input === null || result === null || first === undefined || iso === undefined ? [] : technicianDay(plannedRoutes(input, result, first.day), workspace.reports, workspace.sentRoutes, iso)
    const left = toSend(rows)
    const reported = rows.filter((r) => r.reported > 0).length
    const latest = latestReports(workspace.reports)
    const waiting = planning ? t('plan.planning') : t('home.tile.none')
    /** Opens the plan on that day: at its top, or at the tab and part that deal with the thing. */
    const open = (part?: 'plan-share' | 'plan-reports') => () => {
      if (first !== undefined) askForDay(first.day)
      if (part !== undefined) askForPart(part)
    }

    return (
      <>
        <ul className="tiles">
          <li>
            <Tile tone="blue" icon="plan" title={t('home.tile.plan')} href="#/plan" onClick={open()}
              note={first === undefined ? (!prepared.ok ? prepared.title : waiting) : result?.scheduled.length === 0 ? t('home.tile.plan.none') : isToday ? t('home.tile.plan.today', { visits: tn('plan.visits', first.visits) }) : t('home.tile.plan.day', { visits: tn('plan.visits', first.visits), day: dayName })} />
          </li>
          <li>
            <Tile tone="teal" icon="send" title={t('home.tile.send')} href="#/plan" onClick={open('plan-share')}
              note={rows.length === 0 ? waiting : left === 0 ? t('home.tile.send.done') : tn('home.tile.send.left', left)} />
          </li>
          <li>
            <Tile tone="amber" icon="report" title={t('home.tile.reports')} href="#/plan" onClick={open('plan-reports')}
              note={reported > 0 ? t('home.tile.reports.some', { reported: formatNumber(reported), total: formatNumber(rows.length) }) : latest !== null ? t('home.tile.reports.latest', { date: longDate(latest.date) }) : t('home.tile.reports.none')} />
          </li>
          <li>
            <Tile tone="violet" icon="add" title={t('home.tile.cases')} href="#/import" note={t('home.tile.cases.note')} />
          </li>
        </ul>

        {error !== null && <p className="alert" role="alert">{t('plan.error', { error })}</p>}

        <AttentionBox items={items} planning={planning} onBackup={() => saveBackupFile(workspace, update)} onMoveBase={moveBase} />

        {rows.length > 0 && first !== undefined && (
          <People rows={rows} title={isToday ? t('home.people.today') : t('home.people.day', { day: dayName })} onMore={open('plan-share')} />
        )}
      </>
    )
  }
}

const STEP_TONE: Record<StepId, 'blue' | 'violet' | 'teal'> = { technicians: 'blue', cases: 'violet', plan: 'teal' }

/** The first steps of a centre. On a technician's phone (a route file and nothing else) they are folded away. */
function FirstSteps({ technician, children }: { technician: boolean; children: ReactNode }) {
  if (technician) {
    return (
      <details className="start start-folded">
        <summary>{t('home.planning')}</summary>
        {children}
      </details>
    )
  }
  return (
    <section className="start" aria-labelledby="home-start">
      <h2 id="home-start">{t('home.start')}</h2>
      {children}
    </section>
  )
}

/** What exists and wants a look, the most pressing first; or that nothing does. */
function AttentionBox({ items, planning, onBackup, onMoveBase }: { items: Attention[]; planning: boolean; onBackup: () => void; onMoveBase: () => void }) {
  const [all, setAll] = useState(false)
  if (items.length === 0) {
    return planning ? <p className="muted">{t('plan.planning')}</p> : <p className="all-well"><Icon name="check" /> {t('home.attention.none')}</p>
  }
  const shown = all ? items : items.slice(0, ITEMS_SHOWN)
  return (
    <section className="attention-box" aria-labelledby="home-attention">
      <h2 id="home-attention">{t('home.attention')}</h2>
      <ul className="attention">
        {shown.map((item) => <AttentionRow key={item.id} item={item} onBackup={onBackup} onMoveBase={onMoveBase} />)}
      </ul>
      {items.length > ITEMS_SHOWN && (
        <button type="button" className="btn attention-more" aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? t('home.attention.fewer') : tn('home.attention.more', items.length - ITEMS_SHOWN)}
        </button>
      )}
    </section>
  )
}

function AttentionRow({ item, onBackup, onMoveBase }: { item: Attention; onBackup: () => void; onMoveBase: () => void }) {
  const text = item.id === 'baseFar' ? t('home.attn.baseFar') : tn(`home.attn.${item.id}` as PluralKey, item.count)
  const body = (
    <>
      <span className="attention-icon"><Icon name={item.tone === 'act' ? 'alert' : 'info'} /></span>
      <span>{text}</span>
    </>
  )
  const state = item.id === 'review' ? 'review' : item.id === 'hold' ? 'hold' : null
  return (
    <li data-tone={item.tone}>
      {item.href === null ? (
        // Dealt with here: one press, no other screen.
        <div>
          {body}
          {item.id === 'baseFar' ? (
            <button type="button" className="btn btn-primary" onClick={onMoveBase}>{t('plan.baseMiddle')}</button>
          ) : (
            <button type="button" className="btn" onClick={onBackup}>{t('home.attn.saveBackup')}</button>
          )}
        </div>
      ) : (
        <a
          href={item.href}
          onClick={() => {
            if (state !== null) askForState(state)
            if (item.part !== undefined) askForPart(item.part)
            if (item.section !== undefined) askForSection(item.section)
          }}
        >
          {body}
          <Icon name="forward" />
        </a>
      )}
    </li>
  )
}

/** The technicians of the day: a dot for each visit, and one line saying what is known. */
function People({ rows, title, onMore }: { rows: TechDay[]; title: string; onMore: () => void }) {
  return (
    <section className="card people" aria-labelledby="home-people">
      <h2 id="home-people">{title}</h2>
      <p className="muted small">{t('home.people.from')}</p>
      <ul>
        {peopleOrder(rows).slice(0, PEOPLE_SHOWN).map(({ row: r, place }) => (
          <li key={r.technician}>
            <span className={`av av-${place % 8}`} aria-hidden="true">{initials(r.technician)}</span>
            <b>{r.technician}</b>
            {/* The line beside it says the same in words. */}
            <span className="dots" aria-hidden="true">{r.visits.slice(0, 10).map((v, n) => <i key={n} className={v ?? 'open'} />)}</span>
            <span className="people-state muted">{dayState(r).text}</span>
          </li>
        ))}
      </ul>
      {rows.length > PEOPLE_SHOWN && <p><a href="#/plan" onClick={onMore}>{tn('home.people.more' as PluralKey, rows.length - PEOPLE_SHOWN)}</a></p>}
    </section>
  )
}
