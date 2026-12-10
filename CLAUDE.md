# CLAUDE.md

Guidance for working in this repository.

## Project

**Euro Duo Kalem** — marketing/catalog website for a Serbian fruit-seedling nursery.
Multilingual (English `en`, Serbian `sr`, Russian `ru`), deployed on **Vercel** at
`https://euroduokalem.com`. Content is static JSON (no database).

## Commands

```bash
npm run dev      # dev server (Next.js + Turbopack) on http://localhost:3000
npm run build    # production build; runs next-sitemap afterwards (postbuild)
npm run start    # serve the production build
npm run lint     # ESLint (next/core-web-vitals + next/typescript)
npx tsc --noEmit # type-check only
```

There is no test suite. Before considering a change done, run `npx tsc --noEmit`,
`npm run lint`, and — for anything non-trivial — `npm run build`.

## Stack

- **Next.js 15** (App Router) + **React 19** + **TypeScript** (`strict`)
- **Tailwind CSS v4** (config lives in `src/app/globals.css` via `@theme`, not a JS config)
- `framer-motion`, `keen-slider`, `react-icons`, `react-markdown`, `react-player`
- `nodemailer` for the contact form; `@react-google-maps/api` for the map

## Architecture

This project deliberately mixes the two Next.js routers:

- **App Router** (`src/app/**`) — all pages and UI. Server Components fetch the
  dictionary and pass it down; interactive pieces are `'use client'`.
- **Pages Router API** (`src/pages/api/**`) — the JSON data endpoints and the
  email sender. Client components `fetch('/api/...')` these.

### Routing & i18n

- Every page lives under `src/app/[lang]/`. `lang` is always one of `en | sr | ru`.
- [`src/middleware.ts`](src/middleware.ts) redirects locale-less paths (`/blog` →
  `/en/blog`) using the `lang` cookie or the `Accept-Language` header. It skips
  `/api`, static files, and paths that already start with a locale.
- Server components read translations via
  [`getDictionary(lang)`](src/app/[lang]/dictionaries.ts), which lazy-imports
  `public/locales/<lang>.json`. The English file's shape is the source of truth for
  the `Translation` type (`type Translation = typeof en`), so **any key you use in a
  component must exist in `public/locales/en.json`** or it won't type-check. Add new
  keys to all three locale files.
- `t` (the dictionary) is threaded down through props. Client components that are
  rendered deep in the tree read the current locale from `useParams().lang`.

### Data layer

Content is JSON under `src/data/`:

- `seedlings.json` — fruit seedlings catalog
- `apple.json` — detailed fruit/subvariety data (served by `/api/seedling`)
- `grapevineAndRoses.json` — grapevine & rose data (served by `/api/seedlingGrapevineRoses`)
- `blogPosts.json` — blog posts

Localized fields are objects keyed by locale, e.g. `{ "en": "...", "sr": "...", "ru": "..." }`.
API routes pick the requested language and flatten to plain strings before responding.

### Shared locale helpers — use these in API routes

[`src/lib/locale.ts`](src/lib/locale.ts) is the single source for language handling.
**Do not re-declare `Lang` or an `isValidLang` guard in individual routes** (older code
did this in every file). Use:

- `getLang(req.query.lang)` → a valid `Lang`, falling back to `DEFAULT_LANG` (`en`)
- `parseIdList(req.query.ids)` → parses `?ids=1,2,3` into `number[]`
- `FALLBACK_LANG` (`sr`) → the language to fall back to when a translation is missing
- `LOCALES`, `isValidLang` for anything else

## Conventions & gotchas

- **Styling**: Tailwind utility classes inline. Brand tokens are custom utilities in
  `globals.css`: `bg-primary`/`text-primary` (dark green `#0E3A27`), `secondary`,
  `secondary-light`, `orange`. Fonts: `font-heading` (Space Grotesk), `font-body` (Inter).
- **Custom breakpoints** (note the unusual names, defined in `globals.css` `@theme`):
  `sw` 1440px, `lsw` 1080px, `msw` 720px, `ssw` 640px, `xsw` 480px. Many components
  render separate desktop and mobile markup blocks toggled with `max-md:hidden` /
  `md:hidden` (and the `xsw`/`lsw` variants) — when editing layout, update **both** blocks.
- **User-facing strings must come from the dictionary** (`t.*`), never hard-coded. The
  `Translation` type will catch missing keys at compile time.
- Client data-fetching components should key their `useEffect` on `lang` so content
  refetches when the language changes, and inline the async function inside the effect
  to satisfy `react-hooks/exhaustive-deps`.

## Environment variables

Set in `.env.local` (and in Vercel project settings):

| Variable | Used by | Purpose |
| --- | --- | --- |
| `EMAIL` | `api/sendEmail` | Loopia mailbox (sender + recipient) |
| `EMAIL_PASSWORD` | `api/sendEmail` | Password for that mailbox |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | `ui/MyMap` | Google Maps embed |
| `NEXT_PUBLIC_CLARITY_ID` | `[lang]/layout` | Microsoft Clarity analytics |
| `SHEETS_WEBHOOK_URL` | `api/sendEmail` | Apps Script Web App URL that appends a row to the inquiries Google Sheet |
| `SHEETS_WEBHOOK_SECRET` | `api/sendEmail` | Shared secret sent with each webhook call; must match the `SECRET` constant in the Apps Script |

Google Analytics (`G-G2Y2T899PT`) and site-verification tags are hard-coded in
[`src/app/[lang]/layout.tsx`](src/app/[lang]/layout.tsx).

### Logging inquiries to Google Sheets

Every successful `api/sendEmail` send (from the homepage contact form or a
seedling's inquire modal) also appends one row — timestamp, name, email, phone,
message — to a Google Sheet, via a Google Apps Script Web App acting as a
webhook (`logToSheet` in [`src/pages/api/sendEmail.ts`](src/pages/api/sendEmail.ts)).
No `googleapis` dependency or service account: the script lives inside the
Sheet itself and is deployed as a Web App URL.

Both forms also ask for delivery country and estimated quantity (shared
constants in [`src/lib/inquiry.ts`](src/lib/inquiry.ts)). The API turns them
into a priority tag — A = 20,000+, B = 10,000–20,000, C = under 10,000 — that
leads the email subject (`Upit sa sajta [A] Uzbekistan · 20.000–50.000`) and
is prepended to the message in the Sheet row, so the Apps Script needs no
new columns. A phone field holding only the prefilled calling code is sent
as empty.

If `SHEETS_WEBHOOK_URL` is unset, logging is silently skipped — the email still
sends. A webhook failure is logged server-side and never turns a successful
send into an error response for the visitor.

To (re)deploy the Apps Script: open the Sheet → Extensions → Apps Script →
paste the `doPost` handler that reads `secret`/`name`/`email`/`phone`/`message`
from the JSON body, checks `secret` against the same value as
`SHEETS_WEBHOOK_SECRET`, and calls `sheet.appendRow(...)` → Deploy → New
deployment → **Web app** → Execute as **Me**, Who has access **Anyone** →
copy the deployment URL into `SHEETS_WEBHOOK_URL` (locally and in Vercel).

## SEO

- Per-page metadata comes from `generateMetadata` using the dictionary's `seo.*` keys.
- `next-sitemap` runs on `postbuild`; config in `next-sitemap.config.js`.
