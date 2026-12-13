import type { EpssScore } from '../types'
import { readJson, writeJson } from '../lib/storage'

/**
 * EPSS (Exploit Prediction Scoring System) from FIRST. Free, keyless, CORS-enabled (verified 2026-12-12).
 * Scores are refreshed daily by FIRST; we cache each score for 24 hours in the browser.
 * https://www.first.org/epss/api
 */
const API = 'https://api.first.org/data/v1/epss'
const CACHE_KEY = 'epss-cache'
const TTL_MS = 24 * 3_600_000
const BATCH = 100

interface CacheShape {
  [cve: string]: { score: EpssScore; cachedAt: number }
}

function isCache(v: unknown): v is CacheShape {
  return !!v && typeof v === 'object' && !Array.isArray(v)
}

export async function fetchEpss(cveIds: string[], signal?: AbortSignal): Promise<Map<string, EpssScore>> {
  const now = Date.now()
  const cache = readJson<CacheShape>(CACHE_KEY, {}, isCache)
  const out = new Map<string, EpssScore>()
  const missing: string[] = []
  for (const id of cveIds) {
    const hit = cache[id]
    if (hit && now - hit.cachedAt < TTL_MS) out.set(id, hit.score)
    else missing.push(id)
  }

  for (let i = 0; i < missing.length; i += BATCH) {
    const chunk = missing.slice(i, i + BATCH)
    const res = await fetch(`${API}?cve=${encodeURIComponent(chunk.join(','))}`, { signal })
    if (!res.ok) throw new Error(`FIRST EPSS responded ${res.status}`)
    const json = (await res.json()) as { data?: { cve: string; epss: string; percentile: string; date: string }[] }
    for (const row of json.data ?? []) {
      const score: EpssScore = { cve: row.cve, epss: Number(row.epss), percentile: Number(row.percentile), date: row.date }
      if (Number.isFinite(score.epss)) {
        out.set(row.cve, score)
        cache[row.cve] = { score, cachedAt: now }
      }
    }
  }

  // Drop stale rows so the cache does not grow without bound.
  for (const [id, row] of Object.entries(cache)) if (now - row.cachedAt > TTL_MS * 7) delete cache[id]
  writeJson(CACHE_KEY, cache)
  return out
}
