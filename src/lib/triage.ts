import type { Bucket, EpssScore, KevEntry, Reason, TriagedItem, WatchState } from '../types'
import { daysBetween, formatDate, localCalendarDay, parseIsoDate, relativeDays } from './time'

/**
 * Triage thresholds. These are deliberately simple and spelled out in the "About the data" view so
 * nobody has to trust an opaque score. Days are counted from the CISA "dateAdded" field.
 */
export const RULES = {
  /** Recently added entries are always "Patch now". */
  patchNowAgeDays: 7,
  /** Ransomware-linked entries stay in "Patch now" this long after being added. */
  patchNowRansomwareDays: 45,
  /** Watchlist matches stay in "Patch now" this long after being added. */
  patchNowWatchDays: 60,
  /** After "Patch now", entries stay in "Watch" until this age. */
  watchAgeDays: 45,
  /** Watchlist matches stay in "Watch" this long after being added. */
  watchWatchDays: 365,
  /** Ransomware-linked entries stay in "Watch" this long after being added. */
  watchRansomwareDays: 180,
} as const

export const BUCKET_META: Record<Bucket, { title: string; lede: string }> = {
  'patch-now': {
    title: 'Patch now',
    lede: 'Exploited in the wild and still inside its CISA remediation window, newly added, tied to ransomware, or matching something you follow.',
  },
  watch: {
    title: 'Watch',
    lede: 'Recent additions whose CISA due date has passed, plus older items that match your watchlist or ransomware activity.',
  },
  context: {
    title: 'Context',
    lede: 'The rest of the catalog. Still exploited, still worth knowing about, but not new. Search it when you need it.',
  },
}

export function normalizeTerm(term: string): string {
  return term.trim().toLowerCase().replace(/\s+/g, ' ')
}

/** Vendor/product terms from the watchlist that appear in the entry's vendor, product or name. */
export function watchHitsFor(entry: KevEntry, following: string[]): string[] {
  if (following.length === 0) return []
  const hay = `${entry.vendorProject} ${entry.product} ${entry.vulnerabilityName}`.toLowerCase()
  const hits: string[] = []
  for (const term of following) {
    const t = normalizeTerm(term)
    if (t.length >= 2 && hay.includes(t)) hits.push(term)
  }
  return hits
}

export function triageEntry(entry: KevEntry, watch: WatchState, today: Date, epss?: EpssScore): TriagedItem {
  const added = parseIsoDate(entry.dateAdded)
  const due = parseIsoDate(entry.dueDate)
  const ageDays = added ? daysBetween(added, today) : Number.POSITIVE_INFINITY
  const dueInDays = due ? daysBetween(today, due) : Number.NEGATIVE_INFINITY
  const watchHits = watchHitsFor(entry, watch.following)
  const ransomware = entry.knownRansomwareCampaignUse === 'Known'

  const primary: Reason[] = []
  const supporting: Reason[] = []
  let bucket: Bucket = 'context'

  const addedText = added ? `Added to CISA KEV ${relativeDays(ageDays)} (${formatDate(added)})` : 'Added to CISA KEV on an unknown date'

  // Patch now
  if (due && dueInDays >= 0) {
    primary.push({
      text: dueInDays === 0 ? `CISA remediation due today (${formatDate(due)})` : `CISA remediation due ${relativeDays(-dueInDays)} (${formatDate(due)})`,
      source: 'cisa-kev',
      weight: 'primary',
    })
  }
  if (ageDays <= RULES.patchNowAgeDays) {
    primary.push({ text: addedText, source: 'cisa-kev', weight: 'primary' })
  }
  if (ransomware && ageDays <= RULES.patchNowRansomwareDays) {
    primary.push({ text: 'CISA reports known use in ransomware campaigns', source: 'cisa-kev', weight: 'primary' })
  }
  if (watchHits.length > 0 && ageDays <= RULES.patchNowWatchDays) {
    primary.push({ text: `Matches your watchlist: ${watchHits.join(', ')}`, source: 'watchlist', weight: 'primary' })
  }

  if (primary.length > 0) {
    bucket = 'patch-now'
  } else {
    // Watch
    if (ageDays <= RULES.watchAgeDays) {
      primary.push({ text: addedText, source: 'cisa-kev', weight: 'primary' })
    }
    if (watchHits.length > 0 && ageDays <= RULES.watchWatchDays) {
      primary.push({ text: `Matches your watchlist: ${watchHits.join(', ')}`, source: 'watchlist', weight: 'primary' })
    }
    if (ransomware && ageDays <= RULES.watchRansomwareDays) {
      primary.push({ text: 'CISA reports known use in ransomware campaigns', source: 'cisa-kev', weight: 'primary' })
    }
    if (primary.length > 0) bucket = 'watch'
  }

  // Supporting facts, shown after the reasons that decided the group.
  if (!primary.some((r) => r.text === addedText)) {
    supporting.push({ text: addedText, source: 'cisa-kev', weight: 'supporting' })
  }
  if (bucket !== 'patch-now' && due && dueInDays < 0) {
    supporting.push({ text: `CISA due date passed ${relativeDays(-dueInDays)} (${formatDate(due)})`, source: 'cisa-kev', weight: 'supporting' })
  }
  if (ransomware && !primary.some((r) => r.source === 'cisa-kev' && r.text.includes('ransomware'))) {
    supporting.push({ text: 'CISA reports known use in ransomware campaigns', source: 'cisa-kev', weight: 'supporting' })
  }
  if (watchHits.length > 0 && !primary.some((r) => r.source === 'watchlist')) {
    supporting.push({ text: `Matches your watchlist: ${watchHits.join(', ')}`, source: 'watchlist', weight: 'supporting' })
  }
  if (entry.forensicTriage === 'Yes') {
    supporting.push({ text: 'CISA asks federal agencies to perform forensic triage for this one', source: 'cisa-kev', weight: 'supporting' })
  }
  if (epss) {
    const pct = Math.round(epss.epss * 100)
    supporting.push({
      text: `EPSS estimates a ${pct}% chance of exploitation attempts in the next 30 days (FIRST, ${formatDate(epss.date)})`,
      source: 'epss',
      weight: 'supporting',
    })
  }

  return { entry, bucket, reasons: [...primary, ...supporting], ageDays, dueInDays, watchHits }
}

export function triageAll(entries: KevEntry[], watch: WatchState, now: Date, epss?: Map<string, EpssScore>): TriagedItem[] {
  const today = localCalendarDay(now)
  const items = entries.map((e) => triageEntry(e, watch, today, epss?.get(e.cveID)))
  return items.sort(compareItems)
}

const ORDER: Record<Bucket, number> = { 'patch-now': 0, watch: 1, context: 2 }

/** Patch now: soonest due first. Watch: newest first. Context: newest first. */
export function compareItems(a: TriagedItem, b: TriagedItem): number {
  if (a.bucket !== b.bucket) return ORDER[a.bucket] - ORDER[b.bucket]
  if (a.bucket === 'patch-now') {
    const ad = a.dueInDays >= 0 ? a.dueInDays : Number.POSITIVE_INFINITY
    const bd = b.dueInDays >= 0 ? b.dueInDays : Number.POSITIVE_INFINITY
    if (ad !== bd) return ad - bd
  }
  if (a.ageDays !== b.ageDays) return a.ageDays - b.ageDays
  return a.entry.cveID.localeCompare(b.entry.cveID)
}

export function groupByBucket(items: TriagedItem[]): Record<Bucket, TriagedItem[]> {
  const out: Record<Bucket, TriagedItem[]> = { 'patch-now': [], watch: [], context: [] }
  for (const item of items) out[item.bucket].push(item)
  return out
}

/** "Fortinet FortiOS", avoiding "Fortinet Fortinet" and handling "Multiple Products". */
export function productLabel(entry: KevEntry): string {
  const vendor = entry.vendorProject.trim()
  const product = entry.product.trim()
  if (!product || product.toLowerCase() === vendor.toLowerCase()) return vendor
  if (product.toLowerCase().startsWith(vendor.toLowerCase())) return product
  return `${vendor} ${product}`
}
