import type { CvssSummary, EpssScore, TriagedItem } from '../types'
import { hrefFor } from '../hooks/useHashRoute'
import { productLabel } from '../lib/triage'
import { SEVERITY_LABEL, scorerName, severityOf } from '../lib/severity'
import { Badge } from './Badge'

interface Props {
  item: TriagedItem
  pinned: boolean
  onTogglePin: (id: string) => void
  epss?: EpssScore
  /** CVSS base score from the daily NVD table. */
  cvss?: CvssSummary
  /** Added to the catalog since the reader's previous visit. */
  isNew?: boolean
}

export function VulnRow({ item, pinned, onTogglePin, epss, cvss, isNew = false }: Props) {
  const { entry } = item
  const primary = item.reasons.find((r) => r.weight === 'primary') ?? item.reasons[0]
  const ransomware = entry.knownRansomwareCampaignUse === 'Known'
  const dueSoon = item.bucket === 'patch-now' && item.dueInDays >= 0
  const sev = severityOf(cvss)

  return (
    <li className={`row row-${item.bucket}${isNew ? ' row-new' : ''}`}>
      <span className="row-id">
        {isNew && <span className="row-new-mark">New since your last visit: </span>}
        {entry.cveID}
      </span>
      <div className="row-main">
        <a className="row-title" href={hrefFor({ name: 'cve', id: entry.cveID })}>
          {entry.vulnerabilityName}
        </a>
        <span className="row-product">{productLabel(entry)}</span>
        {primary && <p className="row-why">{primary.text}</p>}
      </div>
      <div className="row-side">
        {cvss && sev !== 'none' && (
          <Badge tone={sev} title={`CVSS ${cvss.version} base score ${cvss.baseScore.toFixed(1)}, scored by ${scorerName(cvss.source)}, via NVD`}>
            <span className="badge-score">{cvss.baseScore.toFixed(1)}</span> {SEVERITY_LABEL[sev]}
            <span className="visually-hidden">, CVSS {cvss.version} base score</span>
          </Badge>
        )}
        <Badge tone="kev" title="Listed in the CISA Known Exploited Vulnerabilities catalog">
          CISA KEV
        </Badge>
        {dueSoon && (
          <Badge tone="due" title="CISA remediation due date for federal agencies">
            {item.dueInDays === 0 ? 'Due today' : item.dueInDays === 1 ? 'Due tomorrow' : `Due in ${item.dueInDays} days`}
          </Badge>
        )}
        {ransomware && (
          <Badge tone="ransomware" title="CISA reports known use in ransomware campaigns">
            Ransomware
          </Badge>
        )}
        {item.watchHits.length > 0 && (
          <Badge tone="watch" title={`Matches your watchlist: ${item.watchHits.join(', ')}`}>
            Following
          </Badge>
        )}
        {epss && (
          <span className="row-epss">
            EPSS {Math.round(epss.epss * 100)}%<span className="visually-hidden"> chance of exploitation attempts in the next 30 days, from FIRST</span>
          </span>
        )}
      </div>
      <button
        type="button"
        className={`pin ${pinned ? 'pin-on' : ''}`}
        onClick={() => onTogglePin(entry.cveID)}
        aria-pressed={pinned}
        aria-label={`Pin ${entry.cveID} to your watchlist`}
        title={pinned ? 'Pinned (click to unpin)' : 'Pin to watchlist'}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M4 2.5h8v11.5l-4-3-4 3z" fill={pinned ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      </button>
    </li>
  )
}
