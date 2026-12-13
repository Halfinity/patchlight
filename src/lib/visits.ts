import type { TriagedItem } from '../types'
import { localCalendarDay, parseIsoDate, startOfUtcDay } from './time'

/**
 * Entries CISA added on or after the calendar day of the reader's previous visit.
 * Day granularity errs on the side of showing an entry again rather than hiding one.
 */
export function addedSince(dateAdded: string, since: Date): boolean {
  const added = parseIsoDate(dateAdded)
  if (!added) return false
  return startOfUtcDay(added).getTime() >= localCalendarDay(since).getTime()
}

export function newSinceVisit(items: TriagedItem[], previousVisit: Date | null): Set<string> {
  const ids = new Set<string>()
  if (!previousVisit) return ids
  for (const item of items) if (addedSince(item.entry.dateAdded, previousVisit)) ids.add(item.entry.cveID)
  return ids
}
