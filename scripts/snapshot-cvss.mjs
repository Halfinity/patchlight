#!/usr/bin/env node
/**
 * Fetches CVSS base scores for every CISA KEV entry from the NVD CVE API 2.0 and writes public/data/cvss.json.
 *
 * Why: a browser may only send 5 NVD requests per 30 seconds, so it cannot score 1,800 rows itself. NVD's
 * `hasKev` query returns every KEV-listed CVE in one or two pages, so the daily snapshot job does it once
 * for everyone. Scores are copied unmodified; NVD's own ("Primary") metric wins over a CNA's, newest CVSS
 * version first, exactly as the in-browser detail lookup picks them.
 *
 * The NVD terms ask every service to display: "This product uses the NVD API but is not endorsed or
 * certified by the NVD." The site does, in its footer. A failed run exits 1 under CVSS_SNAPSHOT_STRICT so the
 * Action shows it, while the previous file keeps the site usable.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const NVD_API = 'https://services.nvd.nist.gov/rest/json/cves/2.0'
const PAGE = 2000
const PAGE_GAP_MS = 6_000 // NVD asks for ~6 s between requests
const FRESH_MS = 20 * 3_600_000 // a build within 20 h of the last pull reuses the file
const MAX_SINGLE_LOOKUPS = 20 // newest catalog entries NVD has not flagged as KEV yet
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const target = resolve(root, 'public/data/cvss.json')
const kevTarget = resolve(root, 'public/data/kev.json')

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/** Newest CVSS version first; within a version, NVD's own ("Primary") score before CNA scores. */
function pickCvss(metrics) {
  if (!metrics) return null
  for (const key of ['cvssMetricV40', 'cvssMetricV31', 'cvssMetricV30', 'cvssMetricV2']) {
    const list = metrics[key]
    if (!Array.isArray(list) || list.length === 0) continue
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

/** One NVD request with three attempts: rate limits, outages, network errors and a non-JSON body all count as a failed attempt. */
async function fetchNvd(query, apiKey) {
  const url = `${NVD_API}?${query}`
  const headers = { accept: 'application/json', 'user-agent': 'patchlight-snapshot (static site build; https://github.com)' }
  if (apiKey) headers.apiKey = apiKey
  let lastError = null
  for (let attempt = 1; attempt <= 3; attempt++) {
    if (attempt > 1) {
      console.warn(`${lastError.message}; retrying in 30 s (attempt ${attempt} of 3)`)
      await sleep(30_000)
    }
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 180_000)
    try {
      const res = await fetch(url, { signal: controller.signal, headers })
      if (!res.ok) throw new Error(`NVD responded ${res.status} ${res.statusText}`)
      return await res.json()
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err))
    } finally {
      clearTimeout(timer)
    }
  }
  throw lastError
}

async function main() {
  let existing = null
  try {
    existing = JSON.parse(await readFile(target, 'utf8'))
  } catch {
    /* no existing file */
  }
  if (!process.env.CVSS_SNAPSHOT_FORCE && existing?.fetchedAt && Date.now() - Date.parse(existing.fetchedAt) < FRESH_MS) {
    console.log(`CVSS snapshot is fresh (fetched ${existing.fetchedAt}); skipping. Set CVSS_SNAPSHOT_FORCE=1 to refetch.`)
    return
  }

  let kevIds = null
  try {
    const kev = JSON.parse(await readFile(kevTarget, 'utf8'))
    kevIds = new Set(kev.catalog.vulnerabilities.map((v) => v.cveID))
  } catch {
    console.warn('No KEV snapshot to compare against; keeping every KEV-flagged record NVD returns.')
  }

  const apiKey = process.env.NVD_API_KEY || ''
  const scores = {}
  let total = Number.POSITIVE_INFINITY
  let nvdTimestamp = null
  let seen = 0
  const take = (cve) => {
    if (!cve || !/^CVE-\d{4}-\d{4,}$/.test(cve.id)) return
    seen++
    const picked = pickCvss(cve.metrics)
    if (picked) scores[cve.id] = picked
  }
  // Page by what NVD actually returned: it may shrink a page under load, and a short page is not the end.
  for (let start = 0; start < total; ) {
    if (start > 0) await sleep(PAGE_GAP_MS)
    const page = await fetchNvd(`hasKev&resultsPerPage=${PAGE}&startIndex=${start}`, apiKey)
    if (typeof page.totalResults !== 'number' || !Array.isArray(page.vulnerabilities)) throw new Error('NVD response has an unexpected shape')
    total = page.totalResults
    nvdTimestamp = page.timestamp ?? nvdTimestamp
    for (const { cve } of page.vulnerabilities) take(cve)
    console.log(`NVD page from ${start}: ${page.vulnerabilities.length} records (${total} in total).`)
    if (page.vulnerabilities.length === 0) {
      if (start < total) throw new Error(`NVD returned an empty page at ${start} of ${total}`)
      break
    }
    start += page.vulnerabilities.length
  }
  if (seen < 100) throw new Error(`Suspiciously few KEV records from NVD: ${seen}`)
  if (kevIds && seen < kevIds.size * 0.9) throw new Error(`NVD returned ${seen} KEV records for a catalog of ${kevIds.size}; refusing to shrink the table`)

  // NVD's KEV flag can lag CISA by a day or two, and those are exactly the newest "Patch now" rows: look them up one by one.
  if (kevIds) {
    const missing = [...kevIds].filter((id) => !(id in scores))
    const lookups = missing.slice(0, MAX_SINGLE_LOOKUPS)
    for (const id of lookups) {
      await sleep(PAGE_GAP_MS)
      try {
        const one = await fetchNvd(`cveId=${encodeURIComponent(id)}`, apiKey)
        const cve = one?.vulnerabilities?.[0]?.cve
        const picked = cve ? pickCvss(cve.metrics) : null
        if (picked) scores[id] = picked
      } catch (err) {
        console.warn(`Single lookup for ${id} failed: ${err.message}`)
      }
    }
    const still = [...kevIds].filter((id) => !(id in scores))
    console.log(`${Object.keys(scores).length} scored (${lookups.length} looked up singly); ${still.length} catalog entries have no CVSS at NVD yet.`)
  }
  if (existing && typeof existing.scored === 'number' && Object.keys(scores).length < existing.scored * 0.9) {
    throw new Error(`New table has ${Object.keys(scores).length} scores against ${existing.scored} before; refusing to shrink it`)
  }

  // Outside CI, leave an unchanged file alone. In CI (FORCE) always write, so fetchedAt records the last successful pull.
  if (!process.env.CVSS_SNAPSHOT_FORCE && existing && JSON.stringify(existing.scores) === JSON.stringify(scores)) {
    console.log('CVSS scores unchanged; not rewriting the file.')
    return
  }
  const out = {
    schema: 'patchlight-cvss/1',
    source: `${NVD_API}?hasKev`,
    notice: 'This product uses the NVD API but is not endorsed or certified by the NVD.',
    fetchedAt: new Date().toISOString(),
    nvdTimestamp,
    kevRecords: seen,
    scored: Object.keys(scores).length,
    scores,
  }
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, JSON.stringify(out))
  console.log(`Wrote ${target} (${out.scored} of ${seen} KEV records scored).`)
}

main().catch((err) => {
  console.error(`CVSS snapshot failed: ${err.message}`)
  // The previous file (or none) keeps the site usable: rows simply show no severity.
  process.exitCode = process.env.CVSS_SNAPSHOT_STRICT ? 1 : 0
})
