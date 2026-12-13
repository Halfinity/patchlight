import type { DataProvenance } from '../types'
import { hoursSince } from './time'

/** A catalog copy is flagged as possibly out of date when CISA's release is older than this. */
export const STALE_AFTER_HOURS = 72

export function freshness(p: DataProvenance): 'fresh' | 'stale' | 'sample' {
  if (p.origin === 'sample') return 'sample'
  return hoursSince(p.dateReleased) > STALE_AFTER_HOURS ? 'stale' : 'fresh'
}

export function originLabel(p: DataProvenance): string {
  switch (p.origin) {
    case 'live':
      return 'Live'
    case 'cached':
      return 'Cached in this browser'
    case 'snapshot':
      return 'Snapshot'
    case 'sample':
      return 'Sample data'
  }
}
