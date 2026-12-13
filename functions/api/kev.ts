/**
 * Optional Cloudflare Pages Function: proxies the CISA KEV catalog to the same origin with a one-hour edge cache.
 *
 * Deploying on Cloudflare Pages picks this up automatically at /api/kev (free tier: 100,000 requests/day).
 * On any other static host the route simply 404s and the app falls back to the committed snapshot.
 * No secrets, no keys; the function only forwards a public file.
 */
const SOURCE = 'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json'
const EDGE_TTL_SECONDS = 3600

interface PagesContext {
  request: Request
  waitUntil(promise: Promise<unknown>): void
}

declare const caches: { default: Cache }

export const onRequestGet = async (context: PagesContext): Promise<Response> => {
  const cache = caches.default
  const cacheKey = new Request(new URL(context.request.url).origin + '/api/kev', { method: 'GET' })
  const cached = await cache.match(cacheKey)
  if (cached) return withHeaders(cached, 'HIT')

  const upstream = await fetch(SOURCE, { headers: { accept: 'application/json' } })
  if (!upstream.ok) {
    return new Response(JSON.stringify({ error: `CISA responded ${upstream.status}` }), {
      status: 502,
      headers: { 'content-type': 'application/json' },
    })
  }
  const contentType = upstream.headers.get('content-type') ?? ''
  const body = await upstream.text()
  let count = 0
  try {
    const parsed = JSON.parse(body) as { vulnerabilities?: unknown }
    count = Array.isArray(parsed.vulnerabilities) ? parsed.vulnerabilities.length : 0
  } catch {
    count = 0
  }
  if (!contentType.includes('json') || count < 100) {
    return new Response(JSON.stringify({ error: 'CISA response was not a KEV catalog' }), {
      status: 502,
      headers: { 'content-type': 'application/json' },
    })
  }
  const response = new Response(body, {
    status: 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': `public, max-age=${EDGE_TTL_SECONDS}`,
      'x-patchlight-upstream-last-modified': upstream.headers.get('last-modified') ?? '',
      'x-patchlight-fetched-at': new Date().toISOString(),
    },
  })
  context.waitUntil(cache.put(cacheKey, response.clone()))
  return withHeaders(response, 'MISS')
}

function withHeaders(res: Response, cacheStatus: string): Response {
  // Same-origin only: the app that ships with this function is the only intended caller.
  const out = new Response(res.body, res)
  out.headers.set('x-patchlight-cache', cacheStatus)
  return out
}
