import type { CvssSummary } from '../types'

/** CVSS qualitative rating. "none" means no score is published. */
export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'none'

export const SEVERITY_RANK: Record<Severity, number> = { critical: 4, high: 3, medium: 2, low: 1, none: 0 }

export const SEVERITY_LABEL: Record<Severity, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
  none: 'Not scored',
}

/** NVD's own label when it has one; otherwise the CVSS v3/v4 ranges (v2 never says "critical", and NVD's label is kept). */
export function severityOf(cvss: CvssSummary | null | undefined): Severity {
  if (!cvss) return 'none'
  const label = cvss.baseSeverity.trim().toLowerCase()
  if (label === 'critical' || label === 'high' || label === 'medium' || label === 'low') return label
  const s = cvss.baseScore
  if (s >= 9) return 'critical'
  if (s >= 7) return 'high'
  if (s >= 4) return 'medium'
  if (s > 0) return 'low'
  return 'none'
}

/** "At least this severe". Entries without a score never pass a severity filter. */
export type MinSeverity = 'any' | 'critical' | 'high' | 'medium' | 'low'

export function meetsSeverity(cvss: CvssSummary | null | undefined, min: MinSeverity): boolean {
  if (min === 'any') return true
  return SEVERITY_RANK[severityOf(cvss)] >= SEVERITY_RANK[min]
}

/** Who published the chosen metric, in words a reader can place: NVD itself, a CNA by its domain, or an unnamed CNA. */
export function scorerName(source: string): string {
  if (!source) return 'an unknown source'
  if (source === 'nvd@nist.gov') return 'NVD'
  if (source === 'CNA' || /^cna$/i.test(source)) return 'the assigning CNA'
  const at = source.indexOf('@')
  if (at > 0) return source.slice(at + 1)
  if (/^[0-9a-f-]{36}$/i.test(source)) return 'the assigning CNA'
  return source
}
