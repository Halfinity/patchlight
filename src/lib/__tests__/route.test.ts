import { describe, expect, it } from 'vitest'
import { hrefFor, parseHash } from '../../hooks/useHashRoute'

describe('hash routes', () => {
  it('parses the four pages', () => {
    expect(parseHash('')).toEqual({ name: 'queue' })
    expect(parseHash('#/')).toEqual({ name: 'queue' })
    expect(parseHash('#/about')).toEqual({ name: 'about' })
    expect(parseHash('#/watchlist')).toEqual({ name: 'watchlist' })
    expect(parseHash('#/cve/cve-2026-142748')).toEqual({ name: 'cve', id: 'CVE-2026-142748' })
  })

  it('rejects ids that are not CVE ids', () => {
    expect(parseHash('#/cve/not-an-id')).toEqual({ name: 'queue' })
    expect(parseHash('#/cve/%E0%A4%A')).toEqual({ name: 'queue' })
  })

  it('carries a shared watchlist in the query', () => {
    expect(parseHash('#/watchlist?follow=Fortinet,Cisco&pin=CVE-2026-142748')).toEqual({
      name: 'watchlist',
      share: { following: ['Fortinet', 'Cisco'], pinned: ['CVE-2026-142748'] },
    })
    expect(parseHash('#/watchlist?follow=')).toEqual({ name: 'watchlist' })
  })

  it('builds hrefs without the query', () => {
    expect(hrefFor({ name: 'watchlist', share: { following: ['x'], pinned: [] } })).toBe('#/watchlist')
    expect(hrefFor({ name: 'cve', id: 'CVE-2026-1' })).toBe('#/cve/CVE-2026-1')
  })
})
