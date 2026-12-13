import { useMemo } from 'react'
import type { TriagedItem } from '../types'
import { daysBetween, localCalendarDay, parseIsoDate, startOfUtcDay } from '../lib/time'

const WEEKS = 12
const nf = new Intl.NumberFormat('en')

interface Props {
  items: TriagedItem[]
  now: Date
}

/**
 * Additions to the catalog per week for the last twelve weeks, drawn as plain columns.
 * It answers one question at a glance: is the catalog unusually busy right now?
 */
export function Activity({ items, now }: Props) {
  const weeks = useMemo(() => {
    const today = localCalendarDay(now)
    const counts = new Array<number>(WEEKS).fill(0)
    const ransom = new Array<number>(WEEKS).fill(0)
    for (const item of items) {
      const added = parseIsoDate(item.entry.dateAdded)
      if (!added) continue
      const age = daysBetween(startOfUtcDay(added), today)
      if (age < 0) continue
      const w = Math.floor(age / 7)
      if (w >= WEEKS) continue
      counts[WEEKS - 1 - w] += 1
      if (item.entry.knownRansomwareCampaignUse === 'Known') ransom[WEEKS - 1 - w] += 1
    }
    return counts.map((n, i) => ({ n, ransom: ransom[i], weeksAgo: WEEKS - 1 - i }))
  }, [items, now])

  const max = Math.max(1, ...weeks.map((w) => w.n))
  const total = weeks.reduce((s, w) => s + w.n, 0)
  if (total === 0) return null
  const thisWeek = weeks[WEEKS - 1].n
  const label = (w: { n: number; ransom: number; weeksAgo: number }) =>
    `${w.weeksAgo === 0 ? 'This week' : w.weeksAgo === 1 ? 'Last week' : `${w.weeksAgo} weeks ago`}: ${nf.format(w.n)} added${w.ransom ? `, ${w.ransom} with ransomware use` : ''}`

  return (
    <figure className="activity">
      <figcaption className="activity-caption">
        <span>
          <strong>{nf.format(total)}</strong> added in the last {WEEKS} weeks, <strong>{nf.format(thisWeek)}</strong> this week
        </span>
        <span className="activity-key">
          <span className="activity-key-swatch" aria-hidden="true" /> ransomware use known
        </span>
      </figcaption>
      <div className="activity-bars" role="img" aria-label={`Additions per week, oldest first: ${weeks.map((w) => w.n).join(', ')}`}>
        {weeks.map((w) => (
          <div key={w.weeksAgo} className="activity-col" title={label(w)}>
            <div className="activity-bar" style={{ height: `${Math.round((w.n / max) * 100)}%` }}>
              {w.ransom > 0 && <div className="activity-bar-ransom" style={{ height: `${Math.round((w.ransom / w.n) * 100)}%` }} />}
            </div>
          </div>
        ))}
      </div>
      <table className="visually-hidden">
        <caption>Additions per week</caption>
        <tbody>
          {weeks.map((w) => (
            <tr key={w.weeksAgo}>
              <th scope="row">{w.weeksAgo === 0 ? 'This week' : `${w.weeksAgo} weeks ago`}</th>
              <td>{w.n}</td>
              <td>{w.ransom} with ransomware use</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
