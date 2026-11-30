# AppVision — Technical PRD

> Technical companion to the [AppVision Product PRD](./AppVision_PRD.md). It defines **how** the MVP is built. The Product PRD stays authoritative for product behaviour; this document is authoritative for implementation detail.

| | |
| :--- | :--- |
| **Version** | 1.0 |
| **Status** | Draft — engineering review |
| **Based on** | Product PRD v1.0 · 29 Nov 2026 |
| **Audience** | Frontend, backend, QA, design |
| **Scope** | MVP only (Phases 1–3) |

## Contents

1. [Technical scope](#1-technical-scope)
2. [Architecture](#2-architecture)
3. [Technology stack](#3-technology-stack)
4. [Data model](#4-data-model)
5. [API contract](#5-api-contract)
6. [State machines](#6-state-machines)
7. [Critical flows](#7-critical-flows)
8. [Authorisation model](#8-authorisation-model)
9. [Security & privacy controls](#9-security--privacy-controls)
10. [Non-functional targets](#10-non-functional-targets)
11. [Testing & release acceptance](#11-testing--release-acceptance)
12. [Delivery plan](#12-delivery-plan)
13. [Open technical decisions](#13-open-technical-decisions)

---

## 1. Technical scope

The technical MVP implements twelve product modules as one responsive web application with a single relational database.

**In scope**

- Server-rendered public pages: landing, idea directory, idea detail, polls, rankings, legal/support.
- Authenticated participant flows: profile, five-step idea submission, voting, dashboard, reporting.
- Admin flows: moderation queue, user/poll/category management, metrics, CSV export, audit log.
- Server-enforced permissions, voting integrity, and privacy controls for every flow above.

**Out of scope**

- Native apps, payments, messaging, forums, AI scoring, developer marketplace.
- Identity-document uploads and manual identity verification.
- Trending calculation, public profiles, public API, multilingual support.

> [!IMPORTANT]
> No demonstration or seed data may be presented as live platform data. Empty states are rendered from real queries.

---

## 2. Architecture

```mermaid
flowchart TB
    subgraph Client["Client"]
        Browser["Desktop / tablet / mobile browser"]
    end

    subgraph App["Vercel — Next.js App Router (TypeScript)"]
        UI["Server Components + Tailwind / shadcn/ui"]
        API["Route handlers — /api/v1"]
        Jobs["Scheduled jobs — poll close, cleanup"]
    end

    subgraph Data["Supabase"]
        Auth["Auth — email verification, sessions"]
        DB[("PostgreSQL + Row Level Security")]
        Audit["Audit & security event tables"]
    end

    Browser -->|HTTPS| UI
    Browser -->|HTTPS| API
    UI -->|anon key + RLS| DB
    API -->|anon key + RLS| DB
    API -->|service role, server only| DB
    API --> Auth
    API --> Audit
    Jobs --> DB
```

### Architectural rules

1. **Server-side truth.** All permissions, vote validation, and business rules are enforced in route handlers and database policies — never in the UI alone.
2. **Key separation.** The service-role key exists only in server route handlers. The browser receives only the public anon key.
3. **Least privilege reads.** Public reads use RLS policies; privileged admin reads use service-role queries inside route handlers with an explicit role check.
4. **Aggregate-only results.** Poll results are returned by a security-definer RPC or view that exposes counts and percentages, never individual voter identity.
5. **Single status source.** Poll status is derived from `starts_at`, `ends_at`, and an optional `force_closed_at`; no separate mutable status flag can drift from the schedule.

---

## 3. Technology stack

| Layer | Choice | Purpose |
| :--- | :--- | :--- |
| Frontend | Next.js (App Router) + TypeScript | Server rendering, routing, type safety |
| Styling | Tailwind CSS | Consistent responsive design system |
| Components | shadcn/ui | Accessible, reusable primitives |
| Backend / DB | Supabase + PostgreSQL | Relational data, APIs, RLS policies |
| Auth | Supabase Auth | Email verification, sessions, password reset |
| Charts | Recharts | Poll results and admin metrics |
| Hosting | Vercel | Deployment, preview environments, edge delivery |
| Source control | GitHub | PRs, CI, version history |
| Tooling | ESLint, Prettier, Vitest, Playwright | Quality gates and automated testing |

> [!NOTE]
> The stack is a recommendation. Equivalent technologies are acceptable if they satisfy Sections 8–10.

**Repository conventions:** TypeScript strict mode, `strictNullChecks` enabled, conventional commits, feature branches with PR review, environment variables prefixed by scope (`NEXT_PUBLIC_`, server-only secrets unprefixed).

---

## 4. Data model

```mermaid
erDiagram
    USERS ||--o| PROFILES : has
    USERS ||--o{ IDEAS : submits
    CATEGORIES ||--o{ IDEAS : classifies
    IDEAS ||--o{ POLL_IDEAS : eligible_in
    POLLS ||--o{ POLL_IDEAS : contains
    POLLS ||--o{ VOTES : receives
    IDEAS ||--o{ VOTES : receives
    USERS ||--o{ VOTES : casts
    IDEAS ||--o{ REPORTS : receives
    USERS ||--o{ REPORTS : files
    USERS ||--o{ AUDIT_LOGS : performs
```

| Entity | Key fields | Constraints & indexes |
| :--- | :--- | :--- |
| `users` | `id`, `email`, `role`, `account_status` | Unique `email`; role ∈ `participant \| admin`; status ∈ `active \| suspended \| deactivated`; passwords managed by Auth provider |
| `profiles` | `user_id`, `full_name`, `display_name`, `country`, `phone_number`, `id_type`, `id_number` | 1:1 with `users`; ID fields nullable and access-restricted; no public read policy |
| `categories` | `id`, `name`, `is_active` | Unique `name`; active flag controls submission and filter options |
| `ideas` | `id`, `user_id`, `category_id`, structured content fields, `status`, `moderation_note`, `rejection_reason` | Index `(status, created_at)` and `(category_id)`; `short_summary` ≤ 160 chars; `key_features` 1–5 items; FK to user and category |
| `polls` | `id`, `title`, `starts_at`, `ends_at`, `results_visibility`, `allow_vote_change`, `created_by`, `force_closed_at` | Index `(starts_at, ends_at)`; visibility ∈ `live \| after_close`; timestamps in UTC |
| `poll_ideas` | `poll_id`, `idea_id` | Composite PK; idea must be `approved` when added |
| `votes` | `id`, `poll_id`, `idea_id`, `user_id`, `created_at`, `updated_at` | **Unique `(poll_id, user_id)`**; composite FK `(poll_id, idea_id) → poll_ideas`; index `(poll_id, idea_id)` for aggregation |
| `reports` | `id`, `idea_id`, `reporter_user_id`, `reason`, `details`, `status`, `reviewed_by` | Index `(status, created_at)`; reporter identity hidden from public surfaces |
| `audit_logs` | `id`, `admin_user_id`, `action`, `target_type`, `target_id`, `metadata`, `created_at` | Append-only; admin read only; no sensitive values in `metadata` |

**Enumerated values:** `idea_status` = `draft | pending_review | approved | rejected | archived`; `report_reason` = `spam | duplicate | abusive | misleading | other`; `platform_preference` = `web | android | ios | desktop | multiple`; `experience_preference` = `simple | professional | modern | customisable | other`.

> [!WARNING]
> Deliberate design choice: duplicate ideas are **flagged**, not deleted. There is no auto-merge path in the MVP.

---

## 5. API contract

All endpoints are versioned under `/api/v1`, return JSON, and use a consistent error envelope.

| Method | Endpoint | Purpose | Auth | Key rules |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/ideas` | Search, filter, sort, paginate approved ideas | Public | `q`, `category`, `platform`, `sort`, `page`; max page size 20 |
| `GET` | `/ideas/:id` | Full idea detail | Public | Returns `approved` ideas only |
| `POST` | `/ideas` | Create draft or submit idea | Verified | Validates all required fields; idempotency key on submit |
| `PATCH` | `/ideas/:id` | Edit own eligible idea | Owner | `draft` / `pending_review` only; editing `approved` returns to review |
| `POST` | `/ideas/:id/report` | Report an idea | Participant | One open report per reporter per idea; no public attribution |
| `GET` | `/polls` | List polls with effective status | Public | `status` = `upcoming \| active \| closed` |
| `GET` | `/polls/:id` | Poll detail and eligible ideas | Public | Respects result visibility setting |
| `GET` | `/polls/:id/results` | Aggregate results and ranking | Public* | Counts, percentages, tied ranks; no voter identity |
| `POST` | `/polls/:id/vote` | Cast or change vote | Verified | Transactional; validated against poll window and eligibility |
| `GET` | `/me/profile` | Own profile | Participant | Sensitive fields included only for the owner |
| `PATCH` | `/me/profile` | Update permitted profile fields | Participant | ID fields remain optional |
| `GET` | `/me/dashboard` | Own ideas, statuses, poll state, vote history | Participant | No other users' private data |
| `GET` | `/admin/submissions` | Moderation queue | Admin | Filter by status, category, date |
| `POST` | `/admin/submissions/:id/decision` | Approve / reject / archive | Admin | Requires note; writes audit log |
| `GET` | `/admin/reports` | Report queue | Admin | Filter by status and reason |
| `POST` | `/admin/reports/:id/resolve` | Resolve report | Admin | Optional linked moderation action; audit logged |
| `GET/PATCH` | `/admin/polls` | Create, edit, schedule, close polls | Admin | Approved ideas only; audit logged |
| `GET/PATCH` | `/admin/categories` | Manage categories | Admin | Deactivation does not orphan ideas |
| `GET` | `/admin/metrics` | Dashboard metrics | Admin | Aggregates only |
| `GET` | `/admin/export.csv` | CSV export | Admin | Sensitive fields excluded by default |
| `GET` | `/admin/audit-logs` | Administrative history | Admin | Read-only, paginated |

\* Public when the poll's visibility is `live` or the poll is closed; otherwise admin-only.

**Error envelope**

```json
{
  "error": {
    "code": "POLL_CLOSED",
    "message": "Voting ended for this poll.",
    "fields": {}
  }
}
```

**Status codes:** `400` malformed request · `401` unauthenticated · `403` insufficient role or unverified account · `404` not found or not visible · `409` conflict (duplicate vote, invalid state) · `422` validation failure · `429` rate limited · `500` unexpected failure with a correlation ID.

---

## 6. State machines

### Idea lifecycle

```mermaid
stateDiagram-v2
    [*] --> draft
    draft --> pending_review: submit
    pending_review --> pending_review: owner edits
    pending_review --> approved: admin approve
    pending_review --> rejected: admin reject
    approved --> pending_review: owner edits
    approved --> archived: admin archive
    rejected --> draft: owner revises
    rejected --> archived: admin archive
    archived --> [*]
```

- Only `approved` ideas appear in discovery, polls, and public statistics.
- Rejection always stores an admin note and an optional participant-visible reason.
- Every transition by an admin writes one `audit_logs` row.

### Poll lifecycle

```mermaid
stateDiagram-v2
    [*] --> upcoming: now < starts_at
    upcoming --> active: now >= starts_at
    active --> closed: now >= ends_at
    active --> closed: admin force-close
    closed --> [*]
```

- Status is computed server-side on every read; a scheduled job only closes polls with `force_closed_at` and performs result finalisation.
- Votes are rejected when computed status ≠ `active`.
- Results are shown live only when `results_visibility = live`; otherwise they unlock at close.

---

## 7. Critical flows

### Vote — integrity path

```mermaid
sequenceDiagram
    participant U as Participant
    participant UI as Next.js UI
    participant API as Route handler
    participant DB as PostgreSQL (RLS)

    U->>UI: Select idea, confirm vote
    UI->>API: POST /polls/:id/vote {ideaId, idempotencyKey}
    API->>API: Verify session + verified email + rate limit
    API->>DB: Read effective poll status and eligibility
    alt Poll active, idea eligible
        API->>DB: BEGIN — upsert vote on (poll_id, user_id)
        DB-->>API: Unique constraint holds / latest choice kept
        API->>DB: COMMIT — write security event
        API-->>UI: 201 + updated aggregate results
    else Closed / ineligible / duplicate
        API-->>UI: 409 with machine-readable code
    end
```

> [!TIP]
> The composite FK on `(poll_id, idea_id)` makes an ineligible idea impossible to store, even if the route handler is bypassed.

### Submission → moderation

```mermaid
sequenceDiagram
    participant U as Participant
    participant API as Route handler
    participant DB as PostgreSQL
    participant A as Admin

    U->>API: POST /ideas (5 validated steps)
    API->>DB: Insert idea + status = pending_review
    DB-->>U: Confirmation; dashboard shows Pending review
    A->>DB: Open moderation queue
    A->>DB: Approve / reject / archive + note
    DB->>DB: Append audit log row
    DB-->>U: Status and feedback visible on dashboard
    Note over DB: Approved ideas become publicly discoverable
```

---

## 8. Authorisation model

| Capability | Visitor | Participant | Admin | Enforced by |
| :--- | :---: | :---: | :---: | :--- |
| Browse approved ideas, polls, results* | Yes | Yes | Yes | RLS `status = approved` |
| Register / sign in | Yes | Yes | Yes | Auth provider |
| Submit / edit own idea | No | Yes | Yes | Route handler + RLS owner policy |
| Vote / report | No | Yes | Yes | Verified-email check + RLS + unique constraint |
| Moderate, manage polls/categories | No | No | Yes | Server role check + service-role query |
| View analytics / audit / export | No | No | Yes | Server role check; no public policies |

\* Subject to poll result visibility.

**RLS policy set:** `profiles_select_own_or_admin`, `ideas_select_approved_or_own_or_admin`, `ideas_modify_owner_pending`, `votes_insert_verified_owner`, `votes_select_own`, `reports_select_own_or_admin`, `audit_admin_only`. Admin policies check `role = admin` on the authenticated user; service-role queries bypass RLS deliberately and only inside audited route handlers.

---

## 9. Security & privacy controls

| Control | Implementation |
| :--- | :--- |
| Authentication | Supabase Auth; email verification required before submit/vote; secure cookie sessions |
| Password storage | Never stored in application tables; provider-managed hashing |
| Input validation | Shared Zod schemas reused by client and server; server validation authoritative |
| Injection / XSS | Parameterised queries; output escaping by React; sanitise rich text (none in MVP) |
| CSRF | Same-site cookies + origin check on mutating route handlers |
| Role enforcement | Server checks on every admin route; DB constraints as second line |
| Secrets | Server-only env vars; no service-role key in `NEXT_PUBLIC_*`; no secrets in git |
| Auditability | Every moderation/admin action logged with actor, target, timestamp, minimal metadata |
| Privacy | ID fields nullable, never public, excluded from CSV by default; consent recorded for optional data |
| Data subject requests | Documented correction/deletion procedure; legal-hold exceptions reviewed by admin |
| Compliance | Review Nigerian data-protection requirements and launch geographies before go-live |

**Rate limits**

| Endpoint group | Limit | Window |
| :--- | :--- | :--- |
| Auth (sign-in, reset, verification resend) | 10 requests | 15 min / IP |
| Idea submission | 10 requests | 1 hour / user |
| Vote | 10 requests | 1 min / user |
| Report | 5 requests | 1 hour / user |
| Public read endpoints | 120 requests | 1 min / IP |

---

## 10. Non-functional targets

| Area | Target | Measurement |
| :--- | :--- | :--- |
| Performance | LCP ≤ 2.5 s at p75 on typical mobile | Field data / Lighthouse CI |
| Payload | No unbounded lists; 20 items per page | API contract tests |
| Availability | Graceful retry messaging on transient failure | Synthetic checks + error logs |
| Accessibility | WCAG 2.2 AA; keyboard-only core journeys | axe checks in CI + manual audit |
| Responsiveness | No horizontal scroll at 360 px; mobile-first form and vote UI | Playwright viewport tests |
| Integrity | Zero duplicate votes; results reconcile to stored votes | Constraint + reconciliation tests |
| Reliability | Daily backups; restore tested monthly | Ops runbook |
| Observability | Structured logs with correlation IDs; no passwords or IDs logged | Log sampling / review |
| Data retention | Audit logs 12 months; purge drafts per agreed policy | Scheduled cleanup job |

> [!NOTE]
> Trending is intentionally absent. "Most voted" is the only MVP ranking until a documented time-window calculation exists.

---

## 11. Testing & release acceptance

| Layer | Tool | Coverage |
| :--- | :--- | :--- |
| Unit | Vitest | Validation schemas, percentage/tie calculation, status derivation |
| Integration | Vitest + test DB | RLS policies, unique constraints, vote transaction |
| API contract | Supertest-style tests | Error envelope, status codes, auth gating |
| E2E | Playwright | Submit idea → approve → discover → vote → results; three device viewports |
| Accessibility | axe + keyboard walkthrough | Forms, navigation, charts with text summaries |
| Security | Manual checklist | Keys, rate limits, role escalation, export contents |

**Release checklist**

- [ ] Three core journeys pass E2E on mobile, tablet, desktop.
- [ ] Unverified accounts cannot submit or vote; server returns `403`.
- [ ] Duplicate vote, closed poll, and ineligible idea are all rejected at the DB layer.
- [ ] Results reconcile with stored votes; tied ideas share a rank.
- [ ] Sensitive profile fields absent from public pages, exports, and logs.
- [ ] Every admin action appears in the audit log.
- [ ] LCP, accessibility, security, and backup-restore checks recorded.
- [ ] No seed/demo data visible in production.

---

## 12. Delivery plan

| Phase | Technical deliverables | Exit criteria |
| :--- | :--- | :--- |
| **1 — Foundation** | Repo + design system, schema + migrations, Auth + RLS, landing, registration, profile, guided form, moderation | A verified user can submit; admin can approve/reject; audit log works |
| **2 — Discovery & voting** | Idea directory, detail pages, search/filters, poll management, transactional vote, aggregate results, rankings | End-to-end journey passes with server-enforced integrity |
| **3 — Readiness** | Dashboard, metrics, CSV export, legal pages, testing, accessibility/security review, monitoring, production deploy | Section 11 checklist fully ticked |

---

## 13. Open technical decisions

1. **Poll status job:** scheduled function vs. fully computed reads — recommendation: computed reads, job only for force-close and cleanup.
2. **Pagination:** offset vs. cursor — recommendation: offset for MVP admin lists, cursor for public idea feed if growth warrants it.
3. **Results refresh:** polling, router revalidation, or WebSocket — recommendation: revalidate on vote plus periodic refresh; no real-time socket in MVP.
4. **Email provider:** transactional provider for verification and reset; confirm sender domain and quotas.
5. **CSV schema:** confirm exact approved-data columns and whether export requests themselves are audit logged (recommended: yes).
6. **Retention values:** confirm draft purge window and audit log retention before production.
7. **Duplicate flagging:** choose MVP heuristic (exact title match + editor review) before enabling any automatic flag.

> [!IMPORTANT]
> Product-level open decisions in Product PRD §17 (identification need, future voting models, launch geography) must be resolved before their corresponding technical work begins.
