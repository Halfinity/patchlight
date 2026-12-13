import { useMemo, useState } from 'react'
import type { CveDetails, CvssSummary, DataProvenance, TriagedItem } from '../types'
import { useCveDetails } from '../hooks/useCveDetails'
import { hrefFor } from '../hooks/useHashRoute'
import { parseNotes } from '../lib/kevNotes'
import { formatDate, formatDateTime, relativeDays } from '../lib/time'
import { BUCKET_META, productLabel } from '../lib/triage'
import { freshness, originLabel } from '../lib/freshness'
import { SEVERITY_LABEL, scorerName, severityOf } from '../lib/severity'
import { Badge } from './Badge'
import { ErrorState } from './States'

interface Props {
  cveId: string
  item: TriagedItem | null
  provenance: DataProvenance
  /** Score from the daily NVD table, shown before (and without) the on-demand lookup. */
  cvss: CvssSummary | null
  cvssAsOf: string | null
  pinned: boolean
  onTogglePin: (id: string) => void
  isFollowing: (term: string) => boolean
  onFollow: (term: string) => void
  onUnfollow: (term: string) => void
  enrichEnabled: boolean
  onEnableEnrich: () => void
}

// NVD tags are Title Case ("Vendor Advisory"); CVE.org tags are lowercase and hyphenated ("vendor-advisory").
const normTag = (t: string) => t.toLowerCase().replace(/[-_]+/g, ' ').trim()
const EXPLOIT_TAGS = new Set(['exploit'])
const FIX_TAGS = new Set(['patch', 'vendor advisory', 'mitigation'])

export function DetailView(props: Props) {
  const { cveId, item, provenance, cvss, cvssAsOf, pinned, onTogglePin, isFollowing, onFollow, onUnfollow, enrichEnabled, onEnableEnrich } = props
  const [attempt, setAttempt] = useState(0)
  const details = useCveDetails(cveId, enrichEnabled, attempt)
  const entry = item?.entry ?? null
  const notes = useMemo(() => parseNotes(entry?.notes), [entry])

  const vendor = entry?.vendorProject.trim() ?? null
  const product = entry?.product.trim() ?? null
  const showProductFollow = product && vendor && product.toLowerCase() !== vendor.toLowerCase() && !/multiple products/i.test(product)

  return (
    <article className="detail" aria-labelledby="detail-title">
      <p className="crumbs">
        <a href={hrefFor({ name: 'queue' })}>Back to the queue</a>
      </p>

      <header className="detail-head">
        <p className="detail-id mono">{cveId}</p>
        <h1 id="detail-title" className="detail-title">
          {entry ? entry.vulnerabilityName : details.status === 'ready' ? summarise(details.details.description) : 'Vulnerability record'}
        </h1>
        {entry && <p className="detail-product">{productLabel(entry)}</p>}
        <div className="detail-actions">
          <button type="button" className={`btn ${pinned ? 'btn-on' : ''}`} onClick={() => onTogglePin(cveId)}>
            {pinned ? 'Unpin from watchlist' : 'Pin to watchlist'}
          </button>
          {vendor && (
            <FollowButton term={vendor} following={isFollowing(vendor)} onFollow={onFollow} onUnfollow={onUnfollow} />
          )}
          {showProductFollow && product && (
            <FollowButton term={product} following={isFollowing(product)} onFollow={onFollow} onUnfollow={onUnfollow} />
          )}
        </div>
      </header>

      <div className="detail-grid">
        <section className="panel" aria-labelledby="why-heading">
          <h2 id="why-heading" className="panel-title">
            {item ? `Why it is in “${BUCKET_META[item.bucket].title}”` : 'Where it stands'}
          </h2>
          {item ? (
            <ol className="reasons" role="list">
              {item.reasons.map((r) => (
                <li key={r.text} className={`reason reason-${r.weight}`}>
                  {r.text}
                  <span className="reason-source">{sourceLabel(r.source)}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="muted">
              Not in the copy of the CISA Known Exploited Vulnerabilities catalog loaded here ({originLabel(provenance).toLowerCase()}, version{' '}
              {provenance.catalogVersion}).{' '}
              {provenance.origin !== 'sample' && freshness(provenance) === 'fresh' && details.status === 'ready' && !details.details.kevMirror
                ? 'CISA has not confirmed in-the-wild exploitation as of that release; that does not mean the issue is harmless.'
                : 'Check the current catalog on cisa.gov before concluding anything; absence from an older or partial copy means little.'}{' '}
              <a href="https://www.cisa.gov/known-exploited-vulnerabilities-catalog" target="_blank" rel="noopener noreferrer">
                Catalog on cisa.gov
              </a>
            </p>
          )}
        </section>

        <section className="panel" aria-labelledby="kev-heading">
          <h2 id="kev-heading" className="panel-title">
            CISA KEV record
            <Badge tone={entry ? 'kev' : 'neutral'}>{entry ? 'Listed' : 'Not listed'}</Badge>
          </h2>
          {entry ? (
            <dl className="facts">
              <div>
                <dt>Added to catalog</dt>
                <dd>
                  {formatDate(entry.dateAdded)} {item && Number.isFinite(item.ageDays) && <span className="muted">({relativeDays(item.ageDays)})</span>}
                </dd>
              </div>
              <div>
                <dt>Remediation due</dt>
                <dd>
                  {formatDate(entry.dueDate)}{' '}
                  {item && Number.isFinite(item.dueInDays) && <span className="muted">({item.dueInDays >= 0 ? relativeDays(-item.dueInDays) : `passed ${relativeDays(-item.dueInDays)}`})</span>}
                </dd>
              </div>
              {cvss && severityOf(cvss) !== 'none' && (
                <div>
                  <dt>Severity (CVSS {cvss.version})</dt>
                  <dd>
                    <strong>{cvss.baseScore.toFixed(1)}</strong> {SEVERITY_LABEL[severityOf(cvss)]}, scored by {scorerName(cvss.source)}{' '}
                    <span className="muted">(NVD table{cvssAsOf ? `, pulled ${formatDate(cvssAsOf)}` : ''})</span>
                  </dd>
                </div>
              )}
              <div>
                <dt>Ransomware campaign use</dt>
                <dd>{entry.knownRansomwareCampaignUse === 'Known' ? 'Known' : 'Unknown (not reported by CISA)'}</dd>
              </div>
              {entry.forensicTriage && (
                <div>
                  <dt>Forensic triage requested</dt>
                  <dd>{entry.forensicTriage}</dd>
                </div>
              )}
              {entry.cwes && entry.cwes.length > 0 && (
                <div>
                  <dt>Weakness</dt>
                  <dd>{entry.cwes.map((c) => <CweLink key={c} id={c} />)}</dd>
                </div>
              )}
              <div className="facts-wide">
                <dt>CISA summary</dt>
                <dd>{entry.shortDescription}</dd>
              </div>
              <div className="facts-wide">
                <dt>Required action</dt>
                <dd>{entry.requiredAction}</dd>
              </div>
            </dl>
          ) : details.status === 'ready' && details.details.kevMirror ? (
            <p className="muted">
              NVD mirrors a KEV listing for this id (added {formatDate(details.details.kevMirror.dateAdded)}, due{' '}
              {formatDate(details.details.kevMirror.dueDate)}).{' '}
              {provenance.origin === 'live'
                ? 'The copy loaded here predates it; reload the data to pick it up.'
                : provenance.origin === 'sample'
                  ? 'The sample subset does not include it.'
                  : 'The snapshot loaded here predates it; it refreshes daily.'}
            </p>
          ) : (
            <p className="muted">No CISA KEV record in the loaded catalog.</p>
          )}
          {notes.links.length > 0 && (
            <>
              <h3 className="panel-subtitle">Links from CISA</h3>
              <ul className="links" role="list">
                {notes.links.filter((l) => safeHttpUrl(l.url)).map((l) => (
                  <li key={l.url}>
                    <a href={l.url} target="_blank" rel="noopener noreferrer">
                      {l.label}
                    </a>
                    <span className="link-host">{host(l.url)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          {notes.remarks.length > 0 && (
            <p className="muted small">
              {notes.remarks.join(' ')}
            </p>
          )}
        </section>

        <section className="panel panel-wide" aria-labelledby="enrich-heading">
          <h2 id="enrich-heading" className="panel-title">
            Severity and description
            {details.status === 'ready' && <Badge tone="neutral">{details.details.provider}</Badge>}
          </h2>
          <Enrichment state={details} enabled={enrichEnabled} onEnable={onEnableEnrich} onRetry={() => setAttempt((a) => a + 1)} cveId={cveId} />
        </section>
      </div>
    </article>
  )
}

function FollowButton({ term, following, onFollow, onUnfollow }: { term: string; following: boolean; onFollow: (t: string) => void; onUnfollow: (t: string) => void }) {
  return (
    <button type="button" className={`btn ${following ? 'btn-on' : ''}`} onClick={() => (following ? onUnfollow(term) : onFollow(term))}>
      {following ? `Unfollow ${term}` : `Follow ${term}`}
    </button>
  )
}

function Enrichment({ state, enabled, onEnable, onRetry, cveId }: { state: ReturnType<typeof useCveDetails>; enabled: boolean; onEnable: () => void; onRetry: () => void; cveId: string }) {
  if (!enabled) {
    return (
      <div className="muted">
        <p>Lookups to NVD and CVE.org are turned off in your preferences, so only the CISA record is shown.</p>
        <button type="button" className="btn btn-small" onClick={onEnable}>
          Turn lookups on
        </button>
      </div>
    )
  }
  switch (state.status) {
    case 'idle':
      return null
    case 'loading':
      return (
        <p className="muted" role="status">
          Asking NVD for the description and CVSS score. Without an API key NVD allows one request about every six seconds, so this can take a
          moment.
        </p>
      )
    case 'not-found':
      return (
        <ErrorState title={`${cveId} was not found at NVD or CVE.org.`}>
          <p>Check the id. Very new ids can take a day or two to appear.</p>
        </ErrorState>
      )
    case 'error':
      return (
        <ErrorState title="The description could not be loaded." onRetry={onRetry}>
          <p>{state.message}</p>
          <p>
            You can read the record directly at{' '}
            <a href={`https://nvd.nist.gov/vuln/detail/${encodeURIComponent(cveId)}`} target="_blank" rel="noopener noreferrer">
              nvd.nist.gov
            </a>
            .
          </p>
        </ErrorState>
      )
    case 'ready':
      return <DetailsBody d={state.details} degraded={state.degraded} />
  }
}

function DetailsBody({ d, degraded }: { d: CveDetails; degraded: string | null }) {
  const exploitRefs = d.references.filter((r) => r.tags.some((t) => EXPLOIT_TAGS.has(normTag(t))))
  const fixRefs = d.references.filter((r) => r.tags.some((t) => FIX_TAGS.has(normTag(t))) && !exploitRefs.includes(r))
  const otherRefs = d.references.filter((r) => !exploitRefs.includes(r) && !fixRefs.includes(r))
  const sev = d.cvss ? d.cvss.baseSeverity.toLowerCase() : 'none'

  return (
    <div className="enrich">
      {degraded && <p className="muted small">{degraded}</p>}
      <div className="enrich-top">
        <div className={`cvss cvss-${sev}`} aria-label={d.cvss ? `CVSS ${d.cvss.version} base score ${d.cvss.baseScore}, ${d.cvss.baseSeverity}` : 'No CVSS score'}>
          {d.cvss ? (
            <>
              <span className="cvss-score">{d.cvss.baseScore.toFixed(1)}</span>
              <span className="cvss-meta">
                {d.cvss.baseSeverity ? `${titleCase(d.cvss.baseSeverity)}, ` : 'No severity label published, '}CVSS {d.cvss.version}
                <br />
                scored by {scorerName(d.cvss.source)}
              </span>
            </>
          ) : (
            <span className="cvss-meta">No CVSS score published yet</span>
          )}
        </div>
        <dl className="facts facts-compact">
          <div>
            <dt>Published</dt>
            <dd>{formatDate(d.published)}</dd>
          </div>
          <div>
            <dt>Last modified</dt>
            <dd>{formatDate(d.lastModified)}</dd>
          </div>
          {d.cwes.length > 0 && (
            <div>
              <dt>Weakness</dt>
              <dd>{d.cwes.map((c) => <CweLink key={c} id={c} />)}</dd>
            </div>
          )}
          <div>
            <dt>Source</dt>
            <dd>
              <a href={d.providerUrl} target="_blank" rel="noopener noreferrer">
                {d.provider} record
              </a>
              <span className="muted"> (fetched {formatDateTime(d.fetchedAt)})</span>
            </dd>
          </div>
        </dl>
      </div>
      {d.cvss?.vectorString && <p className="mono small vector">{d.cvss.vectorString}</p>}
      {d.description && <p className="enrich-desc">{d.description}</p>}

      {fixRefs.length > 0 && <RefList title="Fixes and advisories" refs={fixRefs} />}
      {exploitRefs.length > 0 && (
        <RefList title="Public exploit references" refs={exploitRefs} note="Tagged as exploit material by the source. Listed for defensive research only; Patchlight does not fetch, store or run anything from these links." />
      )}
      {otherRefs.length > 0 && <RefList title="Other references" refs={otherRefs} collapsible />}
    </div>
  )
}

function safeHttpUrl(url: string): boolean {
  try {
    const u = new URL(url)
    return u.protocol === 'https:' || u.protocol === 'http:'
  } catch {
    return false
  }
}

function RefList({ title, refs: allRefs, note, collapsible }: { title: string; refs: CveDetails['references']; note?: string; collapsible?: boolean }) {
  const refs = allRefs.filter((r) => safeHttpUrl(r.url))
  if (refs.length === 0) return null
  const list = (
    <ul className="links" role="list">
      {refs.map((r) => (
        <li key={r.url}>
          <a href={r.url} target="_blank" rel="noopener noreferrer">
            {host(r.url)}
          </a>
          <span className="link-host">{r.tags.filter((t) => t !== 'Third Party Advisory').join(', ') || r.source}</span>
        </li>
      ))}
    </ul>
  )
  if (collapsible) {
    return (
      <details className="refs">
        <summary>
          {title} ({refs.length})
        </summary>
        {list}
      </details>
    )
  }
  return (
    <div className="refs">
      <h3 className="panel-subtitle">{title}</h3>
      {note && <p className="muted small">{note}</p>}
      {list}
    </div>
  )
}

function CweLink({ id }: { id: string }) {
  const n = id.replace(/^CWE-/, '')
  return (
    <a className="cwe" href={`https://cwe.mitre.org/data/definitions/${encodeURIComponent(n)}.html`} target="_blank" rel="noopener noreferrer">
      {id}
    </a>
  )
}

function sourceLabel(s: TriagedItem['reasons'][number]['source']): string {
  switch (s) {
    case 'cisa-kev':
      return 'CISA KEV'
    case 'watchlist':
      return 'your watchlist'
    case 'epss':
      return 'FIRST EPSS'
    case 'nvd':
      return 'NVD'
  }
}

function host(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

/** NVD identifies scorers by e-mail address; show something a reader recognises instead. */
function titleCase(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase()
}

function summarise(desc: string | null): string {
  if (!desc) return 'Vulnerability record'
  const first = desc.split(/(?<=\.)\s/)[0]
  return first.length > 140 ? `${first.slice(0, 137)}...` : first
}
