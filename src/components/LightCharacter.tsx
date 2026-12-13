import type { Bucket } from '../types'

/**
 * The rhythm of a group, drawn the way a chart's List of Lights describes a light:
 * Patch now flashes quickly (Q), Watch gives two flashes then a pause (Fl(2)), Context burns fixed (F).
 * The lit layer animates in CSS and sits still under prefers-reduced-motion.
 */
export function LightCharacter({ bucket }: { bucket: Bucket | 'none' }) {
  const kind = bucket === 'patch-now' ? 'quick' : bucket === 'watch' ? 'group' : bucket === 'context' ? 'fixed' : 'none'
  const bars = kind === 'quick' ? [0, 8, 16, 24, 32, 40, 48] : kind === 'group' ? [0, 10, 36, 46] : [0]
  const width = kind === 'quick' ? 6 : kind === 'group' ? 8 : 56
  return (
    <svg className={`lc lc-${kind}`} viewBox="0 0 56 14" width="56" height="14" aria-hidden="true" focusable="false">
      {bars.map((x) => (
        <rect key={`b${x}`} className="lc-base" x={x} y="4" width={width} height="6" rx="1" />
      ))}
      {bars.map((x) => (
        <rect key={`l${x}`} className="lc-lit" x={x} y="4" width={width} height="6" rx="1" />
      ))}
    </svg>
  )
}
