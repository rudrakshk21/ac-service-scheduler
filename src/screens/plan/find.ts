/** The search for a technician is offered from this many on: fewer can be seen at a glance. */
export const SEARCH_FROM = 9

/** Whether every word typed is somewhere in the name, whatever the capitals. Nothing typed matches everyone. */
export function matchesName(name: string, query: string): boolean {
  const have = name.toLocaleLowerCase()
  return query.toLocaleLowerCase().split(/\s+/).filter((w) => w !== '').every((w) => have.includes(w))
}

/** The places in the list of the technicians whose names match. */
export const findTechnicians = (names: string[], query: string): number[] => names.flatMap((n, i) => (matchesName(n, query) ? [i] : []))
