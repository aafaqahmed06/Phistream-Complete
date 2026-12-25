# Phistreams website

The public site and staff control room for a studio that works with **creators
and founders**. Built with Next.js (App Router), TypeScript, Tailwind CSS v4 and
three.js.

## Run it

```bash
npm install                  # here, and once in ../../Phistream Backend
cp .env.example .env.local
npm run dev:all  # site AND backend, both on http://localhost:3000
npm run build    # the real gate -- must pass with zero TS errors
```

Everything is served from **one port**:

| URL | Served by |
|---|---|
| `http://localhost:3000/` and `/apply` | this site |
| `http://localhost:3000/api/v1/...` | the backend, proxied |
| `http://localhost:3000/health`, `/health/ready` | the backend, proxied |
| `http://localhost:3000/docs` | the backend's Swagger UI, proxied |

`npm run dev:all` (`scripts/dev-all.mjs`) starts the backend's own
`npm run dev` on an internal port (`127.0.0.1:4000`, loopback only) and this
site's `next dev` on 3000, with prefixed `[api]` / `[web]` output. Ctrl+C stops
both. `next.config.ts` rewrites `/api/*`, `/health*` and `/docs*` to
`BACKEND_URL`, so the browser only ever sees one origin and CORS never comes
into play. Override `PORT`, `BACKEND_PORT` or `BACKEND_DIR` if needed;
`BACKEND_DIR` defaults to `../../phistream-backend` (the folder's name in the
Phistream-Complete repo) or `../../Phistream Backend`, whichever exists.

To run the two separately instead: start the backend with its `PORT=4000`,
then `npm run dev` here.

**Before production:** behind this proxy the backend sees every request as
coming from the Next.js server, so its per-IP rate limits (e.g. 5 contact
messages per 10 minutes) are shared by all visitors. Next.js does not append
the client IP to `X-Forwarded-For`, so trusting that header would let clients
spoof it. In production, put a reverse proxy (nginx, Caddy, the host's load
balancer) in front that routes `/api` to the backend and sets
`X-Forwarded-For`, and set the backend's `TRUST_PROXY` to match.

## Backend integration

All calls go through `lib/api.ts`. The browser calls the same-origin path
`/api/v1`; server rendering calls `BACKEND_URL` directly. Errors arrive as an
`ApiError` carrying the backend's error `code`, field `details` and
`Retry-After`.

| Where | Endpoint | Notes |
|---|---|---|
| Footer email and social links | `GET /content/home` | Server-rendered, revalidated every 60s. Falls back to `lib/studio-home/content.ts` if the API is down |
| `/apply` form | `GET /applications/form`, `GET /content/services`, `POST /applications` | Questions are rendered from the published form version. A `409 FORM_VERSION_OUTDATED` reloads the questions and keeps contact details |
| `/apply` after submitting | `GET /applications/:id/status` | The status token lives in `sessionStorage` only, never in a URL |
| `/apply` FAQs | `GET /content/home` | Hidden when there are none |
| Funnel analytics | `POST /analytics/events` | `application_start` / `application_submit` via `sendBeacon` (`lib/analytics.ts`) |

UTM `utm_source` / `utm_campaign` are kept for the visit and attached to
contact messages, applications and analytics events.

Not wired yet, because no page exists for them: the onboarding/VSL funnel
(`/content/onboarding`) and the applicant scheduling page
(`/scheduling/session`, which the backend links to via `SCHEDULING_PAGE_URL`).

## Design

Six brand colours, used as full fields:

| Token | Hex | Role |
|---|---|---|
| `ink` | `#2A201A` | Main dark surface, text on light |
| `cream` | `#ECE9DF` | Light surface, text on dark |
| `gold` | `#C89B3B` | The star, highlights, primary buttons on dark |
| `terra` | `#964C37` | Primary actions on light |
| `navy` | `#1A315B` | Support colour. Never beside ink: the edge disappears (1.2:1) |
| `taupe` | `#A69376` | Muted text and rules on dark |

- On cream, text is `ink`, `ink/70`, `navy` or `terra`. Gold (2.11:1) and taupe
  (2.45:1) fail there and are decoration only.
- Headlines are Newsreader, everything else is DM Sans. Both load in
  `lib/fonts.ts`; Newsreader is a local file so it keeps its optical sizes.

The tokens live in `app/globals.css` for Tailwind pages and at the top of
`components/studio-home/studio-home.css` for the home page. Change both.

## Structure

```
app/
  page.tsx                     home page
  [page], work/[slug]          inner pages, all rendered by components/DocPage.tsx
  apply, onboarding, schedule  the application funnel
  admin                        staff control room
components/
  SiteChrome.tsx               header, closing call to action, footer for inner pages
  studio-home/                 the home page and those three shared parts
lib/
  studio-home/content.ts       words for the home page, header and footer
  content.ts                   words for the inner pages
  studio-home/motion.ts        every home page animation, from one frame loop
  studio-home/logo-scene.ts    the 3D logo opening
  studio-home/globe.ts         the globe that turns to Islamabad
  studio-home/logo.ts          logo outlines, used by the header and the 3D scene
```

## Home page animation

- The page is server-rendered and complete without JavaScript. Nothing is hidden
  until the script adds the `js` class.
- **Pause motion** in the hero and footer, or the visitor's reduced-motion
  setting, switches to a calm version with no pinned scenes. The choice is saved.
- Without WebGL, `public/home/hero.jpg` stands in for the 3D logo.
- The images in `public/home` are renders made for this site.
