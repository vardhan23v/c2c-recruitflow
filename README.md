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
  `vardhan23v`) — https://c2c-recruitflow.vercel.app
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

C2C RecruitFlow is a modular monolith: a single Next.js application serves the
UI and the API, backed by PostgreSQL (Supabase) in production and a zero-config
browser store in demo mode. LinkedIn/Gmail automation lives in a separate
Python worker so the web tier never depends on browser automation.

### System diagram

```mermaid
flowchart LR
    subgraph Browser["Browser (client)"]
        UI["Next.js App Router UI<br/>13 workflow sections"]
        Store["Client store<br/>Context + localStorage<br/>(demo persistence)"]
        UI <--> Store
    end

    subgraph Vercel["Vercel — web tier"]
        API["Route handlers<br/>/api/ai · /api/email · /api/sync · /api/health"]
        Svc["Domain services<br/>lib/services.ts — classify, match,<br/>email gen, CSV, follow-ups"]
        UI --> API --> Svc
    end

    subgraph Supabase["Supabase — data tier (ap-south-1)"]
        DB[("PostgreSQL 17<br/>12 tables · RLS service-role only")]
        API --> DB
    end

    subgraph AI["AI providers (server-side keys)"]
        G1["Gemini"] -->|"fallback chain"| G2["Groq"] --> G3["OpenRouter"]
        API --> G1
    end

    subgraph Worker["Automation worker (Python 3.11+)"]
        LI["Playwright LinkedIn<br/>login + discovery"]
        GM["Gmail SMTP/IMAP<br/>dispatch + reply scan"]
    end
    Worker -.->|"recruiters.csv import"| UI
    Worker -.->|"outreach / replies"| DB
```

### Layers & responsibilities

| Layer | Location | Responsibility |
|---|---|---|
| Presentation | `app/page.tsx`, `components/views-*.tsx` | App shell (grouped pipeline nav), 13 workflow views, forms (React Hook Form + Zod), charts (Recharts) |
| Design system | `app/globals.css`, `components/ui.tsx`, `components/Charts.tsx` | Semantic color tokens, Geist type, reusable primitives (Card, Btn, Badge, Modal, Field patterns), chart wrappers |
| Domain services | `lib/services.ts` | Pure, testable business logic: post classification (US / bench / mismatch / staleness), match scoring, JD-keyword extraction, email + follow-up generation, CSV import/export with formula-injection guard |
| State | `lib/store.tsx`, `lib/seed.ts`, `lib/types.ts` | Single typed client store with schema-merged persistence; seeded realistic demo data, clearly labelled simulated where applicable |
| API | `app/api/*/route.ts` | Zod-validated server routes; provider-isolated AI chain (Gemini → Groq → OpenRouter → mock); email header-injection guard; Supabase health/read model. No secrets ever reach the browser |
| Data | `supabase/migrations/`, `prisma/schema.prisma` | PostgreSQL schema (12 entities) mirroring the spec's `recruiters.csv` / `email_sent_history.csv`; SQL migrations are canonical, Prisma schema kept in sync (`directUrl` for pooler-safe migrations) |
| Automation | `automation/` | Headful authorized LinkedIn login (server-side `session.json`), Playwright discovery with the same strict filters as the web tier; Gmail SMTP (STARTTLS→SSL) + IMAP reply sync workers |

### Request & data flow (core pipeline)

1. **Discover** — posts enter from the LinkedIn worker (or CSV/manual import in demo) as `JobPost` records.
2. **Filter** — `classify()` applies hard rules (bench-marketing phrases, non-US word-boundary locations, role mismatch) and soft flags (>24h staleness); results carry reasons + match score. Manual review verdicts persist and gate downstream steps.
3. **Extract & verify** — recruiter email/profile/company are extracted into `recruiters` (unique on email+post URL); email state is format-checked and labelled as such (never claimed deliverability-verified in demo).
4. **Match** — candidates are scored against posts by technology overlap and target roles; Paused/Placed candidates are excluded from send paths.
5. **Review (AI)** — `/api/ai` tailors a resume against the JD with per-provider isolation and schema-validated output. The prompt forbids inventing experience; email hooks are intersected with the candidate's real skills. A human approves or rejects.
6. **Contact** — one guarded send path enforces approval, suppression list (case-insensitive), recruiter+candidate de-duplication and the daily cap before calling Gmail dispatch; every send is recorded in `email_sent_history` with Message-ID.
7. **Track** — IMAP reply sync matches senders to pending outreach (`replied=1`), which removes them from follow-up eligibility; follow-ups reuse the same guards and thread via `In-Reply-To`/`References`/`Re:` headers. Analytics derive from the same records (funnel: discovered → relevant → extracted → sent → replied).

### Domain model

`Candidate` 1—n `Resume` · `JobPost` 1—n `Recruiter` · `Candidate` + `Recruiter`
→ `Outreach` (unique per recruiter+candidate) 1—1 `EmailThread` 1—n `FollowUp`
1—n `EmailReply`; `Campaign` groups outreach; `AutomationRun` + `AuditLog` for
operability. Full DDL: `prisma/schema.prisma` / `supabase/migrations/`.

### Security model

- Secrets (`SUPABASE_SERVICE_ROLE_KEY`, AI/Gmail keys) are **server-only env vars**; the browser only ever sees `NEXT_PUBLIC_SUPABASE_URL` (+ publishable anon key, RLS-locked).
- PostgreSQL RLS enabled on all tables with a single `service_role` policy — anon/authenticated roles have no access by default.
- All API inputs Zod-validated with size caps; email subjects reject CRLF (header injection); CSV exports neutralize spreadsheet formulas; downloaded HTML reports escape user content.
- Browser headers: CSP, `X-Frame-Options: DENY`, `nosniff`, strict referrer, `Permissions-Policy`, HSTS (via Vercel).
- LinkedIn: authorized sessions only — no CAPTCHA/2FA/access-control bypass; session state stays server-side.
- **Known gap:** API routes have no end-user auth/rate-limiting yet — do not attach production Gmail/AI credentials until auth lands (see “Backend dependencies”).

### Deployment topology

```
Vercel            Next.js UI + /api routes        c2c-recruitflow.vercel.app
Supabase          PostgreSQL 17 (ap-south-1)      migrations + RLS + seed
Automation host   Python/Playwright worker        any Playwright-capable host
Demo mode         localStorage store              zero-config, no credentials
```

Stack: Next.js 15 + TypeScript (strict) + Tailwind v4 + Lucide + Recharts +
React Hook Form + Zod · PostgreSQL via Prisma/SQL migrations · Python 3.11 +
Playwright worker · Gemini/Groq/OpenRouter AI chain.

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
- **Health check:** https://c2c-recruitflow.vercel.app/api/health reports live Supabase counts.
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
  (real calls implemented and verified live in `/api/ai`, mock fallback),
  Gmail SMTP/IMAP (routes + Python worker stubs; dispatch intentionally not
  faked), LinkedIn scraping (Playwright worker in `automation/`). Postgres is
  deployed and verified via `/api/health`; binding the UI's CRUD to it (and
  adding auth + rate limiting on API routes) is the next backend phase.
