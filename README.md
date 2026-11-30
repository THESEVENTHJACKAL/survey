# AppVision

Web platform for sharing, discovering and voting on ideas for the perfect app.

Scaffolded from [`AppVision_Technical_PRD.md`](./AppVision_Technical_PRD.md). See also the [product PRD](./AppVision_PRD.md).

---

## Quick start

> Node.js 20+ and npm are required. Dependencies are installed and a production build has been verified; Supabase credentials are still needed for live data.

```bash
npm install
cp .env.example .env.local   # fill in Supabase values; add Upstash/Gemini values as needed
npm run dev                  # http://localhost:3000
```

Apply the migrations in [`supabase/migrations/`](./supabase/migrations/) in order (`0001_initial.sql`, then `0002_api_support.sql`) using the Supabase SQL editor or `supabase db push`. Then run [`supabase/seed.sql`](./supabase/seed.sql) to add the eleven reference categories (no demo users, ideas or votes).

## Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Browser tests (Playwright) |

## Structure

```text
src/
  app/                 Pages + /api/v1 route handlers (App Router)
  components/          ui/ · layout/ · common/ · auth/ · submit/ · ideas/ · polls/ · profile/ · admin/ · legal/
  lib/
    ai/                Server-only Gemini REST helper (configured, unused)
    api/               Response envelope and rate limiting
    data/              Safe read helpers used by server pages
    supabase/          Browser, server and service-role clients
    validation/        Zod schemas shared by forms and APIs
    results.ts         Percentage and tie ranking helpers
supabase/migrations/   SQL schema, RLS policies, vote rules and search RPCs
supabase/seed.sql      Reference categories only
tests/                 Unit and Playwright smoke tests
```

## What is wired

- **Auth:** register, sign-in, sign-out, email verification callback, password reset and password update. Session refresh and protected routes are handled by `src/middleware.ts`.
- **Ideas:** public search/filter/sort RPC, detail endpoint, verified submission with idempotency, owner editing, and reporting.
- **Polls:** listing, detail, aggregate-only results, and transactional voting with server-side rules.
- **Profile & dashboard:** user-scoped reads and validated updates.
- **Admin:** role-gated queue with approve/reject/archive, reports, poll creation, categories, metrics, audit history and CSV export.
- **UI:** every form is connected to its API — auth, submission, profile, reporting, voting, moderation, analytics/export, category management and poll scheduling. Poll detail pages show live aggregate results, and dashboards show the signed-in participant's own ideas and votes.

**Deliberate choices:** no seed or demo data; public stats show zeros until real data exists; trending is not implemented; the service-role key is server-only; CSV export lives at `/api/v1/admin/export`.

Rate limiting uses a shared Upstash Redis REST counter when `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are set, and a per-process fallback otherwise.

`GEMINI_API_KEY` and the optional `GEMINI_MODEL` are server-only. `src/lib/ai/gemini.ts` provides a minimal REST helper and sends the key in an `x-goog-api-key` header, not the URL. No product flow uses Gemini yet. Before launch: configure Redis in production, confirm retention windows, and complete the security/accessibility review from the technical PRD.

## Verification

`npm run typecheck`, `npm run lint`, `npm test` (23 unit tests), `npm run build`, and `npm run test:e2e` (10 browser tests across desktop and mobile) all pass.

Playwright normally downloads its own Chromium (`npx playwright install chromium`). If that download is blocked but Chrome or Edge is already installed, opt in to that browser:

```bash
PLAYWRIGHT_BROWSER_CHANNEL=chrome npm run test:e2e
PLAYWRIGHT_WEBSERVER_COMMAND="npm run start" npm run test:e2e   # test the production build
```

Without Supabase environment variables, public pages and read-only APIs render with empty data; protected pages redirect to sign-in and protected APIs return `401`. HTTP smoke checks against `next start` confirmed public pages `200`, empty public API payloads, and protected APIs `401`.

If the project is stored in OneDrive Files On-Demand, Next.js can fail with `EINVAL … readlink … .next` when OneDrive turns build files into sync placeholders. Delete `.next` and rebuild; the files are regenerated.

## Conventions

- TypeScript strict mode; path alias `@/*` → `src/*`.
- Public reads use the anon key with RLS; privileged reads use the service-role client only inside admin route handlers.
- API errors follow `{ "error": { "code", "message", "fields" } }`.
- Purple (`brand`) is the only accent colour; neutral slate is used for everything else.
