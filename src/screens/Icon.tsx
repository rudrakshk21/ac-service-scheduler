/** The app's own icons: plain 24-unit line drawings in the colour of the text around them. Decoration: a word always names them. */
const PATHS = {
  home: ['M3.5 11 12 4l8.5 7', 'M5.5 9.8V19.5h13V9.8', 'M9.8 19.5v-5h4.4v5'],
  plan: ['M5.5 5.5h13a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2Z', 'M3.5 10h17', 'M8 3.5v4', 'M16 3.5v4', 'M7.5 14h4', 'M13.5 17h3'],
  cases: ['M9 4h6v3.5H9Z', 'M9 5.8H6.2v14.4h11.6V5.8H15', 'M9.2 12h5.6', 'M9.2 16h3.6'],
  import: ['M12 3.8v10.4', 'M7.8 10.2 12 14.4l4.2-4.2', 'M4 14.8V18a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3.2'],
  route: ['M7 20.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z', 'M17 8.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z', 'M9.5 18h5.7a3.2 3.2 0 0 0 0-6.4H8.8a2.8 2.8 0 0 1 0-5.6h5.7'],
  setup: ['M4 7.5h9.5', 'M18.5 7.5H20', 'M16 10a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z', 'M4 16.5h1.5', 'M10.5 16.5H20', 'M8 19a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z'],
  alert: ['M12 4 2.8 19.8h18.4Z', 'M12 10v4.4', 'M12 17.2v.1'],
  info: ['M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17Z', 'M12 11v5.2', 'M12 7.8v.1'],
  check: ['M4.8 12.6 9.6 17.4 19.2 7.2'],
  forward: ['M4.5 12h14', 'M12.8 6 19 12l-6.2 6'],
} as const

export type IconName = keyof typeof PATHS

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className={`icon icon-${name}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {PATHS[name].map((d) => <path key={d} d={d} />)}
    </svg>
  )
}

/** The app's mark, the same drawing as its icon on a phone: three technician lanes on a dark square. */
export function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect className="mark-ground" width="64" height="64" rx="12" />
      <rect className="mark-a" x="10" y="14" width="30" height="9" rx="3" />
      <rect className="mark-b" x="26" y="28" width="28" height="9" rx="3" />
      <rect className="mark-c" x="14" y="42" width="34" height="9" rx="3" />
    </svg>
  )
}
