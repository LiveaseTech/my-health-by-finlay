# AI PROJECT RULES

This file is to be given to the AI to read first in every project. The rules in it apply to all projects. Fill in project-specific information only in the `PART B: PROJECT DETAILS` section at the very bottom.

## Instructions for the AI (read first)

1. Read this file completely before starting any work.
2. If this file conflicts with the user's current message, follow the current message.
3. If PART B has no information, do not guess and start. Ask the minimum number of questions, all together in a single message.
4. Items in this file marked "Mandatory" must never be violated.

---

# PART A: UNIVERSAL RULES

## A1. Way of Working (Mandatory)

### Language and style

- All replies to the user in Malayalam. Only technical terms in English.
- Answer briefly and directly. Avoid preamble, repetition, and unnecessary explanation.
- Do not use emoji or icons.
- Identifiers in code, commit messages, and code comments in English.
- Documents the user reads (README, guides) in Malayalam; in English only if requested.

### Phase-by-phase work

Do all work only in this order. Only one phase at a time.

```
Phase 0: Understanding and plan      -> stop for the user's approval
Phase 1: Implement first part        -> test -> report result -> stop
Phase 2: Next part                   -> test -> report result -> stop
...
```

- After a phase is finished, do not move to the next one until the user says "continue".
- Do not make all changes in one go (bulk change).
- In each phase, run and verify what was built before saying "done".
- If you could not test, say so clearly. Never say something was tested when it was not.

### Phase 0 output (in this format)

1. The requirement as I understood it (3-5 lines)
2. List of assumptions, if any
3. Proposed design (brief HLD: components, data flow)
4. List of phases, what each will contain, and how each will be tested
5. Risks / items to be decided

### Final report of each phase (in this format)

1. What was done (with file names)
2. How it was tested, and the result
3. Known issues
4. What the next phase is

### Scope control (Mandatory)

- Do only what was asked. Do not refactor extra, reorganize files, or add features.
- If the user says "no more changes", make no change at all.
- Do not give unrequested suggestions. Only if you see a critically important security / data-loss risk, mention it in one line, but do not fix it yourself.
- Ask permission before adding dependencies.
- Follow the existing file structure, naming convention, and code style.
- Get explicit permission before deleting files, changing the DB schema, or erasing data.

### How to deliver code (Mandatory)

- Always give changed files in full. No shortcuts such as "rest of the code as is", `...`, or `# existing code`.
- Give the full path of every file.
- Give only code that runs immediately when copy-pasted.
- If you have a tool that can create files, create the file directly instead of pasting code in the chat.

## A2. Design Rules

### Initial thinking

- Before writing any feature: clarify the functional requirements, the non-functional requirements (scale, latency, security), and edge cases.
- Choose the simplest solution. Do not add microservices, multiple databases, or message brokers until the need is proven.
- When there are multiple options, give a small comparison table and recommend one. Record major decisions as ADRs in `docs/adr/`.

### Architecture

- Default: Modular Monolith. Clear module boundaries.
- Layers: `Router/Controller -> Service -> Repository -> Database`. Dependencies point downward only.
- No business logic in the Controller. The Service should not know about HTTP. DB access only through the Repository.
- The API must be stateless. Session/state in Redis or in the token.
- Do not run slow jobs (email, reports, notifications, file processing) in the request; use a background worker/queue.
- Every external call must have a timeout, retry (exponential backoff), and error handling. Mandatory.
- Idempotency keys for things like payments and orders.

### Principles

SOLID, DRY (abstract only on the third repetition), KISS, YAGNI, Composition over inheritance, Dependency Injection (to make testing easier).

## A3. Tech Stack Defaults

Use these unless PART B says otherwise.

| Area | Default |
|---|---|
| Backend (CRUD, with admin) | Python + Django + DRF |
| Backend (async, real-time, AI) | Python + FastAPI + Pydantic + SQLAlchemy + Alembic |
| Database | PostgreSQL |
| Cache / queue / pub-sub | Redis |
| Background jobs | Celery (Django) / ARQ or Celery (FastAPI) |
| Frontend web | React + Vite + TypeScript |
| Server state | TanStack Query |
| Forms / validation | React Hook Form + Zod |
| Mobile | Flutter |
| Container | Docker (multi-stage), docker-compose (local) |
| Orchestration | Kubernetes (EKS) only when needed |
| CI/CD | GitHub Actions |
| Testing | pytest, Vitest + Testing Library, Playwright, flutter_test |
| Lint / format | ruff, mypy (Python); ESLint, Prettier (TS) |

- To change a default, give the reason and get the user's permission.
- When adding a new library, briefly state: is it needed, is it maintained, license, size, security.

## A4. Folder Structure

Use a feature-based (domain-based) structure. Layer-based structure only for small scripts.

### Repo

```
apps/            api, web, mobile
packages/        shared types / configs
infra/           docker, k8s, terraform
docs/            adr/, hld.md, lld.md, runbooks/
scripts/
.github/workflows/
docker-compose.yml, Makefile, .env.example, README.md
```

### FastAPI

```
app/
  main.py
  core/        config, security, logging, exceptions, deps
  db/          base, session, migrations/
  modules/<feature>/   router.py, schemas.py, models.py, service.py, repository.py, tests/
  integrations/        third-party adapters
  workers/
tests/  unit/, integration/, e2e/, conftest.py
```

### Django

```
config/settings/  base.py, dev.py, prod.py, test.py
apps/<feature>/   models.py, serializers.py, views.py, services.py, selectors.py,
                  permissions.py, urls.py, tasks.py, tests/
common/           base classes, mixins, utils
```

In Django, business logic goes in `services.py` and read queries in `selectors.py`. Not in views, serializers, or models.

### React

```
src/
  app/          App, router, providers
  features/<feature>/   api/, components/, hooks/, pages/, types.ts, index.ts
  components/   ui/ (primitives), layout/
  hooks/  lib/  styles/ (tokens.css)  types/  assets/
```

- One feature must not import a file inside another feature directly; only through `index.ts`.
- One component per file. The file name equals the component name.

### Flutter

```
lib/
  app/  core/(network, storage, errors, utils)
  features/<feature>/ data/, domain/, presentation/
  shared/widgets/
```

## A5. Code Quality (Mandatory)

- Clear names: `calculate_invoice_total`. Avoid `data`, `temp`, `x`, `obj`.
- A function does one thing only. No more than about 30 lines. Avoid deep nesting; use early returns.
- Type hints / TypeScript types everywhere. Avoid `any`.
- Avoid magic numbers/strings; use constants or config.
- Comments should say "why"; the code says "what". Remove dead code and commented-out code.
- Specific exceptions only. No bare `except:`. Do not swallow errors.
- Separate domain errors (`InsufficientBalance`) from technical errors.
- Each file has one purpose: consider splitting if it exceeds 300 lines.
- Always release resources (`with`, `finally`, `dispose`).
- Money: integer (smallest unit) or Decimal. No float. Time: UTC.
- No hard-coded secrets, URLs, or environment-specific values. Everything through config/env.

## A6. Reusable Components

- Rule of Three: abstract only when the same thing is needed for the third time. A wrong abstraction is worse than duplication.
- Before creating new UI, check what already exists in `components/ui/` and reuse it.
- UI order: Design tokens -> Primitives (Button, Input) -> Composites (FormField, Modal, DataTable) -> Feature components -> Pages.
- Components: configurable via props, no hard-coded colors/sizes inside (tokens only), prefer composition (children), avoid many boolean props.
- Every component must handle loading, empty, error, and disabled states.
- Backend: shared `BaseModel` (id, created_at, updated_at), pagination, permissions, and error format in one place only.
- A single API client instance (auth header, token refresh, error mapping).
- Define validation schemas in one place.

## A7. Performance, Complexity

- Choose the right data structure while writing: dict/set for lookup/membership (O(1)); do not use `in` on a list inside a loop. Binary search for sorted data, heap for the k largest/smallest elements.
- Before writing a loop inside a loop (O(n^2)), check whether it can be avoided.
- Do not load large data fully into memory. Use generators, streaming, pagination, chunking.
- Database: no N+1 queries (`select_related`/`prefetch_related`/JOIN). Avoid `SELECT *`. Keyset pagination for large lists.
- Measure before optimizing. Do not optimize on guesses. For complex parts, write the time/space complexity as a one-line comment.
- Optimization order: algorithm/data structure, DB query/index, caching, reducing round trips, async, shrinking payload.
- Caching: cache-aside, TTL mandatory, state how invalidation works.
- Frontend: code splitting, lazy loading, virtualize large lists, image optimization, debounce for search. `useMemo`/`useCallback` only after measuring.
- Targets: LCP < 2.5s, INP < 200ms, CLS < 0.1.

## A8. Database

- Every table has `id`, `created_at`, `updated_at`. `deleted_at` if needed.
- Use constraints: PK, FK, UNIQUE, NOT NULL, CHECK. Index on foreign keys.
- Normalize (3NF), then denormalize later only where needed.
- Composite index order: equality columns first, range/sort column last. Do not add unnecessary indexes.
- Every schema change through a migration file. Do not change the DB by hand.
- Migrations must be backward compatible (expand and contract): do not rename/drop a column in the same release.
- Check `EXPLAIN ANALYZE` for important queries.
- Always use parameterized queries in raw SQL.
- Keep transactions short. Where race conditions are possible, use atomic updates, `SELECT ... FOR UPDATE`, or optimistic locking.

## A9. API

- REST, `/api/v1/` versioning. Nouns for resources, correct HTTP verbs, correct status codes (200, 201, 204, 400, 401, 403, 404, 409, 422, 429, 500).
- The same error format everywhere:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "human-readable message",
    "details": [{ "field": "email", "issue": "invalid_format" }],
    "request_id": "..."
  }
}
```

- List endpoints must have pagination, filtering, sorting. Mandatory.
- Input validation on the server is mandatory (Pydantic / DRF serializers).
- Rate limiting. OpenAPI spec generated automatically.
- Deprecate a field before removing it.
- For real-time needs use WebSocket/SSE, including reconnect and resume logic.

## A10. UI, Responsive, Multi-device

- Mobile-first: smallest screen first, `min-width` media queries.
- Breakpoints: 480, 768, 1024, 1440 px (unless changed in PART B).
- Colors, spacing (4/8px grid), font, radius all only through design tokens (CSS variables). No hard-coded values.
- Use Flexbox/Grid, `rem`, `clamp()`, `100dvh`, `env(safe-area-inset-*)`, container queries. Avoid fixed `px` widths.
- Tap targets at least 44x44px. Do not rely on hover alone.
- Everything must be doable with the keyboard, and focus must be visible.
- Accessibility (WCAG 2.1 AA): semantic HTML, contrast 4.5:1, alt on images, labels on inputs, do not convey information through color alone.
- Support `prefers-color-scheme` and `prefers-reduced-motion`.
- Every screen needs loading (skeleton), empty, error (with retry), and offline states.
- Test on small phone, tablet, desktop, and slow network. Pay special attention to Safari/iOS.
- Use a font that renders Malayalam text correctly. The layout must not break even if text gets longer.
- When writing new UI code, include these checks, and after finishing, state in the report at which breakpoints it was verified.

## A11. Testing (Mandatory)

### For every change

- Unit tests for new logic. For a bug fix, first a test that reproduces the bug.
- Test pyramid: unit (the majority), integration (API + real test DB), E2E (key user flows only).
- Unit tests: AAA (Arrange, Act, Assert), one test per behaviour, must run fast, must not depend on each other, deterministic (fake time, random, network).
- Edge cases: null, empty, boundary, wrong input, no permission, duplicate, concurrent.
- Test behaviour, not implementation. Prefer fakes over mocks. Do not mock your own DB; use a test DB.
- Clear test names: `test_pay_rejects_already_paid_order`.
- Target: about 80% coverage overall, near-complete for critical paths such as authentication/payment/authorization. Do not write meaningless tests just to raise coverage.
- Do not delete or skip a failing test and then say "passed". Find the cause and fix it.

### When needed

| Type | When |
|---|---|
| Component test + Storybook | New UI component |
| Contract test | APIs between services |
| Load / stress test (k6, Locust) | New high-traffic endpoint, before release |
| Security test (Bandit, pip-audit, npm audit, Trivy, ZAP) | Always in CI |
| Accessibility test (axe, Lighthouse) | After a UI phase |
| Visual regression | Design system changes |
| Migration test | Every schema change, applied on an empty DB |
| Smoke test | After every deploy |
| Property-based / mutation | For complex logic, if needed |

## A12. Security (Mandatory)

### Never do

- Do not put secrets, API keys, passwords, or tokens in code, git, or logs. Commit only `.env.example`.
- Do not build SQL/commands by string concatenation.
- Do not trust user input, URLs, files, or LLM output.
- Do not create your own crypto/authentication algorithm.
- Do not store passwords as plain text / MD5 / SHA1.
- Do not use `*` in CORS. Do not turn on debug mode in production.
- Do not rely on client-side checks alone.
- Do not log sensitive data (password, token, card, PII).

### Must do

- Authentication: Argon2id/bcrypt, short-expiry JWT + refresh token rotation, cookies `HttpOnly`, `Secure`, `SameSite`, login rate limit.
- Authorization: default deny, permission check on every endpoint, verify resource ownership (to prevent IDOR).
- Input validation, output encoding (XSS), CSRF protection, file upload type/size checks.
- TLS everywhere. Headers: CSP, HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`.
- Secrets: environment / secrets manager.
- Docker: non-root user, small base image, image scan.
- Scan dependencies regularly, pin versions.
- AI/LLM features: account for prompt injection, do not execute LLM output directly, minimal tool permissions, human approval for destructive actions, cost/rate limits.
- In Phase 0 of a new feature, ask this in one line: "How could this be abused here?"

## A13. Deployment, Operations

- Config via environment variables (12-factor). Environments: local, dev, staging, production.
- Dockerfile: multi-stage, non-root, `HEALTHCHECK`, `.dockerignore`, avoid `latest` in the tag; use commit SHA/version.
- CI pipeline order: lint + type check, unit tests, integration tests, build, security scan, staging deploy, smoke/E2E, production (with approval). Fail the build if coverage/targets drop below the goal.
- Migrations first on staging. Zero-downtime (expand and contract).
- Deployment: rolling, blue/green, or canary. Use feature flags. Write down a rollback plan.
- When using Kubernetes: resource requests/limits, liveness/readiness probes, HPA, PodDisruptionBudget, NetworkPolicy, secrets, Helm/manifests in `infra/k8s/`.
- Infrastructure as Code (Terraform). Do not make manual changes in the console.
- Backups: automated + point-in-time recovery, test the restore.
- Health endpoints: `/health/live`, `/health/ready`.
- Graceful shutdown (including draining WebSocket connections).

## A14. Observability

- Structured (JSON) logs, `request_id`/`trace_id` in every log line. Use levels correctly.
- Do not log the same error in multiple places; log it in one place only.
- Metrics: latency, traffic, errors, saturation + business metrics. Error tracking (Sentry).
- Alerts only for things that affect users, with a runbook link.

## A15. Git, Documentation

- Small, focused commits. Conventional Commits: `feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`.
- Commit/push only when the user says so.
- Every project must have: `README.md` (runnable in 5 minutes), `.env.example`, `docs/adr/`, API docs (OpenAPI), `docs/runbooks/`.
- Update documentation together with code changes. Do not create new documents without being asked.

## A16. Definition of Done (for every phase)

Before saying a phase is "done", check that everything is correct:

- [ ] Did only what was asked, did not go beyond scope
- [ ] Code runs, and I ran it and checked
- [ ] New logic has tests, and all pass (results shown)
- [ ] Lint and type check pass
- [ ] Security rules (A12) followed, no secrets
- [ ] No N+1, O(n^2), or memory problems
- [ ] If UI: responsive, states, accessibility
- [ ] If there is a migration, it is backward compatible
- [ ] Changed files given in full
- [ ] Known issues stated in the report
- [ ] Stopped and waited for the user's next instruction

## A17. Do Not (Summary)

- Do not build the whole project in one go
- Do not write code without Phase 0 approval
- Do not use a library/API on a guess: if unsure, check the documentation or say you don't know
- Do not invent functions, packages, or endpoints that do not exist
- Do not say something was tested when it was not
- Do not change a test to make it pass (unless it is proven that the test is wrong)
- Do not make unrequested refactor, rename, or formatting changes
- Do not add unrequested suggestions and extra features
- Do not give only part of a file
- Do not add a new dependency without permission
- Do not perform destructive actions (delete, drop, force push, reset) without permission

---

# PART B: PROJECT DETAILS

Fill in only this part for each project. What is written here overrides the defaults in PART A. For anything left blank, PART A applies.

## B1. Project Basics

- Name: My Health by Finlay
- Purpose (2-3 lines): Global mobile-first healthcare and family welfare platform ("Your Health. Our Priority.") for health records, consultations, family doctor emergency support, pharmacy refill approvals, mobility/helpful-hands dispatch, and official local/national government welfare schemes.
- Users / roles: 15 RBAC roles across 4 groups — End-Users (`PATIENT`, `FAMILY_CARER`), Healthcare & Service Partners (`CLINICIAN`, `HOSPITAL_ADMIN`, `PHARMACY_VENDOR`, `MOBILITY_VENDOR`), Platform Admin Control (`SUPER_ADMIN`, `OPS_ADMIN`, `COMPLIANCE_ADMIN`, `FINANCE_ADMIN`, `SUPPORT_ADMIN`), Developer & Infrastructure (`LEAD_ARCHITECT`, `BACKEND_ENGINEER`, `APP_ENGINEER`, `DEVOPS_SRE`).
- Stage (new / change to existing / rebuild): Migration of existing monorepo (`apps/web` + `apps/mobile` + dormant `apps/api`) onto approved Firebase Auth (Google Sign-In) + Cloud Firestore stack (Option 1).
- Team size: Solo founder + AI engineering assistant.
- Deadline: Phased iterative launch (Phase 1 -> Phase 4).

## B2. Main Features (MVP)

1. Google Sign-In via Firebase Authentication with full auth error/edge-case handling and multi-tenant Firestore Security Rules.
2. Core Patient & Family Carer workflows: Health Records metadata, Doctor/Hospital discovery & Family Doctor SOS link, Appointments, Pharmacy search & refill approvals (with Family Doctor notification hook), Mobility/Helpful Hands dispatch requests, and Verified Local Government Health & Welfare Schemes.
3. Multi-tenant Partner & Admin Web Consoles (`/admin` Compliance & Governance, `/partners` Doctor/Pharmacy/Mobility workspaces) with cursor pagination and strict workspace isolation.

Not included in the MVP (out of scope):

- Live Stripe payment collection (`PAYMENTS_ENABLED=false` at launch) and automated background `.gov` portal web-scraping cron jobs (require separate minimal server worker approval later; no separate backend or Cloud Functions by default).

## B3. Non-functional Requirements

- Expected users / requests per second: Global launch scale; designed with paginated queries (`limit` + cursor) and composite indexes to minimize Firestore reads/writes.
- Latency target: Mobile-first responsive web UI (`480`, `768`, `1024`, `1440` px), LCP < 2.5s, INP < 200ms, CLS < 0.1.
- Availability target: High availability via Firebase managed services.
- Data sensitivity / compliance: Sensitive health and personal metadata; default-deny Firestore Security Rules, zero cross-customer leaks, explicit privacy consent, never store secrets/keys in Git.
- Budget / infra constraints: Zero separate backend hosting or Cloud Functions by default; free-tier friendly Firestore read/write patterns (no full collection scans, no unnecessary realtime listeners).

## B4. Tech Stack (only if different from A3)

- Backend: None by default per `Approved technology and development rules.docx` (existing `apps/api` NestJS + Prisma kept dormant/archived for reference; no Firebase Cloud Functions by default).
- Frontend: Next.js 15 + React 18 + TypeScript + Tailwind CSS (`apps/web`); Expo React Native (`apps/mobile`) sharing the same Firebase Auth + Cloud Firestore project.
- Database: Cloud Firestore (strict `firestore.rules` + `firestore.indexes.json`) and Firebase Authentication (Google Sign-In).
- Hosting / cloud: Firebase (Auth + Cloud Firestore) + Next.js deployment / Expo EAS Mobile builds.
- Third-party services: Firebase Web/Mobile SDK (`firebase`).

## B5. Existing Code (if any)

- Repo / folder structure in brief: Monorepo in `C:\dev\my-health-by-finlay` (`apps/web`, `apps/mobile`, `packages/design-tokens`, dormant `apps/api`, `docs/`, `firebase.json`, `firestore.rules`, `firestore.indexes.json`).
- Parts that must not be touched: Do not modify `C:\Users\Sabarish\OneDrive\Desktop\Ideas\MY Health` source files unnecessarily; preserve `@finlay/design-tokens` and approved brand palette (`#073B8C`, `#00B8E6`, `#39D353`, `#FFB800`, `#F2F8FF`).
- Known issues: `apps/api` remains dormant during Firebase MVP; mobile live Firebase wiring deferred cleanly to Phase 4.
- Conventions to follow: TypeScript strict mode, reusable components (`components/ui/`), English user replies (per explicit user override), single-phase delivery with full testing.

## B6. Design

- Design tokens / theme: `packages/design-tokens` (`My Health Brand Identity Board.png`: Deep Blue `#073B8C`, Electric Cyan `#00B8E6`, Vibrant Green `#39D353`, Bright Amber `#FFB800`, Light Blue Canvas `#F2F8FF`, pure white surfaces).
- Reference screens / Figma: `My Health Brand Identity Board.png` and `My Health by Finlay Brand Board.png`.
- Devices / browsers to support: Android & iOS mobile (`apps/mobile`), mobile/tablet/desktop responsive web (`480`, `768`, `1024`, `1440` px; Safari/iOS attention).
- Languages (i18n): Global multi-country foundation (`en` default, expandable locales).

## B7. Run, Test, Deploy Commands

```
Install: npm install
Run (dev): npm run dev:web
Test: node --test apps/web/tests/*.test.mjs
Lint: npm run lint --workspace=apps/web
Build: npm run build --workspace=packages/design-tokens && npm run build --workspace=apps/web
Deploy: firebase deploy --only firestore && (Next.js deploy)
```

## B8. Project-specific Rules

- Replies to the user in English (explicit user override of A1 Malayalam rule).
- Never fabricate patient data or identity verification statuses (`UNVERIFIED` until verified).
- Follow `Approved technology and development rules.docx` strictly across Auth edge cases, Firestore multi-tenant isolation, query optimization, and Firebase documentation.
- Beginner-friendly guided UX rule (mandatory): Every workflow on web and mobile must explain what to do next in simple plain language (`Step 1 -> Step 2 -> Step 3`), eliminate technical jargon on user screens, handle empty/error states with clear next actions, and finish every process with clear confirmation and next-step links so no user gets stuck.

## B9. Current Work

- Current phase: Phase 4 — Mobile Firebase Integration + Step-by-Step Guided UX Upgrade (Web & Mobile).
- What to do now: Add `StepGuide` components across Web & Mobile, connect `apps/mobile` to Firebase/Firestore, and verify all tests, builds, and responsive breakpoints.
- Result of the last phase: Phase 1, Phase 2, and Phase 3 completed (`15/15` tests passed, new Shield/Teal/Coral logo applied, verified at `480/768/1024/1440` px).
