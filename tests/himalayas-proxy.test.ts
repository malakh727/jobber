import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { onRequest } from '../functions/api/himalayas/[[path]].ts';

const URL_ = 'https://jobbr.test/api/himalayas/search?sort=relevant&page=1';
const MINUTE = 60_000;

let store: Map<string, Response>;
let calls: { url: string; headers: Headers }[];
let upstream: () => Response | Promise<Response>;
let now: number;

const jobs = (body = '{"jobs":[1]}') =>
  new Response(body, { status: 200, headers: { 'content-type': 'application/json' } });
const limited = () =>
  new Response('{"ok":false}', { status: 429, headers: { 'retry-after': '11103' } });

beforeEach(() => {
  store = new Map();
  calls = [];
  upstream = () => jobs();
  now = Date.UTC(2026, 11, 27);
  Date.now = () => now;
  const g = globalThis as unknown as Record<string, unknown>;
  g.caches = {
    default: {
      match: async (req: Request) => store.get(req.url)?.clone(),
      put: async (req: Request, res: Response) => void store.set(req.url, res),
    },
  };
  g.fetch = async (url: string, init: { headers: Headers }) => {
    calls.push({ url, headers: init.headers });
    return upstream();
  };
});

async function call(env: Record<string, string> = {}, headers: Record<string, string> = {}) {
  const pending: Promise<unknown>[] = [];
  const context = {
    request: new Request(URL_, { headers }),
    env,
    waitUntil: (p: Promise<unknown>) => void pending.push(p),
  };
  const response = await (onRequest as unknown as (c: unknown) => Promise<Response>)(context);
  await Promise.all(pending);
  return response;
}

test('sends the API key upstream when one is configured', async () => {
  await call({ HIMALAYAS_API_KEY: 'secret' });
  assert.equal(calls[0].headers.get('authorization'), 'Bearer secret');
});

test('works without a key and never relays the visitor\'s Authorization or Cookie', async () => {
  const res = await call({}, { authorization: 'Bearer visitor', cookie: 'a=b' });
  assert.equal(res.status, 200);
  assert.equal(calls[0].headers.get('authorization'), null);
  assert.equal(calls[0].headers.get('cookie'), null);
});

test('serves a repeat search from cache for an hour', async () => {
  await call();
  now += 59 * MINUTE;
  const res = await call();
  assert.equal(calls.length, 1);
  assert.equal(res.headers.get('x-proxy-cache'), 'HIT');
});

test('refreshes a result older than an hour', async () => {
  await call();
  now += 61 * MINUTE;
  upstream = () => jobs('{"jobs":[2]}');
  const res = await call();
  assert.equal(calls.length, 2);
  assert.equal(await res.text(), '{"jobs":[2]}');
});

for (const [name, fail] of [
  ['rate limits', limited],
  ['is down', () => new Response('', { status: 503 })],
  ['is unreachable', () => Promise.reject(new Error('network'))],
] as const) {
  test(`serves the last good result when Himalayas ${name}`, async () => {
    await call();
    now += 3 * 60 * MINUTE;
    upstream = fail;
    const res = await call();
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('x-proxy-cache'), 'STALE');
    assert.equal(await res.text(), '{"jobs":[1]}');
  });
}

test('passes a 429 through, uncached, when there is no earlier result', async () => {
  upstream = limited;
  const res = await call();
  assert.equal(res.status, 429);
  assert.equal(res.headers.get('retry-after'), '11103');
  assert.equal(store.size, 0);
});

test('a rejected filter (400) is reported, not hidden behind an old result', async () => {
  await call();
  now += 61 * MINUTE;
  upstream = () => new Response('', { status: 400 });
  assert.equal((await call()).status, 400);
});
