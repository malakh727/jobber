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

// Search results barely move minute to minute, so a short edge cache absorbs
// repeat queries (pagination back-and-forth, several visitors) and keeps us
// further from Himalayas' rate limits.
const CACHE_TTL_SECONDS = 300;

export const onRequest: PagesFunction = async (context) => {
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
    const hit = new Response(cached.body, cached);
    hit.headers.set('X-Proxy-Cache', 'HIT');
    return hit;
  }

  const upstreamHeaders = new Headers();
  for (const name of FORWARDED_REQUEST_HEADERS) {
    const value = request.headers.get(name);
    if (value) upstreamHeaders.set(name, value);
  }
  if (!upstreamHeaders.has('accept')) upstreamHeaders.set('accept', DEFAULT_ACCEPT);
  if (!upstreamHeaders.has('user-agent')) upstreamHeaders.set('user-agent', DEFAULT_USER_AGENT);

  let upstream: Response;
  try {
    upstream = await fetch(upstreamUrl.toString(), { method: 'GET', headers: upstreamHeaders });
  } catch {
    return new Response('Bad Gateway', { status: 502 });
  }

  const responseHeaders = new Headers();
  for (const name of FORWARDED_RESPONSE_HEADERS) {
    const value = upstream.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }
  responseHeaders.set(
    'Cache-Control',
    upstream.status === 200 ? `public, max-age=${CACHE_TTL_SECONDS}` : 'no-store',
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
    context.waitUntil(cache.put(cacheKey, response.clone()));
  }

  return response;
};
