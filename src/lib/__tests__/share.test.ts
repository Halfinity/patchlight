import { describe, expect, it } from 'vitest'
import { parseShare, shareDiff, shareQuery, shareUrl } from '../share'

describe('share links', () => {
  it('round-trips a watchlist through the query string', () => {
    const watch = { following: ['Fortinet', 'Cisco Systems'], pinned: ['CVE-2026-142748'] }
    const q = shareQuery(watch)
    expect(parseShare(q)).toEqual(watch)
  })

  it('drops junk, duplicates and invalid ids', () => {
    const s = parseShare('follow=Fortinet,fortinet,%20,x&pin=cve-2026-142748,notacve,CVE-2026-142748')
    expect(s).toEqual({ following: ['Fortinet'], pinned: ['CVE-2026-142748'] })
  })

  it('returns null when the link carries nothing', () => {
    expect(parseShare('')).toBeNull()
    expect(parseShare('follow=&pin=')).toBeNull()
    expect(parseShare('other=1')).toBeNull()
  })

  it('builds an absolute watchlist link and nothing when empty', () => {
    expect(shareUrl({ following: ['Zyxel'], pinned: [] }, 'https://example.test', '/')).toBe('https://example.test/#/watchlist?follow=Zyxel')
    expect(shareUrl({ following: [], pinned: [] }, 'https://example.test', '/')).toBe('')
  })

  it('reports only what the link would add', () => {
    const diff = shareDiff({ following: ['Fortinet', 'Cisco'], pinned: ['CVE-2026-1', 'CVE-2026-2'] }, { following: ['fortinet'], pinned: ['CVE-2026-2'] })
    expect(diff).toEqual({ following: ['Cisco'], pinned: ['CVE-2026-1'] })
  })
})
