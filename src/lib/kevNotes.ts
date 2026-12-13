/** Turn CISA's free-text "notes" field into labelled links. CISA separates items with " ; ". */

export interface NoteLink {
  url: string
  label: string
  kind: 'nvd' | 'cisa' | 'vendor' | 'other'
}

const URL_RE = /https?:\/\/[^\s;]+/g

export function parseNotes(notes: string | undefined): { links: NoteLink[]; remarks: string[] } {
  const links: NoteLink[] = []
  const remarks: string[] = []
  if (!notes) return { links, remarks }
  for (const rawSegment of notes.split(' ; ')) {
    const segment = rawSegment.trim()
    if (!segment) continue
    const urls = segment.match(URL_RE)
    if (!urls) {
      remarks.push(segment.replace(/:\s*$/, ''))
      continue
    }
    const prefix = segment.slice(0, segment.indexOf(urls[0])).replace(/[:\s]+$/, '').trim()
    for (const url of urls) {
      const clean = url.replace(/[.,)]+$/, '')
      if (links.some((l) => l.url === clean)) continue
      links.push({ url: clean, label: prefix || defaultLabel(clean), kind: classify(clean) })
    }
  }
  return { links, remarks }
}

function host(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

function classify(url: string): NoteLink['kind'] {
  const h = host(url)
  if (h === 'nvd.nist.gov') return 'nvd'
  if (h.endsWith('cisa.gov')) return 'cisa'
  if (h.endsWith('github.com') || h.endsWith('mitre.org') || h.endsWith('cve.org')) return 'other'
  return 'vendor'
}

function defaultLabel(url: string): string {
  switch (classify(url)) {
    case 'nvd':
      return 'NVD record'
    case 'cisa':
      return 'CISA guidance'
    case 'vendor':
      return 'Vendor advisory'
    default:
      return host(url)
  }
}
