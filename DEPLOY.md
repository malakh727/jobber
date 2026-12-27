# Deploying Jobbr to Cloudflare Pages

Everything here fits on Cloudflare's free plan. There is one optional secret (the Himalayas API key), no database, and no wrangler config file: the dashboard holds the settings.

## How it works

- `npm run build` produces a static single-page app in `dist/`. Cloudflare Pages serves it from its CDN.
- The app loads jobs from same-origin `/api/himalayas/*`. In production, a Pages Function, `functions/api/himalayas/[[path]].ts`, answers that path and forwards it to `https://himalayas.app/jobs/api/*`. It is needed because Himalayas sends no CORS headers. It allows only GET, forwards only the `Accept` and `User-Agent` headers, never passes cookies back, adds the Himalayas API key if one is set, and caches successful responses at the edge for an hour. If Himalayas fails or rate limits a request, it serves the last good result for up to a day.
- At deploy time Pages generates a `_routes.json` that runs the Function only for `/api/himalayas/*`. Every other request is a free static request.
- There is no top-level `404.html`, so Pages answers unknown paths such as `/saved` and `/applications` with `index.html`, and React Router renders the right page. No extra routing config is needed.

## Set up the project in the Cloudflare dashboard

Before you start, merge the `cloudflare-ready` branch into `main` and push it to GitHub. Pages deploys `main` to production, and every other branch you push gets its own preview URL.

1. Log in at <https://dash.cloudflare.com> and open **Workers & Pages** from the left sidebar. You can also find it with the dashboard search.
2. Click **Create** (on some accounts it is labeled **Create application**).
3. **This screen creates a Worker by default, not a Pages project.** Do not pick any of the Worker options on it (templates, Hello World, or importing a repository there). Instead, click the **Looking to deploy Pages? Get started** link at the bottom of the page. Some accounts show a **Pages** tab at the top of the screen instead; use that.
4. Choose **Import an existing Git repository**.
5. Choose **GitHub**. If your GitHub account isn't connected yet, you'll be sent to GitHub to install Cloudflare's app. Give it access to the `jobber` repository; that one repository is enough.
6. Select the `jobber` repository and click **Begin setup**.
7. Enter these settings:

   | Setting | Value |
   |---|---|
   | Project name | `jobber` (the live site is `https://jobber-d35.pages.dev`; see the note below the table) |
   | Production branch | `main` |
   | Framework preset | `React (Vite)` |
   | Build command | `npm run build` (the preset fills this in) |
   | Build output directory | `dist` (the preset fills this in) |
   | Root directory (advanced) | leave empty, which means the repository root. The `functions/` folder must be inside the root directory, and it is. |
   | Environment variables | `NODE_VERSION` = `24` |

   Why `NODE_VERSION`: Vite 8 needs Node 20.19 or newer. The build image currently defaults to Node 22, which also works, but pinning 24 matches local development and keeps builds stable when that default changes. If you add or change it later under **Settings** > **Variables and Secrets**, set it for both Production and Preview.

   Cloudflare does not refuse a project name whose `pages.dev` address is already used by someone else: it quietly adds a few random characters (that is how this project got `jobber-d35.pages.dev`). After the first deploy, check the address on the project page.

8. Click **Save and Deploy**. The first build takes a minute or two. When it finishes, the dashboard shows the site URL. For this project it is `https://jobber-d35.pages.dev`.

Pages detects the `functions/` folder on its own. You don't need to enable anything else.

Free plan limits that apply: 500 builds per month, and 100,000 Function requests per day, shared with any Workers on the same account. Only `/api/himalayas/*` counts towards the request limit; static files are free and unlimited.

## Himalayas API key

Without a key, Himalayas allows a small number of requests per day. On Cloudflare's shared IPs other sites appear to use that up, and the live site then gets `429 Rate limit reached` until midnight UTC. A free key gives your account its own 60 requests per minute and 10,000 per day.

1. Create a key at <https://himalayas.app/signup/developer>.
2. In the Cloudflare dashboard, open the `jobber` project, then **Settings** > **Variables and Secrets**. Add `HIMALAYAS_API_KEY` for Production, with the type **Secret**.
3. Redeploy (**Deployments** > latest > **Retry deployment**). New values only apply to new deployments.

The key is only used inside the Function and never reaches the browser. Don't commit it. To use it with `wrangler pages dev`, put `HIMALAYAS_API_KEY=...` in `.dev.vars`, which is gitignored.

## Check the deploy

Replace `SITE` with your URL if it differs.

```bash
SITE=https://jobber-d35.pages.dev

# The app and the SPA fallback: both should print 200 and text/html
curl -s -o /dev/null -w '%{http_code} %{content_type}\n' "$SITE/"
curl -s -o /dev/null -w '%{http_code} %{content_type}\n' "$SITE/saved"

# The proxy, with the exact request the app makes on first load.
# Expect 200, application/json and X-Proxy-Cache: MISS ...
curl -s -D - -o /dev/null "$SITE/api/himalayas/search?sort=relevant&page=1" | grep -iE '^HTTP|content-type|x-proxy-cache'
# ... then JSON starting with {"comments":"Search results come 20 to a page.
# This repeat is usually served from the edge cache (X-Proxy-Cache: HIT).
curl -s "$SITE/api/himalayas/search?sort=relevant&page=1" | head -c 200; echo

# Anything other than GET is refused: expect 405
curl -s -o /dev/null -w '%{http_code}\n' -X POST "$SITE/api/himalayas/search"
```

Use GET for these checks. `curl -I` sends a HEAD request, which the proxy refuses with 405.

Then open the site in a browser:

- Browse Jobs should say something like "121498 jobs found", with **no** banner that says "We couldn't reach live listings right now". That banner means the app fell back to bundled sample jobs (see the next section).
- Open **Saved** and **My applications**, then reload. Each page should load directly.
- Switch to **AR**. The layout should mirror to right-to-left.
- **Apply on Himalayas** should open the listing on himalayas.app. **Try the demo form** should open the form, and its success screen should say the application was saved to My Applications and that nothing is sent.

If the proxy misbehaves, open the deployment in the dashboard and use its **Functions** tab to stream live logs.

## Local development

```bash
npm install
npm run dev        # http://localhost:5173, with the Vite proxy for /api/himalayas
npm run preview    # serves the production build, same Vite proxy
```

To run the real Pages Function locally instead of the Vite proxy:

```bash
npm run build
npx wrangler pages dev dist    # http://localhost:8788
```

Wrangler is not a project dependency; `npx` downloads it (tested with wrangler 4.171.0). Its local state goes to `.wrangler/`, which is gitignored.

The Vite proxy (`vite.config.ts`) and the Function (`functions/api/himalayas/[[path]].ts`) follow the same header rules. If you change one, change the other.

## Status / needs more work

- **Himalayas rate limits requests from Cloudflare's network.** Set the [API key](#himalayas-api-key). If a request still fails and no earlier result is cached, the app shows bundled sample jobs with a banner. The Function logs the status Himalayas answered with. Do not try to get around Himalayas' bot protection.
- **The proxy is public.** Anyone can call `/api/himalayas/*` on the site. It only allows GET, only reaches Himalayas' jobs API, and caches results, but heavy use would eat the 100,000 requests/day free quota. There is no rate limiting yet.
- **The edge cache is per Cloudflare data center.** Visitors in different regions each cause their own upstream request. The one-hour freshness and one-day fallback are `FRESH_SECONDS` and `KEEP_SECONDS` in the Function.
- **Bundle size warning.** The main JavaScript chunk is about 512 kB (158 kB gzipped), over Vite's 500 kB warning threshold. The build still succeeds. Route-level code splitting with `React.lazy` would fix it.
- **Form validation messages are English only.** The apply form's error messages come from `src/lib/validators.ts` and are not translated, so they stay in English in the Arabic UI.
- **Only the proxy has automated tests** (`npm test`).
- **Screenshots are slightly out of date.** Some images in `docs/screenshots/` predate recent copy changes, for example the CV upload hint in `apply-modal.png`.
- **Pages vs Workers.** Cloudflare now suggests Workers with static assets for new projects. Pages is still supported and is the simplest free setup for a static app with one Function. Moving later would mean turning the Function into a Worker `fetch` handler.
- **No custom domain.** The site is on `*.pages.dev` only. You can add a domain later under the project's **Custom domains** tab.
