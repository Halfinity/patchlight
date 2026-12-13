import type { Bucket, CvssSummary, TriagedItem } from '../types'
import { compareItems } from './triage'
import { meetsSeverity, type MinSeverity } from './severity'

export type AddedWindow = 'any' | '7' | '30' | '90' | '365'
/** Row order inside each group: CISA's dates (the default) or the CVSS base score, highest first. */
export type SortOrder = 'urgency' | 'severity'

export interface Filters {
  query: string
  bucket: Bucket | 'all'
  ransomwareOnly: boolean
  watchlistOnly: boolean
  vendor: string
  addedWithin: AddedWindow
  /** Only entries CISA added since the reader's previous visit. */
  newOnly: boolean
  /** Only entries whose CVSS rating is at least this. */
  minSeverity: MinSeverity
  sort: SortOrder
}

export const DEFAULT_FILTERS: Filters = {
  query: '',
  bucket: 'all',
  ransomwareOnly: false,
  watchlistOnly: false,
  vendor: '',
  addedWithin: 'any',
  newOnly: false,
  minSeverity: 'any',
  sort: 'urgency',
}

export function filtersActive(f: Filters): boolean {
  return (
    f.query.trim() !== '' ||
    f.bucket !== 'all' ||
    f.ransomwareOnly ||
    f.watchlistOnly ||
    f.vendor !== '' ||
    f.addedWithin !== 'any' ||
    f.newOnly ||
    f.minSeverity !== 'any'
  )
}

/** Looks like a CVE id (allows a missing "CVE-" prefix such as "2024-3400"). */
export function asCveId(query: string): string | null {
  const q = query.trim().toUpperCase()
  const m = /^(?:CVE-)?(\d{4})-(\d{4,})$/.exec(q)
  return m ? `CVE-${m[1]}-${m[2]}` : null
}

function tokens(query: string): string[] {
  return query
    .toLowerCase()
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0)
}

/**
 * `newIds` is the set of ids added since the previous visit; with none known, the "new" filter matches nothing.
 * `cvss` is the daily score table; with none loaded, a severity filter matches nothing.
 */
export function applyFilters(
  items: TriagedItem[],
  f: Filters,
  pinned: Set<string>,
  newIds: Set<string> = new Set(),
  cvss: Map<string, CvssSummary> = new Map(),
): TriagedItem[] {
  const toks = tokens(f.query)
  const vendor = f.vendor.toLowerCase()
  const maxAge = f.addedWithin === 'any' ? Number.POSITIVE_INFINITY : Number(f.addedWithin)
  return items.filter((item) => {
    const e = item.entry
    if (f.bucket !== 'all' && item.bucket !== f.bucket) return false
    if (f.ransomwareOnly && e.knownRansomwareCampaignUse !== 'Known') return false
    if (f.watchlistOnly && item.watchHits.length === 0 && !pinned.has(e.cveID)) return false
    if (vendor && e.vendorProject.toLowerCase() !== vendor) return false
    if (item.ageDays > maxAge) return false
    if (f.newOnly && !newIds.has(e.cveID)) return false
    if (f.minSeverity !== 'any' && !meetsSeverity(cvss.get(e.cveID), f.minSeverity)) return false
    if (toks.length > 0) {
      const hay = `${e.cveID} ${e.vendorProject} ${e.product} ${e.vulnerabilityName} ${e.shortDescription} ${(e.cwes ?? []).join(' ')}`.toLowerCase()
      for (const t of toks) if (!hay.includes(t)) return false
    }
    return true
  })
}

/** Groups keep their order; inside a group, "severity" puts the highest CVSS base score first and unscored entries last. */
export function orderItems(items: TriagedItem[], sort: SortOrder, cvss: Map<string, CvssSummary>): TriagedItem[] {
  if (sort === 'urgency') return items
  const BUCKET: Record<Bucket, number> = { 'patch-now': 0, watch: 1, context: 2 }
  const score = (i: TriagedItem) => cvss.get(i.entry.cveID)?.baseScore ?? -1
  return items.slice().sort((a, b) => BUCKET[a.bucket] - BUCKET[b.bucket] || score(b) - score(a) || compareItems(a, b))
}

/** Vendors sorted by how many entries they have, for the vendor filter. */
export function vendorOptions(items: TriagedItem[], limit = 40): { name: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const { entry } of items) counts.set(entry.vendorProject, (counts.get(entry.vendorProject) ?? 0) + 1)
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, limit)
}
