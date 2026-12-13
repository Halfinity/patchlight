#!/usr/bin/env node
/**
 * Fetches the CISA Known Exploited Vulnerabilities catalog and writes a snapshot to public/data/kev.json.
 *
 * Why: cisa.gov does not send CORS headers, so a browser cannot read the catalog directly. This script runs
 * at build time (and on a daily schedule in GitHub Actions) so the deployed static site always ships a
 * recent copy. Nothing in the catalog is altered; it is wrapped with provenance metadata.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const SOURCE = 'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json'
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const target = resolve(root, 'public/data/kev.json')

function validate(catalog) {
  if (!catalog || typeof catalog !== 'object') throw new Error('Catalog is not an object')
  if (!Array.isArray(catalog.vulnerabilities)) throw new Error('Catalog has no vulnerabilities array')
  if (catalog.vulnerabilities.length < 100) throw new Error(`Suspiciously small catalog: ${catalog.vulnerabilities.length} entries`)
  if (typeof catalog.catalogVersion !== 'string' || typeof catalog.dateReleased !== 'string') throw new Error('Catalog metadata missing')
  const required = ['cveID', 'vendorProject', 'product', 'vulnerabilityName', 'dateAdded', 'shortDescription', 'dueDate']
  for (const v of catalog.vulnerabilities) {
    for (const key of required) {
      if (typeof v[key] !== 'string') throw new Error(`Entry ${v.cveID ?? '?'} is missing "${key}"; refusing to snapshot`)
    }
    if (!/^CVE-\d{4}-\d{4,}$/.test(v.cveID)) throw new Error(`Unexpected id "${v.cveID}"; refusing to snapshot`)
  }
}

async function main() {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 60_000)
  let res
  try {
    res = await fetch(SOURCE, {
      signal: controller.signal,
      headers: { accept: 'application/json', 'user-agent': 'patchlight-snapshot (static site build; https://github.com)' },
    })
  } finally {
    clearTimeout(timer)
  }
  if (!res.ok) throw new Error(`CISA responded ${res.status} ${res.statusText}`)
  const catalog = await res.json()
  validate(catalog)

  // Skip the write when CISA's catalog version has not moved, so scheduled commits stay quiet.
  try {
    const existing = JSON.parse(await readFile(target, 'utf8'))
    if (
      existing?.catalog?.catalogVersion === catalog.catalogVersion &&
      existing?.catalog?.dateReleased === catalog.dateReleased &&
      existing?.catalog?.count === catalog.count
    ) {
      console.log(`KEV snapshot unchanged (catalog ${catalog.catalogVersion}, ${catalog.count} entries).`)
      return
    }
  } catch {
    /* no existing snapshot */
  }

  const snapshot = {
    schema: 'patchlight-kev-snapshot/1',
    source: SOURCE,
    fetchedAt: new Date().toISOString(),
    lastModified: res.headers.get('last-modified'),
    catalog,
  }
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, JSON.stringify(snapshot))
  console.log(`Wrote ${target} (catalog ${catalog.catalogVersion}, ${catalog.count} entries).`)
}

main().catch((err) => {
  console.error(`KEV snapshot failed: ${err.message}`)
  // A failed refresh must not break the build: the previous snapshot (or sample data) keeps the site usable.
  process.exitCode = process.env.KEV_SNAPSHOT_STRICT ? 1 : 0
})
