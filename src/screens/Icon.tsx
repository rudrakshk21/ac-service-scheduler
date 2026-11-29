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
  send: ['M4 11.5 20 4l-6.5 16-2.7-6.2Z', 'M10.8 13.8 20 4'],
  report: ['M7 3.5h7l4 4V20.5H7Z', 'M14 3.5v4h4', 'm9.8 13.2 2 2 3.6-3.8'],
  add: ['M12 5v14', 'M5 12h14'],
  moon: ['M19.5 14.5A7.8 7.8 0 0 1 9.5 4.5a7.8 7.8 0 1 0 10 10Z'],
  sun: ['M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', 'M12 3v2.2', 'M12 18.8V21', 'M3 12h2.2', 'M18.8 12H21', 'm5.6 5.6 1.6 1.6', 'm16.8 16.8 1.6 1.6', 'm5.6 18.4 1.6-1.6', 'm16.8 7.2 1.6-1.6'],
} as const

export type IconName = keyof typeof PATHS

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className={`icon icon-${name}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {PATHS[name].map((d) => <path key={d} d={d} />)}
    </svg>
  )
}

/** The app's mark, the same drawing as its icon on a phone: a route from the centre to a snowflake. */
export function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect className="mark-ground" width="64" height="64" rx="14" />
      <path className="mark-route" d="M16 48.5H36.5a7.75 7.75 0 0 0 0-15.5H25a7.75 7.75 0 0 1 0-15.5h4.5" />
      <circle className="mark-start" cx="15.5" cy="48.5" r="5.5" />
      <path className="mark-flake" d="M44.5 18V8.5M46.62 10.37 44.5 12.49 42.38 10.37M44.5 18 52.73 13.25M52.17 16.02 49.27 15.25 50.05 12.35M44.5 18 52.73 22.75M50.05 23.65 49.27 20.75 52.17 19.98M44.5 18V27.5M42.38 25.63 44.5 23.51 46.62 25.63M44.5 18 36.27 22.75M36.83 19.98 39.73 20.76 38.95 23.65M44.5 18 36.27 13.25M38.95 12.35 39.73 15.25 36.83 16.02" />
    </svg>
  )
}
