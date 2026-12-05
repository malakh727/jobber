import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import type { ClientRequest, IncomingMessage } from 'node:http'
import type { ProxyOptions } from 'vite'

// Himalayas' API sends no Access-Control-Allow-Origin header, so the browser
// blocks it cross-origin. Proxying same-origin sidesteps that without a
// third-party relay. This proxy covers `npm run dev` / `npm run preview`; in
// production the same job is done by the Cloudflare Pages Function in
// functions/api/himalayas/[[path]].ts — keep the two in sync.
const himalayasProxy: ProxyOptions = {
  target: 'https://himalayas.app',
  changeOrigin: true,
  rewrite: (path: string) => path.replace(/^\/api\/himalayas/, '/jobs/api'),
  configure: (proxy) => {
    // The browser computes Referer/Origin/Sec-Fetch-*/Sec-CH-UA-*/Priority
    // relative to OUR origin (localhost:5173) and its own real HTTP/2+TLS
    // connection, and http-proxy forwards them unchanged. Sent on to
    // himalayas.app over a plain Node HTTP/1.1 connection instead, they
    // describe a request that never actually happened that way — a rich,
    // internally-consistent browser fingerprint arriving over a transport
    // that doesn't match it. Chrome and Firefox don't send the same set of
    // these by default (e.g. Chrome always attaches `Priority`, Firefox
    // mostly doesn't), so denylisting individual headers one at a time chases
    // a moving target and previously left the door open for exactly that kind
    // of browser-specific mismatch. Allowlist instead: forward only what a
    // plain `curl` sends (Host, User-Agent, Accept, Connection) — the one
    // request shape that's stayed reliable through this whole investigation —
    // and drop everything else, browser-specific or not.
    const ALLOWED_REQUEST_HEADERS = new Set(['host', 'user-agent', 'accept', 'connection']);
    proxy.on('proxyReq', (proxyReq: ClientRequest) => {
      for (const header of proxyReq.getHeaderNames()) {
        if (!ALLOWED_REQUEST_HEADERS.has(header)) proxyReq.removeHeader(header);
      }
    });
    proxy.on('proxyRes', (proxyRes: IncomingMessage) => {
      // Himalayas sets first-party cookies (e.g. `bo_did`, a device/session id
      // used by its own bot management) that browsers happily store scoped to
      // "localhost" once they arrive via our proxy response, then keep
      // resending on every future request — including ones from unrelated
      // local projects sharing the same "localhost" cookie jar. That gives a
      // single device id persistent, cross-context history with Himalayas'
      // bot detection: once it's been through enough failed/challenged
      // requests, EVERY browser presenting that same id gets auto-challenged,
      // regardless of IP or headers. Stripping it keeps every request
      // anonymous and stateless.
      delete proxyRes.headers['set-cookie'];
    });
  },
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    proxy: { '/api/himalayas': himalayasProxy },
  },
  preview: {
    proxy: { '/api/himalayas': himalayasProxy },
  },
})
