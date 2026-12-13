/** Raw CISA Known Exploited Vulnerabilities catalog entry (fields as published by CISA). */
export interface KevEntry {
  cveID: string
  vendorProject: string
  product: string
  vulnerabilityName: string
  dateAdded: string // YYYY-MM-DD
  shortDescription: string
  requiredAction: string
  dueDate: string // YYYY-MM-DD
  knownRansomwareCampaignUse: 'Known' | 'Unknown' | string
  forensicTriage?: 'Yes' | 'No' | string
  notes: string // URLs and remarks separated by " ; "
  cwes?: string[]
}

/** Raw CISA KEV catalog document. */
export interface KevCatalog {
  title: string
  catalogVersion: string
  dateReleased: string
  count: number
  vulnerabilities: KevEntry[]
}

/** Where a dataset came from. The UI always shows this; sample data is never presented as live. */
export type DataOrigin = 'live' | 'cached' | 'snapshot' | 'sample'

export interface DataProvenance {
  origin: DataOrigin
  /** ISO timestamp of when this copy was fetched from CISA (or when the sample was captured). */
  fetchedAt: string
  /** CISA's own catalog version string, e.g. "2026.12.11". */
  catalogVersion: string
  /** CISA's own release timestamp. */
  dateReleased: string
  /** Human-readable description of the path that produced this data. */
  via: string
}

export interface KevDataset {
  provenance: DataProvenance
  entries: KevEntry[]
}

/** Triage groups. Each item in the queue carries plain-language reasons for its group. */
export type Bucket = 'patch-now' | 'watch' | 'context'

export interface Reason {
  /** Short sentence a non-specialist can read, e.g. "Added to CISA KEV 2 days ago". */
  text: string
  /** Which source the reason is derived from. */
  source: 'cisa-kev' | 'watchlist' | 'epss' | 'nvd'
  /** Reasons that lifted the item into a more urgent group are marked as such. */
  weight: 'primary' | 'supporting'
}

export interface TriagedItem {
  entry: KevEntry
  bucket: Bucket
  reasons: Reason[]
  /** Days since the entry was added to KEV (relative to "today" at triage time). */
  ageDays: number
  /** Days until CISA's due date; negative means past due. */
  dueInDays: number
  /** Vendor or product terms from the user's watchlist that matched. */
  watchHits: string[]
}

/** EPSS score from FIRST (probability of exploitation in the next 30 days). */
export interface EpssScore {
  cve: string
  epss: number
  percentile: number
  date: string
}

/** A CVSS base score as published by NVD (its own metric first, then the CNA's; newest version first). */
export interface CvssSummary {
  version: string
  baseScore: number
  baseSeverity: string
  vectorString: string
  source: string
}

/** Enrichment for one CVE from NVD (preferred) or the CVE.org record (fallback). */
export interface CveDetails {
  cveId: string
  provider: 'NVD' | 'CVE.org'
  providerUrl: string
  description: string | null
  published: string | null
  lastModified: string | null
  cvss: CvssSummary | null
  cwes: string[]
  references: { url: string; source: string; tags: string[] }[]
  /** KEV fields as mirrored by NVD, useful for CVEs that are not in the local catalog. */
  kevMirror: { dateAdded: string; dueDate: string; requiredAction: string } | null
  fetchedAt: string
}

export interface WatchState {
  /** Pinned CVE identifiers. */
  pinned: string[]
  /** Followed vendor or product terms (case-insensitive substring match). */
  following: string[]
}

export type Theme = 'auto' | 'light' | 'dark'

export interface Prefs {
  theme: Theme
  /** Show the full older catalog ("Context") expanded by default. */
  expandContext: boolean
  /** Allow calls to third-party APIs (NVD, FIRST EPSS) from the browser. */
  enrichFromApis: boolean
}
