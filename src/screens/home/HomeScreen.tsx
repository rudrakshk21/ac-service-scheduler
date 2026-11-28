import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { dayAxis, dayLabel, daysWithVisits, lanesForDay } from '../../demo/viewModel'
import { formatNumber, localeCode, t, tn, type PluralKey } from '../../i18n'
import { intlLocale } from '../../i18n/locales'
import { starterSite } from '../../intake/site/starter'
import type { PlanInput, PlanResult } from '../../engine'
import { localToday } from '../../share/dates'
import type { RoutePack } from '../../share/routePack'
import { openIndexedStore } from '../../workspace/db'
import { useWorkspace } from '../../workspace/useWorkspace'
import { countsByState, STATE_ORDER, stateLabel } from '../data/dataView'
import { saveBackupFile } from '../files'
import { Icon } from '../Icon'
import { baseAdvice, prepare } from '../plan/planData'
import { usePlan, type SwitchNote } from '../plan/usePlan'
import { askForDay, askForDemo, askForPart, askForRoute, askForState } from '../requests'
import { longDate } from '../route/format'
import { loadPacks } from '../route/packStore'
import { attention, isNewcomer, latestReports, routeToShow, setupSteps, splitLanes, type Attention } from './homeData'
import './home.css'

const oneDecimal = (n: number): string => formatNumber(n, { maximumFractionDigits: 1 })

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

/**
 * Home: where things stand and what to do next. The next working day drawn as the dispatch board in miniature, what needs
 * attention, and the state of the cases. A device with a technician's route files shows the route first; a centre with no
 * data yet is shown the first steps.
 */
export default function HomeScreen() {
  const { workspace, update } = useWorkspace()
  const [today] = useState(() => localToday())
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
  const latest = latestReports(workspace.reports)
  const counts = countsByState(workspace.cases)
  const toDo = items.filter((i) => i.tone === 'act').length
  /** The plan is still being worked out, so it is not yet known whether it leaves a case out: no "all is well" before that. */
  const planning = prepared.ok && error === null && (input === null || result === null)
  const showAttention = (): void => {
    const panel = document.getElementById('home-attention-panel')
    panel?.scrollIntoView({ block: 'start' })
    panel?.focus({ preventScroll: true })
  }

  return (
    <section className="home">
      <header>
        <h1 className="screen-title" tabIndex={-1}>{t('home.title')}</h1>
        <p className="screen-lede">{named ? t('home.lede', { site: workspace.site.name, date }) : date}</p>
      </header>

      {route !== null && (
        <article className="route-card" aria-labelledby="home-route">
          <span className="route-card-icon"><Icon name="route" /></span>
          <div className="route-card-text">
            <h2 id="home-route">{route.past ? t('home.route.past') : t('home.route.title')}</h2>
            <p>{t('home.route.line', { name: route.pack.technician, date: longDate(route.pack.date), visits: tn('plan.visits', route.pack.stops.length) })}</p>
          </div>
          <a className="btn btn-primary" href="#/route" onClick={() => askForRoute(`${route.pack.technician}|${route.pack.date}`)}>{t('home.route.open')}</a>
        </article>
      )}

      {newcomer ? (
        <FirstSteps technician={route !== null && workspace.technicians.length === 0 && workspace.cases.length === 0}>
          <ol className="start-steps">
            {setupSteps(workspace).map((step, i) => (
              <li key={step.id} data-done={step.done} data-current={step.current}>
                <span className="start-mark">{step.done ? <Icon name="check" /> : <span aria-hidden="true">{formatNumber(i + 1)}</span>}</span>
                <div>
                  <h3>{t(`home.step.${step.id}.title`)}{step.done && <span className="visually-hidden"> ({t('home.step.done')})</span>}</h3>
                  <p className="muted">{t(`home.step.${step.id}.text`)}</p>
                </div>
                {step.current && <a className="btn btn-primary" href={step.href}>{t(`home.step.${step.id}.action`)}</a>}
              </li>
            ))}
          </ol>
          <div className="row">
            <a className="btn" href="#/route">{t('home.haveRoute')}</a>
            <a className="btn" href="#/plan" onClick={askForDemo}>{t('home.demo')}</a>
          </div>
        </FirstSteps>
      ) : (
        <div className="home-grid">
          {/* On a narrow screen the list of what needs attention is below the day; this brings it into reach. */}
          {toDo > 0 && (
            <button type="button" className="attention-jump" onClick={showAttention}>
              <Icon name="alert" />
              <span>{tn('home.toDo', toDo)}</span>
              <Icon name="forward" />
            </button>
          )}
          <div className="home-main">
            {!prepared.ok ? (
              <article className="day-card">
                <h2>{prepared.title}</h2>
                <p>{prepared.text}</p>
                <p><a className="btn btn-primary" href={prepared.action.href}>{prepared.action.label}</a></p>
              </article>
            ) : error !== null ? (
              <p className="alert" role="alert">{t('plan.error', { error })}</p>
            ) : input === null || result === null ? (
              <article className="day-card"><p className="muted" role="status">{t('plan.planning')}</p></article>
            ) : (
              <NextDay input={input} result={result} />
            )}
          </div>

          <div className="home-side">
            <section id="home-attention-panel" tabIndex={-1} className="card home-panel" aria-labelledby="home-attention">
              <h2 id="home-attention">{t('home.attention')}</h2>
              {items.length > 0 ? (
                <ul className="attention">
                  {items.map((item) => <AttentionRow key={item.id} item={item} onBackup={() => saveBackupFile(workspace, update)} />)}
                </ul>
              ) : planning ? (
                <p className="muted">{t('plan.planning')}</p>
              ) : (
                <p className="all-well"><Icon name="check" /> {t('home.attention.none')}</p>
              )}
            </section>

            {latest !== null && (
              <section className="card home-panel" aria-labelledby="home-reports">
                <h2 id="home-reports">{t('home.reports', { date: longDate(latest.date) })}</h2>
                <p>{t('home.reports.line', { done: formatNumber(latest.done), partly: formatNumber(latest.partly), notDone: formatNumber(latest.notDone) })}</p>
                <p><a href="#/plan" onClick={() => askForPart('plan-reports')}>{t('home.reports.open')}</a></p>
              </section>
            )}

            <section className="card home-panel" aria-labelledby="home-cases">
              <h2 id="home-cases">{t('home.cases', { n: formatNumber(workspace.cases.length) })}</h2>
              <ul className="case-states">
                {STATE_ORDER.filter((s) => counts[s] > 0).map((s) => (
                  <li key={s}>
                    <a href="#/data" onClick={() => askForState(s)}>
                      <span>{stateLabel(s)}</span>
                      <b>{formatNumber(counts[s])}</b>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}
    </section>
  )
}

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

/** The next working day: how many visits, who works, and the day drawn with one thin line for each technician. */
function NextDay({ input, result }: { input: PlanInput; result: PlanResult }) {
  const days = daysWithVisits(result)
  const first = days[0]
  if (first === undefined) {
    return (
      <article className="day-card">
        <p>{t('home.nothing')}</p>
        <p><a className="btn btn-primary" href="#/plan">{t('home.openPlan')}</a></p>
      </article>
    )
  }
  const lanes = lanesForDay(input, result, first.day)
  const axis = dayAxis(input, lanes)
  const { shown, more } = splitLanes(lanes)
  const busy = shown.length + more
  const drive = lanes.reduce((sum, l) => sum + l.travelMin, 0) / 60
  const onSite = lanes.reduce((sum, l) => sum + l.serviceMin, 0) / 60
  const pct = (minute: number): number => ((minute - axis.startMin) / (axis.endMin - axis.startMin)) * 100
  const types = [...new Set(lanes.flatMap((l) => l.stops.map((s) => s.workType)))].sort((a, b) => a - b)
  const hour = (minute: number): string => String(Math.floor(minute / 60)).padStart(2, '0')

  return (
    <>
      <article className="day-card" aria-labelledby="home-day">
        <div>
          <p className="muted">{t('home.next')}</p>
          <h2 id="home-day">{dayLabel(first.day).weekday} {dayLabel(first.day).date}</h2>
        </div>
        <div className="day-card-head">
          <div>
            <p className="day-figure">{tn('plan.visits', first.visits)}</p>
            <p className="muted">{t('home.dayFacts', { used: formatNumber(busy), total: formatNumber(input.technicians.length), drive: oneDecimal(drive), onsite: oneDecimal(onSite) })}</p>
          </div>
          <a className="btn btn-primary" href="#/plan" onClick={() => askForDay(first.day)}>{t('home.openPlan')}</a>
        </div>

        {/* Time runs the way the board's does: with the reading direction. */}
        <div className="strip">
          <div className="strip-axis" aria-hidden="true"><span>{hour(axis.startMin)}</span><span>{hour((axis.startMin + axis.endMin) / 2)}</span><span>{hour(axis.endMin)}</span></div>
          <ul aria-label={t('home.strip.aria')}>
            {shown.map((lane) => (
              <li key={lane.tech}>
                <span className="strip-name" aria-hidden="true">{lane.name}</span>
                <span className="strip-bar" role="img" aria-label={t('home.lane.aria', { name: lane.name, visits: tn('plan.visits', lane.stops.length) })}>
                  {lane.blocks.filter((b) => b.kind !== 'break').map((b, i) => (
                    <span
                      key={i}
                      className={b.kind === 'work' ? `strip-work w${(b.workType ?? 0) % 6}` : 'strip-travel'}
                      style={{ insetInlineStart: `${pct(b.startMin)}%`, width: `${pct(b.endMin) - pct(b.startMin)}%` }}
                    />
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </div>
        {more > 0 && <p className="small"><a href="#/plan" onClick={() => askForDay(first.day)}>{tn('home.moreTechs' as PluralKey, more)}</a></p>}
        <ul className="strip-legend" aria-label={t('plan.colours')}>
          {types.map((i) => <li key={i}><span className={`strip-swatch w${i % 6}`} aria-hidden="true" />{input.workTypes[i].name}</li>)}
          <li><span className="strip-swatch strip-travel" aria-hidden="true" />{t('plan.driving')}</li>
        </ul>
      </article>

      {days.length > 1 && (
        <section aria-labelledby="home-days">
          <h2 id="home-days" className="home-subtitle">{t('home.days')}</h2>
          <ul className="coming">
            {days.slice(0, 7).map((d) => (
              <li key={d.day}>
                <a href="#/plan" onClick={() => askForDay(d.day)}>
                  <b>{d.weekday}</b>
                  <span className="muted">{d.date}</span>
                  <span>{tn('plan.visits', d.visits)}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

function AttentionRow({ item, onBackup }: { item: Attention; onBackup: () => void }) {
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
        <div>
          {body}
          <button type="button" className="btn" onClick={onBackup}>{t('home.attn.saveBackup')}</button>
        </div>
      ) : (
        <a
          href={item.href}
          onClick={() => {
            if (state !== null) askForState(state)
            if (item.part !== undefined) askForPart(item.part)
          }}
        >
          {body}
          <Icon name="forward" />
        </a>
      )}
    </li>
  )
}
