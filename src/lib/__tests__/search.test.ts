import { describe, expect, it } from 'vitest'
import type { KevEntry } from '../../types'
import { applyFilters, asCveId, DEFAULT_FILTERS, vendorOptions, orderItems } from '../search'
import { triageAll } from '../triage'

const today = new Date(Date.UTC(2026, 11, 12))

function entry(over: Partial<KevEntry>): KevEntry {
  return {
    cveID: 'CVE-2026-0001',
    vendorProject: 'Acme',
    product: 'Widget',
    vulnerabilityName: 'Acme Widget Overflow',
    dateAdded: '2026-11-01',
    shortDescription: 'A buffer overflow in the widget parser.',
    requiredAction: '',
    dueDate: '2026-11-22',
    knownRansomwareCampaignUse: 'Unknown',
    notes: '',
    cwes: ['CWE-787'],
    ...over,
  }
}

const items = triageAll(
  [
    entry({ cveID: 'CVE-2026-0001' }),
    entry({ cveID: 'CVE-2026-0002', vendorProject: 'Beta', product: 'Router', vulnerabilityName: 'Beta Router Auth Bypass', shortDescription: 'bypass', dateAdded: '2026-12-10', dueDate: '2026-12-13', knownRansomwareCampaignUse: 'Known' }),
    entry({ cveID: 'CVE-2024-0003', vendorProject: 'Beta', product: 'Switch', vulnerabilityName: 'Beta Switch Memory Corruption', shortDescription: 'memory corruption', dateAdded: '2024-01-01', dueDate: '2024-01-22' }),
  ],
  { pinned: [], following: [] },
  today,
)

describe('asCveId', () => {
  it('normalises ids and rejects other text', () => {
    expect(asCveId('cve-2024-3400')).toBe('CVE-2024-3400')
    expect(asCveId(' 2024-3400 ')).toBe('CVE-2024-3400')
    expect(asCveId('fortinet')).toBeNull()
    expect(asCveId('CVE-2024-34')).toBeNull()
  })
})

describe('applyFilters', () => {
  const none = new Set<string>()

  it('matches every search token across id, vendor, product, name, description and CWE', () => {
    expect(applyFilters(items, { ...DEFAULT_FILTERS, query: 'widget overflow' }, none).map((i) => i.entry.cveID)).toEqual(['CVE-2026-0001'])
    expect(applyFilters(items, { ...DEFAULT_FILTERS, query: 'cwe-787 switch' }, none).map((i) => i.entry.cveID)).toEqual(['CVE-2024-0003'])
    expect(applyFilters(items, { ...DEFAULT_FILTERS, query: 'zzz' }, none)).toEqual([])
  })

  it('applies group, vendor, ransomware and time filters', () => {
    expect(applyFilters(items, { ...DEFAULT_FILTERS, bucket: 'patch-now' }, none).map((i) => i.entry.cveID)).toEqual(['CVE-2026-0002'])
    expect(applyFilters(items, { ...DEFAULT_FILTERS, vendor: 'Beta' }, none)).toHaveLength(2)
    expect(applyFilters(items, { ...DEFAULT_FILTERS, ransomwareOnly: true }, none)).toHaveLength(1)
    expect(applyFilters(items, { ...DEFAULT_FILTERS, addedWithin: '7' }, none)).toHaveLength(1)
    expect(applyFilters(items, { ...DEFAULT_FILTERS, addedWithin: '365' }, none)).toHaveLength(2)
  })

  it('treats pinned CVEs as watchlist entries', () => {
    expect(applyFilters(items, { ...DEFAULT_FILTERS, watchlistOnly: true }, new Set(['CVE-2024-0003'])).map((i) => i.entry.cveID)).toEqual(['CVE-2024-0003'])
  })
})

describe('vendorOptions', () => {
  it('sorts by count then name', () => {
    expect(vendorOptions(items)).toEqual([
      { name: 'Beta', count: 2 },
      { name: 'Acme', count: 1 },
    ])
  })
})

describe('severity filter and order', () => {
  const none = new Set<string>()
  const cvss = new Map([
    ['CVE-2026-0001', { version: '3.1', baseScore: 5.3, baseSeverity: 'MEDIUM', vectorString: '', source: 'nvd@nist.gov' }],
    ['CVE-2026-0002', { version: '3.1', baseScore: 9.8, baseSeverity: 'CRITICAL', vectorString: '', source: 'nvd@nist.gov' }],
  ])
  it('keeps only entries at or above the chosen rating, dropping unscored ones', () => {
    expect(applyFilters(items, { ...DEFAULT_FILTERS, minSeverity: 'medium' }, none, new Set(), cvss).map((i) => i.entry.cveID).sort()).toEqual(['CVE-2026-0001', 'CVE-2026-0002'])
    expect(applyFilters(items, { ...DEFAULT_FILTERS, minSeverity: 'critical' }, none, new Set(), cvss).map((i) => i.entry.cveID)).toEqual(['CVE-2026-0002'])
    expect(applyFilters(items, { ...DEFAULT_FILTERS, minSeverity: 'low' }, none)).toEqual([])
  })
  it('orders by score inside each group and leaves groups in place', () => {
    const ordered = orderItems(items, 'severity', cvss)
    const buckets = ordered.map((i) => i.bucket)
    expect(buckets).toEqual(buckets.slice().sort((a, b) => ['patch-now', 'watch', 'context'].indexOf(a) - ['patch-now', 'watch', 'context'].indexOf(b)))
    const unscored = ordered.filter((i) => !cvss.has(i.entry.cveID))
    for (const u of unscored) {
      const same = ordered.filter((i) => i.bucket === u.bucket)
      expect(same.indexOf(u)).toBe(same.length - 1 - [...same].reverse().indexOf(u))
    }
    expect(orderItems(items, 'urgency', cvss)).toBe(items)
  })
})
