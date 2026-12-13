import { describe, expect, it } from 'vitest'
import { parseNotes } from '../kevNotes'

describe('parseNotes', () => {
  it('splits CISA notes into labelled links and remarks', () => {
    const notes =
      'This vulnerability could affect an open-source component. For more information, please see: ; https://github.com/vitejs/vite/security/advisories/GHSA-x ; BOD 26-04: https://www.cisa.gov/news-events/directives/bod-26-04 ; https://nvd.nist.gov/vuln/detail/CVE-2026-140097'
    const { links, remarks } = parseNotes(notes)
    expect(remarks).toEqual(['This vulnerability could affect an open-source component. For more information, please see'])
    expect(links).toEqual([
      { url: 'https://github.com/vitejs/vite/security/advisories/GHSA-x', label: 'github.com', kind: 'other' },
      { url: 'https://www.cisa.gov/news-events/directives/bod-26-04', label: 'BOD 26-04', kind: 'cisa' },
      { url: 'https://nvd.nist.gov/vuln/detail/CVE-2026-140097', label: 'NVD record', kind: 'nvd' },
    ])
  })

  it('labels vendor links and strips trailing punctuation', () => {
    const { links } = parseNotes('https://www.fortiguard.com/psirt/FG-IR-26-290. ; https://nvd.nist.gov/vuln/detail/CVE-1')
    expect(links[0]).toEqual({ url: 'https://www.fortiguard.com/psirt/FG-IR-26-290', label: 'Vendor advisory', kind: 'vendor' })
  })

  it('handles empty notes', () => {
    expect(parseNotes(undefined)).toEqual({ links: [], remarks: [] })
  })
})
