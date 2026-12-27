// Production twin of the Vite dev/preview proxy in vite.config.ts: Himalayas'
// API sends no CORS headers, so the app calls same-origin /api/himalayas/*
// and this Pages Function relays it to https://himalayas.app/jobs/api/*.
// Read the comments in vite.config.ts for why the header handling is this
// strict — Himalayas sits behind Cloudflare bot scoring, and forwarding the
// browser's own headers or cookies is what got requests challenged.

const UPSTREAM_ORIGIN = 'https://himalayas.app';
const UPSTREAM_BASE_PATH = '/jobs/api';
const ROUTE_PREFIX = /^\/api\/himalayas/;

const DEFAULT_ACCEPT = 'application/json';
const DEFAULT_USER_AGENT = 'Jobbr/1.0 (job board demo)';

// Same allowlist as the Vite proxy minus Host/Connection, which fetch() sets
// itself. Everything else the browser sent (Cookie, Referer, Sec-Fetch-*,
// Sec-CH-UA-*, ...) is dropped.
const FORWARDED_REQUEST_HEADERS = ['accept', 'user-agent'] as const;

// Only these upstream headers reach the browser. That drops Set-Cookie (see
// vite.config.ts) and also Himalayas' NEL/Report-To, which would otherwise ask
// browsers to report this site's network errors to Himalayas' endpoint.
const FORWARDED_RESPONSE_HEADERS = ['content-type', 'retry-after'] as const;

// Himalayas caches its own responses for an hour or more, so asking again
// sooner gains nothing. Results stay stored for a day beyond that, to be served
// if Himalayas rate limits us or goes down.
const FRESH_SECONDS = 60 * 60;
const KEEP_SECONDS = 24 * 60 * 60;
const BROWSER_CACHE_CONTROL = 'public, max-age=300';
const FETCHED_AT_HEADER = 'X-Fetched-At';

interface Env {
  // Optional. Without a key, requests count against a small daily allowance
  // that other sites on Cloudflare's shared IPs can use up. See DEPLOY.md.
  HIMALAYAS_API_KEY?: string;
}

function fromCache(cached: Response, state: 'HIT' | 'STALE'): Response {
  const response = new Response(cached.body, cached);
  response.headers.delete(FETCHED_AT_HEADER);
  response.headers.set('Cache-Control', state === 'HIT' ? BROWSER_CACHE_CONTROL : 'no-store');
  response.headers.set('X-Proxy-Cache', state);
  return response;
}

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request } = context;

  if (request.method !== 'GET') {
    return new Response('Method Not Allowed', {
      status: 405,
      headers: { Allow: 'GET' },
    });
  }

  const incomingUrl = new URL(request.url);
  const upstreamUrl = new URL(
    UPSTREAM_BASE_PATH + incomingUrl.pathname.replace(ROUTE_PREFIX, '') + incomingUrl.search,
    UPSTREAM_ORIGIN,
  );
  // Belt and braces: never let a crafted path (e.g. %2e%2e segments) reach
  // anything on himalayas.app outside the jobs API.
  const { pathname } = upstreamUrl;
  if (pathname !== UPSTREAM_BASE_PATH && !pathname.startsWith(`${UPSTREAM_BASE_PATH}/`)) {
    return new Response('Not Found', { status: 404 });
  }

  const cache = caches.default;
  const cacheKey = new Request(upstreamUrl.toString(), { method: 'GET' });
  const cached = await cache.match(cacheKey);
  if (cached) {
    const ageMs = Date.now() - Number(cached.headers.get(FETCHED_AT_HEADER));
    if (ageMs < FRESH_SECONDS * 1000) return fromCache(cached, 'HIT');
  }

  const upstreamHeaders = new Headers();
  for (const name of FORWARDED_REQUEST_HEADERS) {
    const value = request.headers.get(name);
    if (value) upstreamHeaders.set(name, value);
  }
  if (!upstreamHeaders.has('accept')) upstreamHeaders.set('accept', DEFAULT_ACCEPT);
  if (!upstreamHeaders.has('user-agent')) upstreamHeaders.set('user-agent', DEFAULT_USER_AGENT);
  if (context.env.HIMALAYAS_API_KEY) {
    upstreamHeaders.set('authorization', `Bearer ${context.env.HIMALAYAS_API_KEY}`);
  }

  let upstream: Response;
  try {
    upstream = await fetch(upstreamUrl.toString(), { method: 'GET', headers: upstreamHeaders });
  } catch {
    if (cached) return fromCache(cached, 'STALE');
    return new Response('Bad Gateway', { status: 502 });
  }

  // A 400 means the search itself is invalid, so it is passed on. Any other
  // failure is about us or Himalayas, and an older result beats none.
  if (!upstream.ok && upstream.status !== 400) {
    console.error(`Himalayas answered ${upstream.status}${cached ? ', serving an older result' : ''}`);
    if (cached) return fromCache(cached, 'STALE');
  }

  const responseHeaders = new Headers();
  for (const name of FORWARDED_RESPONSE_HEADERS) {
    const value = upstream.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }
  responseHeaders.set(
    'Cache-Control',
    upstream.status === 200 ? BROWSER_CACHE_CONTROL : 'no-store',
  );
  responseHeaders.set('X-Proxy-Cache', 'MISS');

  const response = new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  });

  // Only clean 200s are cached — never a 403 challenge page, a 429, or a 400
  // for a bad filter value.
  if (upstream.status === 200) {
    const stored = new Response(response.clone().body, response);
    stored.headers.set('Cache-Control', `public, max-age=${FRESH_SECONDS + KEEP_SECONDS}`);
    stored.headers.set(FETCHED_AT_HEADER, String(Date.now()));
    context.waitUntil(cache.put(cacheKey, stored));
  }

  return response;
};
