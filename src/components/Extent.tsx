import type { Bucket, TriagedItem } from '../types'
import { BUCKET_META } from '../lib/triage'

const nf = new Intl.NumberFormat('en')
const ORDER: Bucket[] = ['patch-now', 'watch', 'context']

interface Props {
  grouped: Record<Bucket, TriagedItem[]>
  total: number
  bucket: Bucket | 'all'
  onBucket: (b: Bucket | 'all') => void
}

/**
 * The three groups drawn to scale, so the reader sees how small the urgent set is against the
 * whole catalog. The legend buttons scope the queue to one group; pressing the active one clears it.
 */
export function Extent({ grouped, total, bucket, onBucket }: Props) {
  if (total === 0) return null
  const parts = ORDER.map((b) => ({ bucket: b, count: grouped[b].length, title: BUCKET_META[b].title }))
  const figure = parts.map((p) => `${p.title} ${nf.format(p.count)}`).join(', ')
  return (
    <div className="extent">
      <div className="extent-legend" role="group" aria-label="Scope the queue to one group">
        {parts.map((p) => (
          <button
            key={p.bucket}
            type="button"
            className="extent-btn"
            aria-pressed={bucket === p.bucket}
            onClick={() => onBucket(bucket === p.bucket ? 'all' : p.bucket)}
          >
            <span className={`extent-swatch extent-swatch-${p.bucket}`} aria-hidden="true" />
            {p.title} <strong>{nf.format(p.count)}</strong>
          </button>
        ))}
      </div>
      <div className="extent-bar" role="img" aria-label={`Of ${nf.format(total)} entries: ${figure}`}>
        {parts.map((p) => (
          <span key={p.bucket} className={`extent-seg extent-seg-${p.bucket}`} style={{ flexGrow: p.count }} />
        ))}
      </div>
    </div>
  )
}
