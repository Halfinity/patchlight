import { describe, expect, it } from 'vitest'
import { meetsSeverity, scorerName, severityOf } from '../severity'

const s = (baseScore: number, baseSeverity = '', version = '3.1') => ({ version, baseScore, baseSeverity, vectorString: '', source: 'nvd@nist.gov' })

describe('severityOf', () => {
  it('trusts the published label first', () => {
    expect(severityOf(s(9.8, 'CRITICAL'))).toBe('critical')
    expect(severityOf(s(7.5, 'High'))).toBe('high')
    // CVSS v2 never says critical; NVD's own label is kept.
    expect(severityOf(s(10, 'HIGH', '2.0'))).toBe('high')
  })
  it('falls back to the v3 ranges when no label is published', () => {
    expect(severityOf(s(9.0))).toBe('critical')
    expect(severityOf(s(8.9))).toBe('high')
    expect(severityOf(s(4.0))).toBe('medium')
    expect(severityOf(s(0.1))).toBe('low')
    expect(severityOf(s(0))).toBe('none')
    expect(severityOf(undefined)).toBe('none')
  })
})

describe('meetsSeverity', () => {
  it('is an "at least" test and never passes an unscored entry', () => {
    expect(meetsSeverity(s(9.8, 'CRITICAL'), 'high')).toBe(true)
    expect(meetsSeverity(s(7.1, 'HIGH'), 'critical')).toBe(false)
    expect(meetsSeverity(undefined, 'low')).toBe(false)
    expect(meetsSeverity(undefined, 'any')).toBe(true)
  })
})

describe('scorerName', () => {
  it('names NVD and CNAs in words', () => {
    expect(scorerName('nvd@nist.gov')).toBe('NVD')
    expect(scorerName('psirt@example.com')).toBe('example.com')
    expect(scorerName('134c704f-9b21-4f2e-91b3-4a467353bcc0')).toBe('the assigning CNA')
  })
})
