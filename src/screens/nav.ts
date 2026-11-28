import type { MessageKey } from '../i18n'
import type { IconName } from './Icon'

export type Tab = 'home' | 'plan' | 'data' | 'import' | 'setup' | 'route'

export interface Destination {
  id: Tab
  labelKey: MessageKey
  icon: IconName
  /** `split` starts the technician's part of the rail; `secondary` is in the header on a phone and at the foot of the rail. */
  place?: 'split' | 'secondary'
}

export const TABS: Destination[] = [
  { id: 'home', labelKey: 'nav.home', icon: 'home' },
  { id: 'plan', labelKey: 'nav.plan', icon: 'plan' },
  { id: 'data', labelKey: 'nav.data', icon: 'cases' },
  { id: 'import', labelKey: 'nav.import', icon: 'import' },
  { id: 'route', labelKey: 'nav.route', icon: 'route', place: 'split' },
  { id: 'setup', labelKey: 'nav.setup', icon: 'setup', place: 'secondary' },
]

/** The destination named by the URL hash (`#/data`). Anything else gives home. */
export function tabFromHash(hash: string): Tab {
  if (!hash.startsWith('#')) return 'home'
  const name = hash.replace(/^#\/?/, '')
  return TABS.find((t) => t.id === name)?.id ?? 'home'
}

export function hashFor(tab: Tab): string {
  return `#/${tab}`
}
