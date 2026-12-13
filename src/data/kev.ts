import type { DataOrigin, KevCatalog, KevDataset, KevEntry } from '../types'
import { readJson, writeJson } from '../lib/storage'
import { SAMPLE_CAPTURED_AT, SAMPLE_CATALOG } from './sample'

export interface LoadAttempt {
  step: 'proxy' | 'snapshot' | 'cache' | 'sample'
  ok: boolean
  detail: string
}

export interface KevLoadResult {
  dataset: KevDataset
  attempts: LoadAttempt[]
}

interface SnapshotFile {
  schema?: string
  source?: string
  fetchedAt?: string
  catalog?: unknown
}

interface CachedCopy {
  fetchedAt: string
  via: string
  catalog: KevCatalog
}

const CACHE_KEY = 'kev-cache'
const PROXY_PATH = 'api/kev'
const SNAPSHOT_PATH = 'data/kev.json'
const TIMEOUT_MS = 12_000

function base(): string {
  const b = import.meta.env.BASE_URL || '/'
  return b.endsWith('/') ? b : `${b}/`
}

export function isKevEntry(v: unknown): v is KevEntry {
  if (!v || typeof v !== 'object') return false
  const o = v as Record<string, unknown>
  return (
    typeof o.cveID === 'string' &&
    typeof o.vendorProject === 'string' &&
    typeof o.product === 'string' &&
    typeof o.vulnerabilityName === 'string' &&
    typeof o.dateAdded === 'string' &&
    typeof o.shortDescription === 'string' &&
    typeof o.dueDate === 'string'
  )
}

export function isKevCatalog(v: unknown): v is KevCatalog {
  if (!v || typeof v !== 'object') return false
  const o = v as Record<string, unknown>
  if (!Array.isArray(o.vulnerabilities) || o.vulnerabilities.length === 0) return false
  if (typeof o.catalogVersion !== 'string' || typeof o.dateReleased !== 'string') return false
  // Every entry is checked: a single malformed record would otherwise reach the renderer. ~2,000 checks is cheap.
  for (const v of o.vulnerabilities) if (!isKevEntry(v)) return false
  return true
}

function isCachedCopy(v: unknown): v is CachedCopy {
  if (!v || typeof v !== 'object') return false
  const o = v as Record<string, unknown>
  return typeof o.fetchedAt === 'string' && typeof o.via === 'string' && isKevCatalog(o.catalog)
}

async function fetchJson(url: string, signal?: AbortSignal): Promise<{ body: unknown; headers: Headers }> {
  const controller = new AbortController()
  const onAbort = () => controller.abort()
  signal?.addEventListener('abort', onAbort)
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(url, { signal: controller.signal, headers: { accept: 'application/json' } })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const type = res.headers.get('content-type') ?? ''
    if (!type.includes('json')) throw new Error(`unexpected content type ${type || '(none)'}`)
    return { body: await res.json(), headers: res.headers }
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', onAbort)
  }
}

function toDataset(catalog: KevCatalog, origin: DataOrigin, fetchedAt: string, via: string): KevDataset {
  return {
    provenance: { origin, fetchedAt, catalogVersion: catalog.catalogVersion, dateReleased: catalog.dateReleased, via },
    entries: catalog.vulnerabilities,
  }
}

/**
 * Load the KEV catalog, trying the freshest sources first:
 *   1. /api/kev        a same-origin proxy of cisa.gov (Cloudflare Pages Function; absent on other hosts)
 *   2. /data/kev.json  the snapshot committed at build time and refreshed daily
 *   3. localStorage    the last copy this browser saw
 *   4. sample data     a small, clearly labelled subset so the interface still works
 * Steps 2 and 3 are compared by CISA's release date and the newer one wins.
 */
export async function loadKev(signal?: AbortSignal): Promise<KevLoadResult> {
  const attempts: LoadAttempt[] = []

  // 1. Proxy (a Cloudflare Pages Function; the Vite dev server cannot run it, so skip the request there)
  if (import.meta.env.DEV) {
    attempts.push({ step: 'proxy', ok: false, detail: 'not available on the dev server' })
  } else try {
    const { body, headers } = await fetchJson(`${base()}${PROXY_PATH}`, signal)
    if (!isKevCatalog(body)) throw new Error('response is not a KEV catalog')
    const fetchedAt = headers.get('x-patchlight-fetched-at') || new Date().toISOString()
    const via = 'cisa.gov via the site proxy'
    writeJson(CACHE_KEY, { fetchedAt, via, catalog: body } satisfies CachedCopy)
    attempts.push({ step: 'proxy', ok: true, detail: `catalog ${body.catalogVersion}` })
    return { dataset: toDataset(body, 'live', fetchedAt, via), attempts }
  } catch (err) {
    if (signal?.aborted) throw err
    attempts.push({ step: 'proxy', ok: false, detail: describe(err) })
  }

  // 2. Snapshot
  let snapshot: KevDataset | null = null
  try {
    const { body } = await fetchJson(`${base()}${SNAPSHOT_PATH}`, signal)
    const file = body as SnapshotFile
    if (!isKevCatalog(file.catalog)) throw new Error('file is not a KEV snapshot')
    snapshot = toDataset(file.catalog, 'snapshot', file.fetchedAt ?? file.catalog.dateReleased, 'snapshot committed with the site')
    attempts.push({ step: 'snapshot', ok: true, detail: `catalog ${file.catalog.catalogVersion}` })
    // Keep a copy so the app still opens when the network is down next time.
    writeJson(CACHE_KEY, { fetchedAt: snapshot.provenance.fetchedAt, via: 'snapshot committed with the site', catalog: file.catalog } satisfies CachedCopy)
  } catch (err) {
    if (signal?.aborted) throw err
    attempts.push({ step: 'snapshot', ok: false, detail: describe(err) })
  }

  // 3. Browser cache
  let cached: KevDataset | null = null
  const copy = readJson<CachedCopy | null>(CACHE_KEY, null, isCachedCopy)
  if (copy) {
    cached = toDataset(copy.catalog, 'cached', copy.fetchedAt, `${copy.via}, kept in this browser`)
    attempts.push({ step: 'cache', ok: true, detail: `catalog ${copy.catalog.catalogVersion}` })
  } else {
    attempts.push({ step: 'cache', ok: false, detail: 'no earlier copy in this browser' })
  }

  const best = newest(snapshot, cached)
  if (best) return { dataset: best, attempts }

  // 4. Sample
  attempts.push({ step: 'sample', ok: true, detail: `${SAMPLE_CATALOG.count} entries captured ${SAMPLE_CAPTURED_AT.slice(0, 10)}` })
  return { dataset: toDataset(SAMPLE_CATALOG, 'sample', SAMPLE_CAPTURED_AT, 'bundled sample subset'), attempts }
}

function newest(a: KevDataset | null, b: KevDataset | null): KevDataset | null {
  if (!a) return b
  if (!b) return a
  return Date.parse(b.provenance.dateReleased) > Date.parse(a.provenance.dateReleased) ? b : a
}

function describe(err: unknown): string {
  if (err instanceof DOMException && err.name === 'AbortError') return 'timed out'
  if (err instanceof TypeError) return 'network error or blocked by the browser'
  return err instanceof Error ? err.message : String(err)
}
