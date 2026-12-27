# Jobbr

Jobbr is a job board for remote roles. It searches live listings from Himalayas' public jobs API, lets you bookmark jobs, links to the real application page for each one, and includes a demo application form with tracking. It is fully bilingual (English/Arabic, with a mirrored RTL layout) and has a light/dark theme on both mobile and desktop.

**Apply on Himalayas** opens the real listing. The built-in application form is a demo: applications are kept in your browser session, and nothing is sent to employers.

**Live demo:** https://jobber-d35.pages.dev

<p align="center">
  <img src="docs/screenshots/browse-desktop.png" width="49%" alt="Browse Jobs, desktop" />
  <img src="docs/screenshots/browse-mobile-dark.png" width="15%" alt="Browse Jobs, mobile dark theme" />
</p>

## Tech stack

| Concern | Choice |
|---|---|
| Framework | React 19 + TypeScript 6 + Vite 8 |
| Styling | Tailwind CSS 3 |
| Forms & validation | React Hook Form 7 + Zod 4 |
| State management | Zustand 5: bookmarks & applications persisted to `sessionStorage`, theme preference to `localStorage` |
| i18n | i18next + react-i18next + i18next-browser-languagedetector |
| Routing | React Router 7 (`createBrowserRouter`) |
| HTTP | Native `fetch`, wrapped in a small API client |
| Icons | lucide-react |
| Date handling | date-fns 4 |
| Linting | oxlint |
| Hosting | Cloudflare Pages, with a Pages Function as the API proxy |

## Setup & run

Requires Node 20.19+ or 22.12+ (Node 24 recommended).

```bash
npm install
npm run dev       # http://localhost:5173
```

Other scripts: `npm run build` (typecheck + production build), `npm run preview` (serve the production build locally), `npm run lint`, `npm test` (tests for the production proxy; needs Node 22.18+ or 24).

Local development needs no environment variables. The only external dependency is Himalayas' public jobs API. It works without a key, but the deployed site should set `HIMALAYAS_API_KEY` (free, see [DEPLOY.md](DEPLOY.md#himalayas-api-key)), because the keyless allowance runs out quickly on Cloudflare's shared IPs.

## Deployment

The app is a static SPA on Cloudflare Pages. The one server-side piece is a Pages Function, `functions/api/himalayas/[[path]].ts`, that proxies the Himalayas API. To test the production setup locally, run `npm run build` and then `npx wrangler pages dev dist`.

[DEPLOY.md](DEPLOY.md) has the step-by-step Cloudflare dashboard setup, how to verify a deploy, and what still needs work.

## Architecture

```
functions/        # Cloudflare Pages Function: production proxy for the Himalayas API
src/
├── api/          # Himalayas API client, query-string builder, bundled sample-data fallback
├── components/   # organized by feature: jobs/, apply/, applications/, saved/, layout/, ui/
├── hooks/        # useJobSearch (fetch + debounce orchestration), useDebounce, useBookmark
├── i18n/         # en.json, ar.json, i18next init + RTL wiring
├── lib/          # pure helper functions (formatSalary, dateRange, avatarColor, validators, ...)
├── pages/        # one component per route
├── store/        # Zustand stores: bookmarksStore, applicationsStore, themeStore
└── types/        # Job, Application, and related types
```

**API layer.** `src/api/himalayas.ts` owns all shape-mapping between Himalayas' raw response and this app's `Job` type, so nothing else in the codebase needs to know what the upstream API actually looks like. `src/api/queryParams.ts` builds the query string for the search endpoint and holds the one lookup table (`EMPLOYMENT_TYPE_API_VALUES`) that has to stay in sync with the reverse mapping in `himalayas.ts`. See the comment there if you're touching either.

**State management.** Bookmarks and applications live in Zustand stores persisted to `sessionStorage`. That's a deliberate choice: they survive a refresh but are cleared when the tab closes, which suits an app with no accounts. Theme preference is a separate Zustand store persisted to `localStorage` instead, since a UI preference like light/dark should survive across sessions, unlike bookmarks/applications. Job search/filter state is **not** a store. It's local state inside `useJobSearch`, lifted only as far as `BrowseJobsPage`. It doesn't need to persist or be shared outside that page, so a store would just be ceremony; this was a deliberate call, not an oversight.

**Why not Redux/Context for everything?** Two independent, small pieces of cross-page state (bookmarks, applications) don't need a global store with reducers/actions. Zustand's `persist` middleware gets sessionStorage persistence in a few lines with no boilerplate.

## i18n & RTL

Language switching is instant (no reload) via `i18next.changeLanguage`. Switching to Arabic flips `<html dir>` to `rtl`, which combined with Tailwind's logical-property utilities (`ps-`/`pe-`/`start-`/`end-`/`text-start` instead of `pl-`/`pr-`/`left-`/`right-`/`text-left`) mirrors the entire layout (paddings, icon positions, table column order) without any per-component RTL-specific code. Directional icons (pagination arrows, table row chevrons) explicitly flip with `rtl:rotate-180` since Tailwind's logical properties don't cover icon glyphs.

One real bug worth calling out from building this: Arabic has six CLDR plural categories (zero/one/two/few/many/other), not the two English has. A count like `110286` resolves to the "many" category. If only `_one`/`_other` keys exist, i18next can't find a match and silently falls back to English. Every pluralized string here (`jobsFound`, `applications.count`) defines all six forms.

**Light/dark theme.** Both palettes are first-class, on every screen size. On first visit the theme follows the OS-level `prefers-color-scheme`; after that it's a user-controlled preference: a toggle button (sun/moon icon, next to the language switcher in the header) switches the whole app between light and dark on **both** mobile and desktop. The choice persists across reloads via `localStorage` (`src/store/themeStore.ts`).

Implementation: Tailwind's utilities default to the dark palette (unprefixed classes), and a custom `light:` variant (`tailwind.config.ts`, matching `:is(.light &)`) opts individual utilities into the light palette. The toggle adds/removes a `.light` class on `<html>`, the same class-based-variant technique Tailwind's own `dark:` mode uses, just inverted since dark is this app's default. This includes modals: a white popup over a dark page would be more jarring than one that matches the current theme.

## Known limitations & things flagged along the way

- **Himalayas' API terms** require a visible credit and its own `applicationLink` for every real Apply action. `HimalayasCredit` and the card's main button cover those; keep them if you change the UI.
- **The application form is a demo.** Nothing is sent to employers and no email goes out; the success screen says so. CVs are never uploaded anywhere: only the file name is kept on the `Application` record, since there is no backend to upload to and the file name is all My Applications needs.
- **Application status is simulated.** There's no real review pipeline behind this app, so status is assigned once via a weighted random pick (weighted towards "Under review", since most fresh applications would still be pending) and never changes afterward. The My Applications page says statuses are simulated.
- **The Himalayas API has no CORS headers**, so the browser can't call it directly. The app always calls same-origin `/api/himalayas/*`, which is served by a different proxy per environment, never a third-party CORS relay:
  - `npm run dev` / `npm run preview`: a Vite proxy (`vite.config.ts`).
  - Production: a Cloudflare Pages Function (`functions/api/himalayas/[[path]].ts`). It applies the same lessons as the Vite proxy (header allowlist, no `Set-Cookie`), allows only `GET`, sends the API key if one is set, and caches successful responses at the edge for an hour. If Himalayas then fails or rate limits a request, it serves the last good result for up to a day.

  In production, requests reach Himalayas from Cloudflare's network instead of a home connection. If Himalayas' own bot protection challenges those, the app falls back to sample data (see below).
- **Himalayas' `workMode` isn't a real field.** Himalayas is a remote-jobs board with no per-listing hybrid/on-site distinction, so every job is mapped to `Remote`. The UI supports Hybrid/On-site badges too, but those only appear in the bundled sample-data fallback, not in live data.
- **Himalayas has a data quality bug**: roughly 1 in 8 listings return the literal placeholder string `"name"` instead of a real `companyName`. Worked around by falling back to a title-cased `companySlug` when detected.
- **No category filter.** Himalayas' real search endpoint (`/jobs/api/search`) supports keyword/country/seniority/employment-type/sort/page, but no category. So instead of a category dropdown with no server-side effect, the filter bar has a real, working Employment Type filter.
- **Location search requires a recognized country**, not free-text substring matching. It's passed straight through to Himalayas' `country` filter, which needs an ISO code, common name, or slug. A typo or city name returns zero results rather than a soft partial match.
- **Live data can be unavailable**, and the app is honest about it rather than hiding it. If Himalayas can't be reached after retries (rate limiting, Cloudflare bot mitigation, see below), Browse Jobs falls back to a small bundled sample dataset with a visible banner explaining why, instead of a dead error screen.
- **Cloudflare bot protection was the single biggest time sink in building this**, and is worth documenting honestly: Himalayas sits behind Cloudflare, which intermittently issued JS challenges to requests proxied through this app even though direct `curl` calls to the same endpoint never once failed. Root-caused (not just patched around) two real, separate bugs in the proxy along the way: it was forwarding `Referer`/`Sec-Fetch-*`/`Sec-CH-UA-*` headers that made sense for the browser's connection to `localhost` but became self-contradictory once relayed to a different origin, and it was letting Himalayas' own `Set-Cookie` (a device-identity cookie feeding its bot scoring) leak into the browser's `localhost` cookie jar and get replayed on every subsequent request. Both are fixed in `vite.config.ts`, and the production Pages Function was written with the same rules from the start. What's left after those fixes is retried with backoff, and anything that still doesn't get through (which does still happen for some networks/browser combinations) degrades to the sample-data fallback rather than a broken app.
- **Only the production proxy has automated tests** (`npm test`). Verification of the app itself has been done by driving the actual app with a headless browser rather than an automated test suite. A real test suite (component tests for the trickier pieces like `useJobSearch`'s debounce/fallback logic, an e2e smoke test for the apply flow) is the first thing I'd add next.
- **No job/application detail view.** The chevron on each My Applications row and clicking through from a job card both stop at list-level information; a detail page hasn't been built yet.
- **Bundle size warning at build time** (~510 kB main chunk, ~160 kB gzipped). Not addressed yet, since route-based code-splitting wasn't worth the complexity for an app this size, but it's the obvious next step if this grew further.

## Screenshots

| | |
|---|---|
| ![Apply modal](docs/screenshots/apply-modal.png) Apply modal | ![My Applications](docs/screenshots/applications.png) My Applications |
| ![RTL layout](docs/screenshots/browse-rtl.png) Arabic / RTL layout | ![Mobile dark theme](docs/screenshots/browse-mobile-dark.png) Mobile dark theme |
