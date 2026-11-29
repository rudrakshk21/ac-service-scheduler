import type { MessageKey } from '../../i18n'

/** The sections of Set-up, shown one at a time. Each is named by the id of its heading. */
export const SETUP_SECTIONS = [
  { id: 'set-site', labelKey: 'setup.jump.site' },
  { id: 'set-rules', labelKey: 'setup.jump.rules' },
  { id: 'set-types', labelKey: 'setup.jump.types' },
  { id: 'set-skills', labelKey: 'setup.jump.skills' },
  { id: 'set-levels', labelKey: 'setup.jump.levels' },
  { id: 'set-places', labelKey: 'setup.jump.places' },
  { id: 'set-techs', labelKey: 'setup.jump.techs' },
  { id: 'set-holidays', labelKey: 'setup.jump.holidays' },
  { id: 'set-data', labelKey: 'setup.jump.data' },
] as const satisfies readonly { id: string; labelKey: MessageKey }[]

export type SetupSection = (typeof SETUP_SECTIONS)[number]['id']
