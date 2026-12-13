import { describe, expect, it } from 'vitest'
import { groupAsText } from '../exportText'
import type { DataProvenance, TriagedItem } from '../../types'

const provenance: DataProvenance = {
  origin: 'snapshot',
  fetchedAt: '2026-12-12T06:00:00.000Z',
  catalogVersion: '2026.12.11',
  dateReleased: '2026-12-11T18:00:00.000Z',
  via: 'snapshot committed with the site',
}

const item: TriagedItem = {
  entry: {
    cveID: 'CVE-2026-142748',
    vendorProject: 'Microsoft',
    product: '.NET Framework',
    vulnerabilityName: 'Microsoft .NET Framework Code Injection Vulnerability',
    dateAdded: '2026-12-09',
    shortDescription: 'x',
    requiredAction: 'y',
    dueDate: '2026-12-12',
    knownRansomwareCampaignUse: 'Known',
    notes: '',
  },
  bucket: 'patch-now',
  reasons: [{ text: 'CISA remediation due today (Dec 12, 2026)', source: 'cisa-kev', weight: 'primary' }],
  ageDays: 3,
  dueInDays: 0,
  watchHits: ['Microsoft'],
}

describe('groupAsText', () => {
  it('writes one numbered block per entry with the placing rule and a source footer', () => {
    const text = groupAsText('patch-now', [item], provenance, new Date('2026-12-12T12:00:00Z'))
    expect(text).toContain('Patchlight: Patch now (1 entry)')
    expect(text).toContain('1. CVE-2026-142748  Microsoft .NET Framework Code Injection Vulnerability')
    expect(text).toContain('Added Dec 9, 2026, CISA due Dec 12, 2026, ransomware use known, matches Microsoft')
    expect(text).toContain('Why: CISA remediation due today')
    expect(text).toContain('https://nvd.nist.gov/vuln/detail/CVE-2026-142748')
    expect(text).toContain('catalog 2026.12.11 (snapshot), released Dec 11, 2026')
  })
})
