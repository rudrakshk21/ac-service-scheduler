import { useMemo, useState } from 'react'
import type { PlanInput, PlanResult } from '../../engine'
import { dayLabel } from '../../demo/viewModel'
import { t, tn } from '../../i18n'
import { toCsv } from '../../share/csv'
import { buildPack, packFileName, plannedRoutes, routesOfDay, serialisePack, type RoutePack } from '../../share/routePack'
import { shareOrDownload, type ShareOutcome } from '../../share/shareFile'
import { isoOf } from '../../share/dates'
import { buildTables } from '../../share/tables'
import { markRouteSent } from '../../workspace/sent'
import type { Workspace } from '../../workspace/workspace'
import { dayState } from '../home/dayState'
import { technicianDay, toSend } from '../home/homeData'
import { RouteSheet } from '../route/RouteSheet'
import { useToday } from '../useToday'
import '../route/route.css'

const XLSX_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
/** File name stems: fixed, in English letters, so a file name does not depend on the language. */
const FILE_STEM = { schedule: 'schedule', dayRoutes: 'day-routes', notPlanned: 'not-planned', summary: 'summary', changeLog: 'change-log', reports: 'reports' } as const

interface Props {
  workspace: Workspace
  update: (change: (w: Workspace) => Workspace) => void
  input: PlanInput
  caseIds: string[]
  planStart: string
  result: PlanResult
  /** The day chosen on the board, as a day number. */
  day: number
  /** A new plan is being calculated: what is shown is about to change. */
  busy: boolean
  /** Which technicians' routes are listed (the search of the Plan screen); all of them when absent. */
  visible?: (tech: number) => boolean
}

/** Export of the whole plan, and for the chosen day a route sheet or a route pack file per technician. */
export function ShareBar({ workspace, update, input, caseIds, planStart, result, day, busy, visible }: Props) {
  const today = useToday()
  const [sheet, setSheet] = useState<RoutePack | null>(null)
  const [status, setStatus] = useState('')
  const tables = useMemo(() => buildTables(workspace, { input, caseIds, planStart }, result, today), [workspace, input, caseIds, planStart, result, today])
  const all = useMemo(() => routesOfDay(input, result, day), [input, result, day])
  const routes = visible === undefined ? all : all.filter((r) => visible(r.tech))
  const label = dayLabel(day)

  const date = isoOf(day)
  const planned = useMemo(() => plannedRoutes(input, result, day), [input, result, day])
  const rows = technicianDay(planned, workspace.reports, workspace.sentRoutes, date)
  const stateOf = new Map(rows.map((r) => [r.technician, r]))
  /** Nothing is left to send: the route went out as it is, or its report is already in. */
  const settled = (name: string): boolean => {
    const r = stateOf.get(name)
    return r !== undefined && (r.send === 'sent' || r.reported > 0)
  }
  const known = (name: string) => {
    const r = stateOf.get(name)
    return r === undefined ? null : dayState(r)
  }

  const report = (outcome: ShareOutcome, what: string): void => {
    setStatus(outcome === 'shared' ? t('share.shared', { what }) : outcome === 'downloaded' ? t('share.saved', { what }) : '')
  }
  const sendExcel = async (): Promise<void> => {
    try {
      const { toXlsx } = await import('../../share/xlsx')
      report(await shareOrDownload(`plan-${today}.xlsx`, await toXlsx(tables), XLSX_TYPE), t('share.what.excel'))
    } catch (e) {
      setStatus(t('share.excel.failed', { detail: e instanceof Error ? e.message : '' }).trim())
    }
  }
  const sendCsv = async (id: (typeof tables)[number]['id']): Promise<void> => {
    const table = tables.find((x) => x.id === id)
    if (table !== undefined) report(await shareOrDownload(`${FILE_STEM[id]}-${today}.csv`, toCsv(table), 'text/csv'), t('share.what.csv', { table: table.name }))
  }
  const packFor = (tech: number): RoutePack => buildPack(workspace.site.name, input, result, tech, day, new Date().toISOString())
  const sendPack = async (tech: number): Promise<void> => {
    const pack = packFor(tech)
    const name = packFileName(pack)
    // Chrome on Android refuses .json in the share sheet but takes plain text; the Route tab opens either.
    const asText = { fileName: name.replace(/\.json$/i, '.txt'), type: 'text/plain' }
    const outcome = await shareOrDownload(name, serialisePack(pack), 'application/json', asText)
    report(outcome, t('share.what.pack', { name: pack.technician }))
    // A share sheet that was closed sent nothing.
    if (outcome === 'cancelled') return
    const sent = { date: pack.date, technician: pack.technician, caseIds: pack.stops.map((s) => s.caseId), at: new Date().toISOString(), how: outcome === 'shared' ? ('shared' as const) : ('saved' as const) }
    update((w) => markRouteSent(w, sent, today))
  }

  return (
    <section id="plan-share" tabIndex={-1} className="share-panel stack-tight" aria-label={t('share.title')}>
      <h2 className="step-heading">{t('share.title')}</h2>

      <div className="stack-tight">
        <b>{t('share.routesOf', { day: `${label.weekday} ${label.date}` })}</b>
        {rows.some((r) => r.planned) && <p><b>{toSend(rows) === 0 ? t('home.tile.send.done') : tn('home.tile.send.left', toSend(rows))}</b></p>}
        {routes.length === 0 ? (
          <p className="muted">{all.length === 0 ? t('share.nobody') : t('plan.find.noRoutes')}</p>
        ) : (
          <ul className="stack-tight" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {routes.map((r) => (
              <li key={r.tech} className="share-row">
                <span>
                  <b>{r.name}</b> <span className="muted">{tn('share.visits', r.visits)}</span>
                  <span className={`share-state ${known(r.name)?.kind ?? 'none'}`}>{known(r.name)?.text}</span>
                </span>
                <span className="row">
                  <button type="button" className="btn" disabled={busy} onClick={() => setSheet(packFor(r.tech))}>{t('share.sheet')}</button>
                  {/* The one still to be done stands out; a route already sent as it is can be sent again. */}
                  <button type="button" className={settled(r.name) ? 'btn' : 'btn btn-primary'} disabled={busy} onClick={() => void sendPack(r.tech)}>{stateOf.get(r.name)?.send === 'sent' ? t('share.again') : t('share.pack')}</button>
                </span>
              </li>
            ))}
          </ul>
        )}
        <p className="muted small">{t('share.packNote')}</p>
      </div>

      {sheet !== null && <RouteSheet pack={sheet} onClose={() => setSheet(null)} />}

      <div className="stack-tight no-print">
        <b>{t('share.whole')}</b>
        <div className="row">
          <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void sendExcel()}>{t('share.excel')}</button>
        </div>
        <details className="share-csv">
          <summary>{t('share.csv')}</summary>
          <div className="row" style={{ paddingBottom: 8 }}>
            {tables.map((x) => (
              <button key={x.id} type="button" className="btn" disabled={busy} onClick={() => void sendCsv(x.id)}>{x.name}</button>
            ))}
          </div>
        </details>
      </div>

      <p className="muted" role="status" aria-live="polite">{status}</p>
    </section>
  )
}
