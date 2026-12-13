import type { CveDetails } from '../types'
import { readJson, writeJson } from '../lib/storage'

/**
 * Per-CVE enrichment.
 *
 * Primary: NVD CVE API 2.0. Free and keyless, CORS "*" (verified 2026-12-12), but the documented public limit
 * is 5 requests per rolling 30 seconds per IP, so requests go through a queue that spaces them 6.5 s apart and
 * results are cached for 7 days in the browser. Only "simple" GETs are sent (no custom headers) because the
 * preflight response is 403.
 *
 * Fallback: the CVE.org record from the cvelistV5 repository on GitHub (CORS "*", five-minute cache). It is
 * the canonical CNA record and usually carries a description, CVSS from the CNA or CISA ADP, and references.
 */
const NVD_API = 'https://services.nvd.nist.gov/rest/json/cves/2.0'
const NVD_WEB = 'https://nvd.nist.gov/vuln/detail/'
const CVELIST_RAW = 'https://raw.githubusercontent.com/CVEProject/cvelistV5/main/cves'
const CVE_WEB = 'https://www.cve.org/CVERecord?id='
const CACHE_KEY = 'cve-cache'
const TTL_MS = 7 * 24 * 3_600_000
const NVD_GAP_MS = 6_500

export class CveNotFoundError extends Error {
  constructor(id: string) {
    super(`${id} was not found at NVD or CVE.org`)
    this.name = 'CveNotFoundError'
  }
}

interface CacheShape {
  [cve: string]: CveDetails
}

function isCache(v: unknown): v is CacheShape {
  return !!v && typeof v === 'object' && !Array.isArray(v)
}

export function readCachedDetails(id: string): CveDetails | null {
  const cache = readJson<CacheShape>(CACHE_KEY, {}, isCache)
  const hit = cache[id]
  if (!hit) return null
  return Date.now() - Date.parse(hit.fetchedAt) < TTL_MS ? hit : null
}

function remember(details: CveDetails): void {
  const cache = readJson<CacheShape>(CACHE_KEY, {}, isCache)
  cache[details.cveId] = details
  const now = Date.now()
  for (const [id, row] of Object.entries(cache)) if (now - Date.parse(row.fetchedAt) > TTL_MS) delete cache[id]
  writeJson(CACHE_KEY, cache)
}

/* A single lane for NVD so concurrent detail views never exceed the public rate limit. */
let lane: Promise<void> = Promise.resolve()
let lastNvdCall = 0

function throttledNvd<T>(task: () => Promise<T>, signal?: AbortSignal): Promise<T> {
  const aborted = () => new DOMException('The lookup was cancelled', 'AbortError')
  const run = lane.then(async () => {
    // A caller that navigated away must not spend one of the five slots per 30 seconds.
    if (signal?.aborted) throw aborted()
    const wait = lastNvdCall + NVD_GAP_MS - Date.now()
    if (wait > 0) await new Promise((r) => setTimeout(r, wait))
    if (signal?.aborted) throw aborted()
    lastNvdCall = Date.now()
    return task()
  })
  lane = run.then(
    () => undefined,
    () => undefined,
  )
  return run
}

export interface DetailsResult {
  details: CveDetails
  /** True when NVD could not be used and the CVE.org record was shown instead. */
  degraded: string | null
}

export async function fetchCveDetails(id: string, signal?: AbortSignal): Promise<DetailsResult> {
  const cached = readCachedDetails(id)
  if (cached) return { details: cached, degraded: null }

  let nvdProblem: string | null = null
  try {
    const details = await throttledNvd(() => fetchFromNvd(id, signal), signal)
    if (details) {
      remember(details)
      return { details, degraded: null }
    }
    nvdProblem = 'NVD has no record for this id yet'
  } catch (err) {
    if (signal?.aborted) throw err
    nvdProblem = err instanceof Error ? err.message : String(err)
  }

  const fallback = await fetchFromCveList(id, signal)
  if (fallback) {
    remember(fallback)
    return { details: fallback, degraded: `${nvdProblem}. Showing the CVE.org record instead.` }
  }
  throw new CveNotFoundError(id)
}

/* ---------------- NVD ---------------- */

interface NvdResponse {
  totalResults?: number
  vulnerabilities?: { cve: NvdCve }[]
}
interface NvdCve {
  id: string
  published?: string
  lastModified?: string
  descriptions?: { lang: string; value: string }[]
  metrics?: Record<string, NvdMetric[] | undefined>
  weaknesses?: { description?: { lang: string; value: string }[] }[]
  references?: { url: string; source?: string; tags?: string[] }[]
  cisaExploitAdd?: string
  cisaActionDue?: string
  cisaRequiredAction?: string
}
interface NvdMetric {
  source?: string
  type?: 'Primary' | 'Secondary' | string
  cvssData?: { version?: string; baseScore?: number; baseSeverity?: string; vectorString?: string }
  baseSeverity?: string
}

async function fetchFromNvd(id: string, signal?: AbortSignal): Promise<CveDetails | null> {
  const res = await fetch(`${NVD_API}?cveId=${encodeURIComponent(id)}`, { signal })
  if (res.status === 404) return null
  if (res.status === 403 || res.status === 429) throw new Error('NVD rate limit reached (5 requests per 30 seconds without a key)')
  if (!res.ok) throw new Error(`NVD responded ${res.status}`)
  const json = (await res.json()) as NvdResponse
  const cve = json.vulnerabilities?.[0]?.cve
  if (!cve) return null

  const description = cve.descriptions?.find((d) => d.lang === 'en')?.value ?? cve.descriptions?.[0]?.value ?? null
  const cwes = new Set<string>()
  for (const w of cve.weaknesses ?? []) for (const d of w.description ?? []) if (/^CWE-\d+$/.test(d.value)) cwes.add(d.value)

  return {
    cveId: cve.id,
    provider: 'NVD',
    providerUrl: `${NVD_WEB}${cve.id}`,
    description,
    published: cve.published ?? null,
    lastModified: cve.lastModified ?? null,
    cvss: pickNvdCvss(cve.metrics),
    cwes: [...cwes],
    references: (cve.references ?? []).map((r) => ({ url: r.url, source: r.source ?? '', tags: r.tags ?? [] })),
    kevMirror:
      cve.cisaExploitAdd && cve.cisaActionDue
        ? { dateAdded: cve.cisaExploitAdd, dueDate: cve.cisaActionDue, requiredAction: cve.cisaRequiredAction ?? '' }
        : null,
    fetchedAt: new Date().toISOString(),
  }
}

/** Newest CVSS version first; within a version, NVD's own ("Primary") score before CNA scores. */
function pickNvdCvss(metrics: NvdCve['metrics']): CveDetails['cvss'] {
  if (!metrics) return null
  for (const key of ['cvssMetricV40', 'cvssMetricV31', 'cvssMetricV30', 'cvssMetricV2']) {
    const list = metrics[key]
    if (!list || list.length === 0) continue
    const chosen = list.find((m) => m.type === 'Primary') ?? list[0]
    const d = chosen.cvssData
    if (!d || typeof d.baseScore !== 'number') continue
    return {
      version: d.version ?? key.replace('cvssMetricV', '').replace(/(\d)(\d)/, '$1.$2'),
      baseScore: d.baseScore,
      baseSeverity: d.baseSeverity ?? chosen.baseSeverity ?? '',
      vectorString: d.vectorString ?? '',
      source: chosen.source ?? 'nvd@nist.gov',
    }
  }
  return null
}

/* ---------------- CVE.org (cvelistV5) ---------------- */

interface CveRecord {
  cveMetadata?: { cveId?: string; datePublished?: string; dateUpdated?: string; state?: string }
  containers?: { cna?: CveContainer; adp?: CveContainer[] }
}
interface CveContainer {
  providerMetadata?: { shortName?: string }
  descriptions?: { lang: string; value: string }[]
  metrics?: Record<string, unknown>[]
  problemTypes?: { descriptions?: { cweId?: string; description?: string }[] }[]
  references?: { url: string; tags?: string[]; name?: string }[]
}

export function cveListPath(id: string): string | null {
  const m = /^CVE-(\d{4})-(\d{4,})$/.exec(id)
  if (!m) return null
  const num = m[2]
  const bucket = `${num.slice(0, -3)}xxx`
  return `${CVELIST_RAW}/${m[1]}/${bucket}/${id}.json`
}

async function fetchFromCveList(id: string, signal?: AbortSignal): Promise<CveDetails | null> {
  const path = cveListPath(id)
  if (!path) return null
  const res = await fetch(path, { signal })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`CVE.org record responded ${res.status}`)
  const rec = JSON.parse(await res.text()) as CveRecord
  const cna = rec.containers?.cna
  const adps = rec.containers?.adp ?? []
  const containers = [cna, ...adps].filter((c): c is CveContainer => !!c)

  const description = cna?.descriptions?.find((d) => d.lang.startsWith('en'))?.value ?? cna?.descriptions?.[0]?.value ?? null
  const cwes = new Set<string>()
  for (const c of containers) for (const p of c.problemTypes ?? []) for (const d of p.descriptions ?? []) if (d.cweId) cwes.add(d.cweId)
  const refs = new Map<string, { url: string; source: string; tags: string[] }>()
  for (const c of containers) {
    const source = c.providerMetadata?.shortName ?? ''
    for (const r of c.references ?? []) if (!refs.has(r.url)) refs.set(r.url, { url: r.url, source, tags: r.tags ?? [] })
  }

  return {
    cveId: rec.cveMetadata?.cveId ?? id,
    provider: 'CVE.org',
    providerUrl: `${CVE_WEB}${id}`,
    description,
    published: rec.cveMetadata?.datePublished ?? null,
    lastModified: rec.cveMetadata?.dateUpdated ?? null,
    cvss: pickCveListCvss(containers),
    cwes: [...cwes],
    references: [...refs.values()],
    kevMirror: null,
    fetchedAt: new Date().toISOString(),
  }
}

function pickCveListCvss(containers: CveContainer[]): CveDetails['cvss'] {
  for (const key of ['cvssV4_0', 'cvssV3_1', 'cvssV3_0', 'cvssV2_0']) {
    for (const c of containers) {
      for (const m of c.metrics ?? []) {
        const d = m[key] as { version?: string; baseScore?: number; baseSeverity?: string; vectorString?: string } | undefined
        if (d && typeof d.baseScore === 'number') {
          return {
            version: d.version ?? key.replace('cvssV', '').replace('_', '.'),
            baseScore: d.baseScore,
            baseSeverity: d.baseSeverity ?? '',
            vectorString: d.vectorString ?? '',
            source: c.providerMetadata?.shortName ?? 'CNA',
          }
        }
      }
    }
  }
  return null
}
