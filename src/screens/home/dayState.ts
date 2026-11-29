import { formatNumber, localeCode, t } from '../../i18n'
import { intlLocale } from '../../i18n/locales'
import type { TechDay } from './homeData'

/** One line saying what is known about a technician's day, the same on Home and under Send routes, with its kind. */
export function dayState(row: TechDay): { text: string; kind: 'sent' | 'changed' | 'none' } {
  if (row.reported > 0) return { text: t('home.people.reported', { done: formatNumber(row.done), total: formatNumber(row.visits.length) }), kind: 'sent' }
  if (row.send === 'changed') return { text: t('home.people.changed'), kind: 'changed' }
  if (row.sentRoute === undefined) return { text: t('home.people.none'), kind: 'none' }
  const time = new Intl.DateTimeFormat(intlLocale(localeCode()), { hour: '2-digit', minute: '2-digit' }).format(new Date(row.sentRoute.at))
  return { text: t(`home.people.${row.sentRoute.how}`, { time }), kind: 'sent' }
}
