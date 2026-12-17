# C2C RecruitFlow

Premium SaaS platform for US C2C recruitment: LinkedIn recruiter discovery,
candidate CRM, AI resume customization, approved personalized outreach,
threaded follow-ups, Gmail reply detection and analytics.

Built from the supplied **C2C Project Documentation PDF** (recruiters.csv and
email_sent_history.csv schemas preserved verbatim) with a dark, Linear/Vercel-grade
design system: deep charcoal surfaces, emerald accent, Geist typography,
Lucide icons, Recharts. Design principles applied from
[ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)
(design tokens, hierarchy, chart selection), [taste-skill](https://github.com/Leonxlnx/taste-skill)
(anti-generic art direction, restrained motion), the author's
[frontend-skill](https://github.com/vardhan23v/frontend-skill) (named theme tokens,
real states, honest mock labelling) and [awesome-design-md](https://github.com/VoltAgent/awesome-design-md).
Engineering: structured plan → thin vertical slices → build/typecheck/browser verification.

## Run it (demo — no credentials needed)

```bash
npm install
npm run dev        # http://localhost:3000
```

Everything works on seeded demo data persisted to `localStorage`
(13 sections, full workflow below). Reset in **Settings → Reset demo data**.

### Deployed

- **Frontend + API routes:** Vercel project `c2c-recruitflow` (user
  `vardhan23v`) — see `vercel ls` for the production URL
  (placeholder: `<your-vercel-url>`).
- **Backend database:** Supabase Postgres project `c2c-recruitflow`
  (ref `kmvsqjjmrgmeihdqluay`, `ap-south-1`); migrations in
  `supabase/migrations/`, applied with `supabase db push --remote`.
- **Health check:** `/api/health` reports live Supabase row counts.
- **Demo mode still works with no database** via `localStorage`.

## Demo workflow (2 minutes)

Overview → **Candidates** (add/edit/replace resume) → **Job Discovery**
(search “Java Developer C2C”, US, last 24h) → **Lead Filtering** (bench/non-US/
mismatch rejections with reasons, manual review) → **Recruiter Database**
(search, CSV import/export, bulk delete) → **Resume Customization**
(select candidate + post → AI preview → approve) → **Email Campaigns**
(preview, tick approval, send test/live — duplicates & suppression blocked) →
**Outreach History** → **Reply Detection** (Sync inbox / Simulate reply) →
**Follow-up Management** (7-day eligibility, threaded preview) → **Analytics**
(filters, CSV / HTML report / print).

## Live vs simulated vs config-required

| Area | Demo (default) | Live requires |
|---|---|---|
| LinkedIn | Simulated posts, labelled | Python worker in `automation/` + authorized session |
| AI resume | Mock tailoring (no invented experience) | `GEMINI_API_KEY` (→ Groq → OpenRouter) — server route `/api/ai` |
| Email send | Recorded “test/simulated” | Gmail SMTP credentials + worker dispatch (`/api/email`) |
| Reply sync | Simulated matching | Gmail IMAP credentials (`/api/sync`, `automation/`) |
| Database | Browser localStorage | Postgres + Prisma (`prisma/schema.prisma`, `prisma/seed.ts`) |

Safety: no CAPTCHA/2FA bypass, no stored passwords/cookies/API keys in the
browser, explicit human approval before every send, opt-out line in every
email, daily sending cap, 3s anti-throttling note, suppression list.

## Architecture

```
app/            Next.js App Router shell, API routes (ai / email / sync)
components/     ui.tsx design system · Charts.tsx · views-*.tsx (13 sections)
lib/            types · seed (demo data) · services (filter/match/email/AI-mock/CSV) · store (context + persistence)
prisma/         Postgres schema mirroring PDF CSV schemas + seed
automation/     Python Playwright reference worker (login + scraper)
```

Stack: Next.js 15 + TypeScript + Tailwind v4 + Lucide + Recharts +
React Hook Form + Zod. Production DB: PostgreSQL via Prisma (schema ready;
demo store is the zero-config fallback).

## Verify

```bash
npm run lint && npm run typecheck && npm run build
```

## Setup — GitHub & deployment

```bash
git init && git add . && git commit -m "C2C RecruitFlow"
# create repo on github.com, then:
git remote add origin https://github.com/<you>/c2c-recruitflow.git
git push -u origin main
```

Deployed topology:

```
Vercel (frontend + /api routes, project "c2c-recruitflow", user vardhan23v)
  -> Supabase Postgres (backend database, project "c2c-recruitflow",
     ref kmvsqjjmrgmeihdqluay, ap-south-1)
```

- **Database:** Prisma schema (`prisma/schema.prisma`) pushed to Supabase
  via SQL migrations in `supabase/migrations/` (including seed), applied
  with `supabase db push --remote`. For Supabase, `DATABASE_URL` uses the
  pooler string (port 6543, or 5432 with `?pgbouncer=true`), while
  `DIRECT_URL` uses `db.<ref>.supabase.co:5432` for migrations — see
  `.env.example`.
- **Env vars:** set in Vercel production (and locally in `.env.local`,
  never committed). Server secrets (`SUPABASE_SERVICE_ROLE_KEY`, AI/Gmail
  keys) stay server-only; only `NEXT_PUBLIC_SUPABASE_URL` and the
  publishable, RLS-protected `NEXT_PUBLIC_SUPABASE_ANON_KEY` are
  browser-safe.
- **Health check:** production URL + `/api/health` (e.g.
  `<your-vercel-url>/api/health` — see `vercel ls`) reports Supabase counts.
- **Python automation:** run `automation/` on any Playwright-capable host
  (Render/Railway/Fly or a VM) with `session.json` kept server-side.

Redeploy:

```bash
vercel deploy --prod          # frontend + /api routes
supabase db push --remote     # apply supabase/migrations/ to Supabase
```

## Backend dependencies (honest status)

- **Implemented & working in demo:** filtering rules, match scoring, candidate
  CRM, recruiter DB + CSV, resume tailoring UI, campaign approval flow,
  duplicate/suppression/limit guards, outreach history, follow-up eligibility
  + threading headers, reply matching, analytics + exports.
- **Contracts ready, live wiring needs credentials:** Gemini/Groq/OpenRouter
  (real calls implemented in `/api/ai`, mock fallback), Gmail SMTP/IMAP
  (routes + Python worker stubs; dispatch intentionally not faked), LinkedIn
  scraping (Playwright worker in `automation/`), Postgres (Prisma schema;
  UI binds to it once `DATABASE_URL` is set).
