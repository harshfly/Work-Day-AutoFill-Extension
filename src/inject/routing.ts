export type Site = 'workday' | 'greenhouse' | 'greenhouseReact'

const SITES: [string, Site][] = [
  ['myworkdayjobs.com', 'workday'],
  ['myworkdaysite.com', 'workday'],
  ['job-boards.greenhouse.io', 'greenhouseReact'],
  ['job-boards.eu.greenhouse.io', 'greenhouseReact'],
  ['boards.greenhouse.io', 'greenhouse'],
  ['boards.eu.greenhouse.io', 'greenhouse'],
]

export const getSite = (host: string): Site | undefined =>
  SITES.find(([domain]) => host === domain || host.endsWith('.' + domain))?.[1]
