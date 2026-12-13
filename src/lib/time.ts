const DAY_MS = 86_400_000

/** Parse a YYYY-MM-DD date as UTC midnight. Returns null for anything unparsable. */
export function parseIsoDate(value: string | null | undefined): Date | null {
  if (!value) return null
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (!m) {
    const d = new Date(value)
    return Number.isNaN(d.getTime()) ? null : d
  }
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])))
  return Number.isNaN(d.getTime()) ? null : d
}

/** Whole days from `from` to `to` (positive when `to` is later). */
export function daysBetween(from: Date, to: Date): number {
  return Math.round((to.getTime() - from.getTime()) / DAY_MS)
}

/** UTC midnight of the given instant's UTC date. */
export function startOfUtcDay(d: Date): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()))
}

/**
 * The reader's local calendar date, expressed as UTC midnight so it can be compared with CISA's
 * YYYY-MM-DD dates (which parse to UTC midnight). "Due today" then flips at the reader's midnight.
 */
export function localCalendarDay(d: Date): Date {
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
}

/** "today", "yesterday", "3 days ago", "2 weeks ago", "4 months ago", "2 years ago". */
export function relativeDays(days: number): string {
  const abs = Math.abs(days)
  const past = days >= 0
  if (abs === 0) return 'today'
  if (abs === 1) return past ? 'yesterday' : 'tomorrow'
  let unit: string
  let n: number
  if (abs < 14) {
    unit = 'day'
    n = abs
  } else if (abs < 60) {
    unit = 'week'
    n = Math.round(abs / 7)
  } else if (abs < 700) {
    unit = 'month'
    n = Math.round(abs / 30.4)
  } else {
    unit = 'year'
    n = Math.round(abs / 365.25)
  }
  const label = `${n} ${unit}${n === 1 ? '' : 's'}`
  return past ? `${label} ago` : `in ${label}`
}

const longDate = new Intl.DateTimeFormat('en', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })
const longDateTime = new Intl.DateTimeFormat('en', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

export function formatDate(value: string | Date | null | undefined): string {
  const d = value instanceof Date ? value : parseIsoDate(value)
  return d ? longDate.format(d) : 'unknown date'
}

export function formatDateTime(value: string | Date | null | undefined): string {
  const d = value instanceof Date ? value : value ? new Date(value) : null
  return d && !Number.isNaN(d.getTime()) ? longDateTime.format(d) : 'unknown time'
}

/** Hours elapsed since an ISO timestamp; Infinity if unparsable. */
export function hoursSince(iso: string | null | undefined, now = new Date()): number {
  if (!iso) return Infinity
  const t = new Date(iso).getTime()
  if (Number.isNaN(t)) return Infinity
  return (now.getTime() - t) / 3_600_000
}
