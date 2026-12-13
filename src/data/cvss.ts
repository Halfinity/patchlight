import type { CvssSummary } from '../types'
import { readJson, writeJson } from '../lib/storage'

/**
 * CVSS base scores for the whole catalog, pulled from NVD once a day by scripts/snapshot-cvss.mjs and
 * shipped as a static file. Nothing is requested from NVD by the browser for the queue; the detail page
 * still asks NVD for the full record on demand.
 */
const PATH = 'data/cvss.json'
const CACHE_KEY = 'cvss-cache'
const TIMEOUT_MS = 12_000

export interface CvssTable {
  /** When the snapshot job pulled the scores from NVD. */
  fetchedAt: string
  scores: Map<string, CvssSummary>
}

interface CvssFile {
  schema: string
  fetchedAt: string
  scores: Record<string, CvssSummary>
}

function isSummary(v: unknown): v is CvssSummary {
  if (!v || typeof v !== 'object') return false
  const o = v as Record<string, unknown>
  return typeof o.version === 'string' && typeof o.baseScore === 'number' && typeof o.baseSeverity === 'string' && typeof o.vectorString === 'string' && typeof o.source === 'string'
}

export function isCvssFile(v: unknown): v is CvssFile {
  if (!v || typeof v !== 'object') return false
  const o = v as Record<string, unknown>
  if (o.schema !== 'patchlight-cvss/1' || typeof o.fetchedAt !== 'string') return false
  if (!o.scores || typeof o.scores !== 'object' || Array.isArray(o.scores)) return false
  for (const [id, s] of Object.entries(o.scores as Record<string, unknown>)) {
    if (!/^CVE-\d{4}-\d{4,}$/.test(id) || !isSummary(s)) return false
  }
  return true
}

function base(): string {
  const b = import.meta.env.BASE_URL || '/'
  return b.endsWith('/') ? b : `${b}/`
}

function toTable(file: CvssFile): CvssTable {
  return { fetchedAt: file.fetchedAt, scores: new Map(Object.entries(file.scores)) }
}

export async function loadCvss(signal?: AbortSignal): Promise<CvssTable> {
  const controller = new AbortController()
  const onAbort = () => controller.abort()
  signal?.addEventListener('abort', onAbort)
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(`${base()}${PATH}`, { signal: controller.signal, headers: { accept: 'application/json' } })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const body: unknown = await res.json()
    if (!isCvssFile(body)) throw new Error('file is not a CVSS table')
    writeJson(CACHE_KEY, body)
    return toTable(body)
  } catch (err) {
    if (signal?.aborted) throw err
    // The copy this browser saw last keeps severities on screen when the network is down.
    const cached = readJson<CvssFile | null>(CACHE_KEY, null, isCvssFile)
    if (cached) return toTable(cached)
    throw err
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', onAbort)
  }
}
