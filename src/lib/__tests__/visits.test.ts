import { describe, expect, it } from 'vitest'
import { addedSince, newSinceVisit } from '../visits'
import type { TriagedItem } from '../../types'

const item = (id: string, dateAdded: string): TriagedItem => ({
  entry: { cveID: id, vendorProject: 'v', product: 'p', vulnerabilityName: 'n', dateAdded, shortDescription: '', requiredAction: '', dueDate: dateAdded, knownRansomwareCampaignUse: 'Unknown', notes: '' },
  bucket: 'context',
  reasons: [],
  ageDays: 0,
  dueInDays: 0,
  watchHits: [],
})

describe('new since last visit', () => {
  it('counts the visit day itself and later days', () => {
    const visit = new Date('2026-12-10T15:00:00')
    expect(addedSince('2026-12-10', visit)).toBe(true)
    expect(addedSince('2026-12-11', visit)).toBe(true)
    expect(addedSince('2026-12-09', visit)).toBe(false)
    expect(addedSince('not a date', visit)).toBe(false)
  })

  it('returns nothing on a first visit', () => {
    expect(newSinceVisit([item('CVE-2026-1', '2026-12-12')], null).size).toBe(0)
  })

  it('collects the ids added since the visit', () => {
    const ids = newSinceVisit([item('CVE-2026-1', '2026-12-12'), item('CVE-2026-2', '2026-12-01')], new Date('2026-12-10T09:00:00'))
    expect([...ids]).toEqual(['CVE-2026-1'])
  })
})
