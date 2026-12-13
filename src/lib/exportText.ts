import type { Bucket, CvssSummary, DataProvenance, TriagedItem } from '../types'
import { formatDate } from './time'
import { SEVERITY_LABEL, severityOf } from './severity'
import { BUCKET_META, productLabel } from './triage'
import { originLabel } from './freshness'

/**
 * A group as plain text, ready to paste into a ticket, a chat or an e-mail.
 * Every line is a fact from the catalog plus the rule that placed it; the footer says which copy it came from.
 */
export function groupAsText(
  bucket: Bucket,
  items: TriagedItem[],
  provenance: DataProvenance,
  generatedAt: Date,
  cvss: Map<string, CvssSummary> = new Map(),
): string {
  const meta = BUCKET_META[bucket]
  const lines: string[] = []
  lines.push(`Patchlight: ${meta.title} (${items.length} ${items.length === 1 ? 'entry' : 'entries'})`)
  lines.push('')
  items.forEach((item, i) => {
    const e = item.entry
    const primary = item.reasons.find((r) => r.weight === 'primary') ?? item.reasons[0]
    const flags: string[] = []
    const score = cvss.get(e.cveID)
    if (score && severityOf(score) !== 'none') flags.push(`CVSS ${score.version} ${score.baseScore.toFixed(1)} ${SEVERITY_LABEL[severityOf(score)].toLowerCase()}`)
    if (e.knownRansomwareCampaignUse === 'Known') flags.push('ransomware use known')
    if (item.watchHits.length > 0) flags.push(`matches ${item.watchHits.join(', ')}`)
    lines.push(`${i + 1}. ${e.cveID}  ${e.vulnerabilityName}`)
    lines.push(`   ${productLabel(e)}`)
    lines.push(`   Added ${formatDate(e.dateAdded)}, CISA due ${formatDate(e.dueDate)}${flags.length ? `, ${flags.join(', ')}` : ''}`)
    if (primary) lines.push(`   Why: ${primary.text}`)
    lines.push(`   https://nvd.nist.gov/vuln/detail/${e.cveID}`)
    lines.push('')
  })
  lines.push(
    `Source: CISA Known Exploited Vulnerabilities catalog ${provenance.catalogVersion} (${originLabel(provenance).toLowerCase()}), released ${formatDate(provenance.dateReleased)}. Generated ${formatDate(generatedAt.toISOString())} by Patchlight. Due dates are CISA's dates for US federal agencies.${cvss.size > 0 ? ' CVSS scores from NVD.' : ''}`,
  )
  return lines.join('\n')
}
