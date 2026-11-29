import { t } from '../i18n'
import { useTheme } from '../useTheme'
import { Icon } from './Icon'

/** Switches between light and dark. It names what a press does: the other theme. */
export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, change } = useTheme()
  const label = theme === 'dark' ? t('theme.light') : t('theme.dark')
  return (
    <button type="button" className={compact ? 'icon-link theme-toggle' : 'theme-toggle rail-button'} onClick={change} aria-label={compact ? label : undefined}>
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
      {!compact && <span>{label}</span>}
    </button>
  )
}
