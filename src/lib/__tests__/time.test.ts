import { describe, expect, it } from 'vitest'
import { daysBetween, formatDate, parseIsoDate, relativeDays } from '../time'

describe('time', () => {
  it('parses YYYY-MM-DD as UTC midnight', () => {
    expect(parseIsoDate('2026-12-11')?.toISOString()).toBe('2026-12-11T00:00:00.000Z')
    expect(parseIsoDate('2026-12-11T20:18:40.5654Z')?.toISOString()).toBe('2026-12-11T00:00:00.000Z')
    expect(parseIsoDate('')).toBeNull()
    expect(parseIsoDate('not a date')).toBeNull()
  })

  it('counts whole days', () => {
    expect(daysBetween(new Date('2026-12-01T00:00:00Z'), new Date('2026-12-12T00:00:00Z'))).toBe(11)
    expect(daysBetween(new Date('2026-12-12T00:00:00Z'), new Date('2026-12-01T00:00:00Z'))).toBe(-11)
  })

  it('phrases relative days for people', () => {
    expect(relativeDays(0)).toBe('today')
    expect(relativeDays(1)).toBe('yesterday')
    expect(relativeDays(-1)).toBe('tomorrow')
    expect(relativeDays(3)).toBe('3 days ago')
    expect(relativeDays(-5)).toBe('in 5 days')
    expect(relativeDays(21)).toBe('3 weeks ago')
    expect(relativeDays(400)).toBe('13 months ago')
    expect(relativeDays(800)).toBe('2 years ago')
  })

  it('formats dates in UTC so a due date never shifts by time zone', () => {
    expect(formatDate('2026-12-12')).toBe('Dec 12, 2026')
    expect(formatDate(null)).toBe('unknown date')
  })
})
