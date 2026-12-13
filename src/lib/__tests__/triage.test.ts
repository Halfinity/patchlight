import { describe, expect, it } from 'vitest'
import type { KevEntry } from '../../types'
import { compareItems, productLabel, triageAll, triageEntry, watchHitsFor } from '../triage'

const today = new Date(Date.UTC(2026, 11, 12)) // 2026-12-12

function entry(over: Partial<KevEntry> = {}): KevEntry {
  return {
    cveID: 'CVE-2026-0001',
    vendorProject: 'Acme',
    product: 'Widget',
    vulnerabilityName: 'Acme Widget Thing',
    dateAdded: '2026-11-01',
    shortDescription: 'x',
    requiredAction: 'Apply updates per vendor instructions.',
    dueDate: '2026-11-22',
    knownRansomwareCampaignUse: 'Unknown',
    notes: '',
    ...over,
  }
}

const noWatch = { pinned: [], following: [] }

describe('triageEntry', () => {
  it('puts an entry with a pending due date in Patch now, sorted by soonest due', () => {
    const a = triageEntry(entry({ cveID: 'A', dateAdded: '2026-12-01', dueDate: '2026-12-20' }), noWatch, today)
    const b = triageEntry(entry({ cveID: 'B', dateAdded: '2026-11-20', dueDate: '2026-12-12' }), noWatch, today)
    expect(a.bucket).toBe('patch-now')
    expect(b.bucket).toBe('patch-now')
    expect(b.dueInDays).toBe(0)
    expect(b.reasons[0].text).toMatch(/due today/)
    expect(compareItems(b, a)).toBeLessThan(0)
  })

  it('treats a due date that passed yesterday as past due', () => {
    const t = triageEntry(entry({ dateAdded: '2026-11-28', dueDate: '2026-12-11' }), noWatch, today)
    expect(t.dueInDays).toBe(-1)
    expect(t.bucket).toBe('watch')
    expect(t.reasons.some((r) => r.weight === 'supporting' && /due date passed/.test(r.text))).toBe(true)
  })

  it('keeps anything added in the last 7 days in Patch now even when past due', () => {
    const t = triageEntry(entry({ dateAdded: '2026-12-06', dueDate: '2026-12-09' }), noWatch, today)
    expect(t.ageDays).toBe(6)
    expect(t.bucket).toBe('patch-now')
  })

  it('moves a 30-day-old past-due entry to Watch and a 200-day-old one to Context', () => {
    expect(triageEntry(entry({ dateAdded: '2026-11-12', dueDate: '2026-12-03' }), noWatch, today).bucket).toBe('watch')
    expect(triageEntry(entry({ dateAdded: '2026-05-26', dueDate: '2026-06-16' }), noWatch, today).bucket).toBe('context')
  })

  it('lifts ransomware-linked entries: Patch now within 45 days, Watch within 180', () => {
    const r = (dateAdded: string) => triageEntry(entry({ dateAdded, dueDate: '2026-01-01', knownRansomwareCampaignUse: 'Known' }), noWatch, today)
    expect(r('2026-11-01').bucket).toBe('patch-now')
    expect(r('2026-08-01').bucket).toBe('watch')
    expect(r('2025-01-01').bucket).toBe('context')
    expect(r('2025-01-01').reasons.some((x) => /ransomware/.test(x.text) && x.weight === 'supporting')).toBe(true)
  })

  it('lifts watchlist matches and names the matched term', () => {
    const watch = { pinned: [], following: ['acme'] }
    const recent = triageEntry(entry({ dateAdded: '2026-10-20', dueDate: '2026-11-10' }), watch, today)
    expect(recent.bucket).toBe('patch-now')
    expect(recent.watchHits).toEqual(['acme'])
    expect(recent.reasons[0].text).toBe('Matches your watchlist: acme')
    const old = triageEntry(entry({ dateAdded: '2026-03-01', dueDate: '2026-03-22' }), watch, today)
    expect(old.bucket).toBe('watch')
  })

  it('always explains Context entries with at least one reason', () => {
    const t = triageEntry(entry({ dateAdded: '2022-01-01', dueDate: '2022-01-22' }), noWatch, today)
    expect(t.bucket).toBe('context')
    expect(t.reasons.length).toBeGreaterThan(0)
    expect(t.reasons.every((r) => r.weight === 'supporting')).toBe(true)
  })

  it('does not crash on unparsable dates', () => {
    const t = triageEntry(entry({ dateAdded: 'soon', dueDate: '' }), noWatch, today)
    expect(t.bucket).toBe('context')
    expect(Number.isFinite(t.ageDays)).toBe(false)
  })
})

describe('triageAll ordering', () => {
  it('orders Patch now before Watch before Context and newest first within Watch', () => {
    const items = triageAll(
      [
        entry({ cveID: 'OLD', dateAdded: '2024-01-01', dueDate: '2024-01-22' }),
        entry({ cveID: 'W2', dateAdded: '2026-11-05', dueDate: '2026-11-26' }),
        entry({ cveID: 'W1', dateAdded: '2026-11-20', dueDate: '2026-12-11' }),
        entry({ cveID: 'P', dateAdded: '2026-12-10', dueDate: '2026-12-13' }),
      ],
      noWatch,
      today,
    )
    expect(items.map((i) => i.entry.cveID)).toEqual(['P', 'W1', 'W2', 'OLD'])
  })
})

describe('helpers', () => {
  it('matches watch terms case-insensitively against vendor, product and name', () => {
    expect(watchHitsFor(entry(), ['ACME', 'widget', 'nope'])).toEqual(['ACME', 'widget'])
    expect(watchHitsFor(entry(), ['a'])).toEqual([])
  })

  it('builds product labels without repeating the vendor', () => {
    expect(productLabel(entry())).toBe('Acme Widget')
    expect(productLabel(entry({ product: 'Acme Widget' }))).toBe('Acme Widget')
    expect(productLabel(entry({ product: 'Acme' }))).toBe('Acme')
  })
})
