# OWNER DECISIONS & FINAL STAGE 1 EXECUTION CHECKLIST

**Project:** My Health by Finlay (`C:\dev\my-health-by-finlay`)  
**Companion Specification:** [MY_HEALTH_PHASE_2_ARCHITECTURE_PLAN.md](file:///C:/dev/my-health-by-finlay/MY_HEALTH_PHASE_2_ARCHITECTURE_PLAN.md) (Revision 2.1)  
**Date:** 2026-12-16  
**Execution State:** **PAUSED — Preparation Checklist Complete. Awaiting Explicit Owner Approval Before Step 0 or Stage 1**

> **Strict Restriction Observed:** Zero changes were made to `.gitignore`, source code, Prisma schema, migrations, dependencies, lockfiles, `.env*` files, databases, Firebase/Expo/EAS configs, or Git branches/history.

---

## 1. Recorded Owner Decisions & Mandatory Safeguards

1. **Core Architecture:** Approved in principle — single authoritative NestJS (`/api/v1`) + PostgreSQL (`Prisma ORM`) backend; Firebase Auth federated identity; Mobile (`Expo`) & Web (`Next.js` 5 portals) as stateless clients.
2. **Core Framework Freeze:** **Upgrades NOT Approved.** Exact preserved versions: `expo 52.0.49`, `expo-router 4.0.22`, `react 18.3.1`, `react-native 0.76.9`, `next 15.5.29`, `@nestjs/core 10.4.22`, `prisma 6.19.3`, `firebase 13.4.0`, `tailwindcss 3.4.19`, `typescript 5.9.3`. Existing working UI, Male/Female 3D anatomy mappings, 7-language RTL localisation (`en`, `ar`, `hi`, `ta`, `ml`, `es`, `de`), navigation, Expo/EAS settings (`7cfa0ff2-1fd9-4271-a7f0-8faebfd0d2cd`, `com.finlay.myhealth`, `myhealthfinlay`), and brand assets remain preserved.
3. **Canonical 18 Roles (1:1 Parity Across Prisma, `shared-domain`, API & Tests):**
   - *Admin & Governance (`5`):* `SUPER_ADMIN`, `OPS_ADMIN`, `COMPLIANCE_ADMIN`, `FINANCE_ADMIN`, `SUPPORT_ADMIN`
   - *Developer & Infrastructure (`4`):* `LEAD_ARCHITECT`, `BACKEND_ENGINEER`, `APP_ENGINEER`, `DEVOPS_SRE`
   - *Healthcare, Practice & Service Partners (`7`):* `CLINICIAN`, `CLINICAL_ASSISTANT`, `HOSPITAL_ADMIN`, `PHARMACY_VENDOR`, `MOBILITY_VENDOR`, `WELLNESS_PROVIDER`, `INDEPENDENT_PRACTITIONER`
   - *Citizens (`2`):* `PATIENT`, `FAMILY_CARER`
   - Engineering, infrastructure, and platform ops/admin roles are explicitly prevented from automatically accessing production clinical records.
4. **Immutable Audit & Privacy Compatibility:** SQL `BEFORE UPDATE OR DELETE` trigger on `audit_records`, restricted DB runtime privileges (`INSERT, SELECT` only for app role; separate migration owner role), audit-log read auditing, configurable retention + `retentionExemptHold` legal holds, and strictly **zero raw PHI inside `AuditRecord.metadataJson`** so privacy erasure/anonymisation obligations remain intact.
5. **External Action & Transaction Boundaries:** PostgreSQL `prisma.$transaction` covers **internal DB mutations only**; Pharmacy, SMS, Email, Push, Mobility, and Object Storage actions use async transactional outbox workers, `deduplicationKey` / `Idempotency-Key`, external delivery acknowledgements, and reconciliation sweepers.
6. **Real-Time Updates & Brand Colours:** NestJS SSE + PostgreSQL `LISTEN/NOTIFY` approved; Stage 1 brand colour alignment (`#073B8C`, `#00B8E6`, `#39D353`, `#FFB800`) approved in `packages/design-tokens`.

---

## 2. Verified `.gitignore` Audit & Pattern Impact

### Already Confirmed Ignored (Verified Read-Only via `git check-ignore -v`)
- `.env` and `apps/api/.env` and `apps/mobile/.env` -> matched by `.gitignore:16:.env`
- `apps/web/.env.local` -> matched by `.gitignore:20:.env.local`
- `apps/web/.local-care-sync.json` -> matched by `.gitignore:45:apps/web/.local-care-sync.json`
- Templates `.env.example` and `.env.local.example` explicitly kept trackable (`!.env.example`, `!.env.local.example`).

### Proposed `.gitignore` Additions for Step 0 (Dry-Run Tested Against Repo)
Add cleanly to [`.gitignore`](file:///C:/dev/my-health-by-finlay/.gitignore) **before** creating any preservation snapshot commit:
```gitignore
# Multi-portal Next.js local distDirs
apps/web/.next-patient/
apps/web/.next-clinician/
apps/web/.next-pharmacy/
apps/web/.next-mobility/
apps/web/.next-owner/

# Local SQLite/SQL databases, keys, service accounts & private uploads
*.db
*.sqlite
*.sqlite3
*.pem
*serviceAccount*.json
uploads/
private-uploads/
```
- **Verified Pattern Impact:** Read-only regex dry-run across all tracked files (`git ls-files`) and non-`.next-*` untracked files returned **`MATCH_COUNT=0` (zero false positives)** and excludes strictly the 5 generated Next.js portal cache folders (`apps/web/.next-patient/`, `.next-clinician/`, `.next-pharmacy/`, `.next-mobility/`, `.next-owner/`).

---

## 3. Exact Proposed Git Preservation Snapshot List (Step 0)

- **Active Branch:** `main`
- **Original HEAD Commit Hash:** `5c7f87da999cec32ea78deeb37f3ad0f5fb215fd` (`2026-12-02 14:38:02 +0400`, *"feat(api,mobile): add auth, records, appointments, family APIs and wire mobile screens"*)
- **Strict Rules:** Never execute `git add -A`, `git add .`, `git reset`, `git clean`, or force checkouts. Create preservation branch `chore/phase-1-baseline-snapshot` and stage **explicitly by verified file paths** below, recording the resulting snapshot commit hash alongside `5c7f87da999cec32ea78deeb37f3ad0f5fb215fd`.

### A. INCLUDE — 46 Modified Tracked Files
- **Root (`3`):** `.gitignore` *(with Step 0 exclusions)*, `package.json`, `package-lock.json`
- **Design Tokens (`1`):** `packages/design-tokens/src/index.ts`
- **Backend API (`3`):** `apps/api/prisma/schema.prisma`, `apps/api/src/rbac/roles.ts`, `apps/api/test/rbac-and-schemes.test.mjs`
- **Mobile (`22`):** `apps/mobile/.env.example`, `apps/mobile/app.json`, `apps/mobile/package.json`, `apps/mobile/app/_layout.tsx`, `apps/mobile/app/index.tsx`, `apps/mobile/app/(tabs)/home.tsx`, `insights.tsx`, `more.tsx`, `apps/mobile/app/services/appointments.tsx`, `family-doctor.tsx`, `family.tsx`, `mobility.tsx`, `pharmacy.tsx`, `records.tsx`, `schemes.tsx`, `apps/mobile/assets/adaptive-icon.png`, `icon.png`, `splash-icon.png`, `apps/mobile/src/components/BrandLogo.tsx`, `apps/mobile/src/context/CareStateContext.tsx`, `apps/mobile/src/data/servicesCatalog.ts`, `apps/mobile/src/i18n/translations.ts`
- **Web (`17`):** `apps/web/next-env.d.ts`, `apps/web/next.config.ts`, `apps/web/package.json`, `apps/web/tailwind.config.ts`, `apps/web/tsconfig.json`, `apps/web/src/app/globals.css`, `layout.tsx`, `page.tsx`, `admin/page.tsx`, `dashboard/page.tsx`, `health-tips/page.tsx`, `insights/page.tsx`, `more/page.tsx`, `partners/page.tsx`, `apps/web/src/components/layout/AppShell.tsx`, `apps/web/src/components/ui/Badge.tsx`, `BrandLogo.tsx`, `Button.tsx`

### B. INCLUDE — 163 Approved Untracked Files
- **Root Specs, Architecture & Brand Board (`5`):**
  - `AI_PROJECT_RULES.md`
  - `My Health by Finlay Brand Board.png`
  - `MY_HEALTH_PHASE_1_AUDIT_REPORT.md`
  - `MY_HEALTH_PHASE_2_ARCHITECTURE_PLAN.md`
  - `OWNER_DECISIONS_AND_STAGE_1_READINESS.md`
- **Documentation under `docs/` (`9`):**
  - `docs/Approved technology and development rules.docx`
  - `docs/SENIOR_ENGINEER_AGENT.md`
  - `docs/firebase-setup.md`
  - `docs/brand/My Health by Finlay Logo Design Concept.docx`
  - `docs/brand/Mockup 1.png` through `docs/brand/Mockup 5.png`
- **Firebase Config & Portal Runner (`4`):**
  - `firebase.json`, `firestore.indexes.json`, `firestore.rules`, `scripts/start-portals.mjs`
- **Mobile New Source, Tests & Assets (`49`):**
  - `apps/mobile/app/roles/`: `caregiver.tsx`, `clinician.tsx`, `mobility.tsx`, `pharmacy.tsx`, `wellness.tsx`
  - `apps/mobile/app/services/`: `body-check.tsx`, `daily-checkin.tsx`
  - `apps/mobile/src/components/`: `ErrorGuidanceModal.tsx`, `MobileBodyStage.tsx`, `MobileGuidedInterview.tsx`, `MobileScreenGuide.tsx`, `StepGuideBanner.tsx`
  - `apps/mobile/src/data/mobileScreenGuides.ts`, `apps/mobile/src/lib/guided-body.ts`
  - `apps/mobile/src/services/`: `biometricAuth.ts`, `firebaseClient.ts`, `firestoreMobileService.ts`, `socialAuth.ts`
  - `apps/mobile/tests/`: `firebase-mobile.test.mjs`, `mobile-roles.test.mjs`
  - `apps/mobile/assets/my-health-logo.jpg` + `apps/mobile/assets/anatomy/*` (`28` image files)
- **Web New Source, Tests, Templates & Assets (`96`):**
  - `apps/web/.env.local.example` *(placeholder template only)*
  - `apps/web/src/app/`: `api/local-care-sync/route.ts`, `caregiver/page.tsx`, `daily-care/page.tsx`, `error.tsx`, `global-error.tsx`, `login/page.tsx`, `owner-console/login/page.tsx`, `partner/clinician/login/page.tsx`, `partner/clinician/page.tsx`, `partner/mobility/login/page.tsx`, `partner/mobility/page.tsx`, `partner/pharmacy/login/page.tsx`, `partner/pharmacy/page.tsx`, `partner/wellness/page.tsx`, `records/page.tsx`
  - `apps/web/src/components/care/*` (`13` files), `apps/web/src/components/dashboard/DashboardTilesGrid.tsx`, `apps/web/src/components/ui/*` (`5` files)
  - `apps/web/src/features/auth/*` (`7` files)
  - `apps/web/src/lib/*` (`16` files across `lib/` and `lib/firebase/`)
  - `apps/web/tests/*` (`7` `.test.mjs` suites)
  - `apps/web/public/brand/*` (`3` files) + `apps/web/public/anatomy/*` (`30` files)

### C. EXCLUDE — Strictly Never Committed
- All generated Next.js caches (`apps/web/.next-patient/`, `.next-clinician/`, `.next-pharmacy/`, `.next-mobility/`, `.next-owner/`)
- `.gitkeep` (redundant root placeholder)
- Any `.env`, `.env.local`, `.local-care-sync.json`, private keys/certs, local databases/dumps, private uploads, or personal information.

---

## 4. Secure Local PostgreSQL Setup (Separate Dev & Test Databases)

### Verified Local Environment
- Windows service `postgresql-x64-17`: **Running**
- Verified binaries: `C:\Program Files\PostgreSQL\17\bin\psql.exe` and `C:\Program Files\PostgreSQL\17\bin\pg_dump.exe` exist.

### Proposed Placeholder Update for `apps/api/.env.example` (Executed in Stage 1)
Contains placeholders ONLY — zero real passwords, secrets, or production hosts:
```env
NODE_ENV=development
API_PORT=4000
CORS_ORIGIN=http://localhost:3100,http://localhost:3101,http://localhost:3102,http://localhost:3103,http://localhost:3104

# Dedicated LOCAL PostgreSQL databases ONLY (never point dev/test to production)
# Runtime application user (restricted: INSERT/SELECT only on audit_records)
DATABASE_URL=postgresql://finlay_app:REPLACE_WITH_LOCAL_APP_PASSWORD@localhost:5432/my_health_finlay_dev?schema=public

# Privileged schema/migration user (used only during local prisma migrate deploy/dev)
MIGRATION_DATABASE_URL=postgresql://finlay_migrator:REPLACE_WITH_LOCAL_MIGRATOR_PASSWORD@localhost:5432/my_health_finlay_dev?schema=public

# Dedicated ephemeral/local test database (strictly separate from dev)
TEST_DATABASE_URL=postgresql://finlay_migrator:REPLACE_WITH_LOCAL_MIGRATOR_PASSWORD@localhost:5432/my_health_finlay_test?schema=public
```

### Secure Local Owner Setup Instructions (Run Privately on Your Machine)
**Security Rule:** Never paste real PostgreSQL passwords into ChatGPT, prompts, commit messages, or logs.

1. Open a private local PowerShell window on your machine and connect as `postgres` superuser:
   `& "C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres -h localhost`
2. Create dedicated local roles (`finlay_migrator` for schema migrations and `finlay_app` for runtime queries) and two separate databases:
   - `CREATE ROLE finlay_migrator WITH LOGIN PASSWORD '<choose-strong-local-password>';`
   - `CREATE ROLE finlay_app WITH LOGIN PASSWORD '<choose-different-local-password>';`
   - `CREATE DATABASE my_health_finlay_dev OWNER finlay_migrator;`
   - `CREATE DATABASE my_health_finlay_test OWNER finlay_migrator;`
   - Grant runtime schema access (`USAGE` + DML, then Stage 1 migration locks `audit_records` to `INSERT, SELECT` only for `finlay_app`).
3. Create `apps/api/.env` locally by copying `apps/api/.env.example`, paste your private local passwords strictly into `apps/api/.env`, and verify Git ignores it:
   `git check-ignore -v apps/api/.env` -> confirms `.gitignore:16:.env`.

---

## 5. Migration Backup, Failure Recovery & Database Restoration Runbook

**Explicit Engineering Rule:** **Prisma migrations are forward-only SQL scripts and are NOT automatically reversible.** Rolling back a schema change never happens via an automatic Prisma "undo" command.

1. **Mandatory Pre-Migration Logical Backup:**
   Before applying any migration to dev (or staging/prod later), create a timestamped custom-format dump stored outside the Git working tree (e.g., `C:\backups\my-health-by-finlay\`):
   `& "C:\Program Files\PostgreSQL\17\bin\pg_dump.exe" -h localhost -U finlay_migrator -Fc -f "C:\backups\my-health-by-finlay\pre_mig_<timestamp>.dump" my_health_finlay_dev`
2. **Testing Before Dev/Staging:**
   Test every new migration and seed script against `my_health_finlay_test` (using `TEST_DATABASE_URL`) first, plus test an explicit compensating SQL rollback script separately on `my_health_finlay_test`.
3. **Failed Migration Mid-Apply Recovery:**
   - Stop deployment/application immediately; inspect `_prisma_migrations` (`started_at`, `finished_at`, `logs`) via `psql`.
   - Never run `prisma migrate reset` on a shared or staging database.
   - Restore the clean pre-migration backup (or apply verified compensating SQL), run `prisma migrate resolve --rolled-back "<migration_name>"` only after verifying database state matches prior snapshot, fix the migration SQL, and test again on `my_health_finlay_test`.
4. **Corrective Forward Migrations (For Committed Migrations):**
   - Never edit an already-applied migration SQL file. Author a new **corrective forward migration** (`expand -> backfill -> contract`) accompanied by pre-migration backup.
5. **Full Database Restoration Procedure:**
   - Terminate active connections to target DB -> run `& "C:\Program Files\PostgreSQL\17\bin\pg_restore.exe" -h localhost -U finlay_migrator --clean --if-exists -d my_health_finlay_dev "C:\backups\my-health-by-finlay\pre_mig_<timestamp>.dump"` -> verify `prisma migrate status`.

---

## 6. Verified Stage 1 Package Compatibility Findings

### Verified Existing `apps/api` Runtime & Test Stack
- **Node.js:** `v26.13.1` (native `node --test` runner already used cleanly by `apps/api/test/rbac-and-schemes.test.mjs`)
- **NestJS Core & Platform:** `@nestjs/core 10.4.22`, `@nestjs/platform-express 10.4.22`, `express 4.22.1`
- **Express Type Definitions:** `@types/express 5.0.6` (`apps/api/tsconfig.json` has `module: "commonjs"`, `target: "ES2022"`, `skipLibCheck: true`)
- **Testing Package Check:** `@nestjs/testing` is **NOT installed** (not required).

### Compatibility Verdict for Stage 1 Proposed Additions (`supertest` + `@types/supertest` ONLY)
- **Compatible:** Adding **`supertest` (`^7.x`)** and **`@types/supertest` (`^6.x`)** strictly inside `apps/api` `devDependencies` works seamlessly with Express `4.22.1`, NestJS `10.4.22`, and the built-in `node --test` runner by instantiating `const app = await NestFactory.create(AppModule, { logger: false }); await app.init();` and calling `request(app.getHttpServer())`.
- **TypeScript Note:** Because `apps/api` currently uses `@types/express 5.0.6` over runtime `express 4.22.1` with `skipLibCheck: true`, Stage 1 will immediately run `npm.cmd run typecheck` and `npm.cmd run build --workspace=apps/api` right after installing `supertest` + `@types/supertest` to confirm zero type conflict.
- **Strict Boundary:** Zero Jest, Vitest, `@nestjs/testing`, or Stage 2+ packages (`firebase-admin`, `@nestjs/throttler`, `@simplewebauthn/server`, AWS/GCS SDKs, Playwright, RNTL) will be installed in Stage 1. Nothing has been installed yet.

---

## 7. Remaining Blockers Before Step 0 or Stage 1 Can Start

1. **Private Local PostgreSQL Provisioning (Owner Local Terminal Action):**
   - Local PostgreSQL service `postgresql-x64-17` is running, `psql.exe` / `pg_dump.exe` are present, **but `finlay_migrator` / `finlay_app` roles, `my_health_finlay_dev` / `my_health_finlay_test` databases, and gitignored `apps/api/.env` do not exist yet.**
   - *Action:* Confirm once you have created the local databases & private `apps/api/.env` (or prefer running the local setup script yourself privately without sharing passwords in chat).
2. **Explicit Owner Approval to Execute Step 0 & Stage 1:**
   - Confirm explicit go-ahead to:
     1. Apply the verified `.gitignore` additions (`.next-*/`, `*.db`, `*.sqlite*`, `*.pem`, `*serviceAccount*.json`, `uploads/`) and commit the selective Step 0 preservation snapshot on `chore/phase-1-baseline-snapshot` (explicitly excluding `.next-*` caches, `.gitkeep`, and any `.env`/secrets).
     2. Install **ONLY `supertest` and `@types/supertest`** in `apps/api` `devDependencies` (zero other installs or framework upgrades).
     3. Execute Stage 1 (`apps/api/.env.example` placeholder update, 18-role & complete clinical Prisma schema + initial SQL migration + `AuditRecord` SQL protection + `seed.demo.ts`, `packages/shared-domain`, and `packages/design-tokens` `#073B8C/#00B8E6/#39D353/#FFB800` alignment).

---

**Paused & Compliant:** Waiting for your explicit approval before modifying `.gitignore` or executing Step 0 / Stage 1.
