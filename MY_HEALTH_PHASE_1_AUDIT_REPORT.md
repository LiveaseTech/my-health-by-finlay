# MY HEALTH BY FINLAY — PHASE 1 COMPLETE EXISTING PROJECT AUDIT REPORT

**Date:** 2026-12-16  
**Project Location:** `C:\dev\my-health-by-finlay`  
**Workspaces Audited:** `apps/mobile`, `apps/web`, `apps/api`, `packages/design-tokens`, plus root Firebase/launch configs  
**Scope:** Independent, read-only technical, functional, architectural, database, security, UI/brand, and verification audit. No existing source files, configurations, databases, or Git state were modified during this audit.

---

### A. Executive Summary

**Overall Condition:** **UI-rich, multi-portal functional prototype with strong UX/guidance foundations and passing static build/type checks, but NOT yet backed by production persistence, end-to-end API authentication, or authoritative database synchronization.**

The project has invested heavily in end-user interactive experiences (especially 3D body-area symptom interviews, daily routine check-ins, allergy tracking, 7-language RTL localization, guided help modals, multi-portal routing, and native iOS/Android biometrics/Apple Sign-In primitives). However, auditing below the surface reveals critical architectural splits that prevent treating the system as end-to-end functional right now:

1. **Three-Way Database Split-Brain:** `apps/api` defines a PostgreSQL Prisma schema (`16` models, `0` migrations) whose controllers store data in **volatile in-memory JavaScript arrays**; `firestore.rules` + `firestore-repositories.ts` define a separate Cloud Firestore schema (used live on web only by `admin/page.tsx`'s Government Schemes tab, and read-only on mobile by `schemes.tsx`); and all clinical, caregiver, pharmacy, mobility, and wellness workflows actually read/write only `window.localStorage` and `.local-care-sync.json` via `/api/local-care-sync`.
2. **Broken/Absent Auth Enforcement in Key Layers:** `apps/api` has zero authentication middleware populating `request.user` (leaving `/records`, `/appointments`, `/family`, and `/care-network` completely unauthenticated, while guarded endpoints fail closed), `AuthGuard.tsx` allows a client-side `Open Local Preview Console` bypass whenever Firebase keys are unconfigured (not gated by `NODE_ENV`), mobile Google/Facebook/OTP sign-ins are local UI transitions rather than live backend/Firebase Auth, and `firestore.rules` over-grants clinical data access to Platform Admins, Assistants, and Workspace Members.
3. **Zero Real End-to-End Integration Testing:** Reported `61/61` tests are real and pass (`959.6 ms`), but consist exclusively of pure TypeScript unit tests, static source-file regex checks, and in-memory NestJS controller tests — zero live PostgreSQL tests, zero Firebase Emulator rule tests, zero mobile UI tests, and zero automated browser E2E scripts exist.

---

### B. Repository Assessment

#### 1. Git & Working-Tree State
- **Current Branch:** `main`
- **Latest Commit:** `5c7f87d` (`feat(api,mobile): add auth, records, appointments, family APIs and wire mobile screens`)
- **Working-Tree Status:** Dirty across **46 modified tracked files** plus extensive **untracked files and directories**, including uncommitted Phase 2–4 work (`apps/web/src/components/care/*`, `apps/web/src/app/partner/*`, `apps/web/src/app/caregiver/`, `apps/mobile/app/roles/*`, `firestore.rules`, `firestore.indexes.json`, `firebase.json`, `scripts/start-portals.mjs`) as well as untracked local Next.js build cache folders (`apps/web/.next-patient`, `.next-clinician`, `.next-pharmacy`, `.next-mobility`, `.next-owner`).
- **Environment Files Present:** Only template files exist (`.env.example`, `apps/api/.env.example`, `apps/mobile/.env.example`, `apps/web/.env.example`, `apps/web/.env.local.example`). Zero live `.env` / `.env.local` files exist; zero API keys or secrets are committed.

#### 2. Preserved Expo & EAS Configuration
- **`apps/mobile/app.json`**:
  - App identity: `"name": "My Health by Finlay"`, `"slug": "my-health-by-finlay"`, `"owner": "finlayhealths-team"`, `"scheme": "myhealthfinlay"`, `ios.bundleIdentifier` & `android.package`: `"com.finlay.myhealth"`, `extra.eas.projectId`: `"7cfa0ff2-1fd9-4271-a7f0-8faebfd0d2cd"`.
  - SDK/Runtime: `"expo": "~52.0.25"`, `"react": "18.3.1"`, `"react-native": "0.76.9"` (via root `overrides`).
  - Configured native permissions/plugins: `ios.usesAppleSignIn: true`, `ios.infoPlist.NSFaceIDUsageDescription`, `android.permissions: ["USE_BIOMETRIC", "USE_FINGERPRINT"]`, `expo-router`, `expo-font`, `expo-secure-store`, `expo-apple-authentication`, `expo-local-authentication`, `expo-build-properties`.
- **`apps/mobile/eas.json`**: CLI `>= 13.0.0`, profiles `development`, `preview` (`android.buildType: apk`, `ios.simulator: true`), `production` (`autoIncrement: true`).

#### 3. Actual Workspace Directory Map & Entry Points
- **`packages/design-tokens/src/index.ts`**: Shared brand color, typography, radii, shadow, and identity tokens (`@finlay/design-tokens`).
- **`apps/mobile`**:
  - Entry & Layout: `app/_layout.tsx` (`Montserrat` font loader, `CareStateProvider`, `MobileScreenGuide`, `BiometricResumeGate`), `app/index.tsx` (Onboarding, Country Verification Preview, Role Picker, Fast 1-Tap Sign-In).
  - Tabs: `app/(tabs)/_layout.tsx` routing `home.tsx`, `insights.tsx`, `health-tips.tsx`, `more.tsx`.
  - Service Screens (`12`): `appointments.tsx`, `body-check.tsx`, `daily-checkin.tsx`, `family-doctor.tsx`, `family.tsx`, `find-care.tsx`, `mobility.tsx`, `pharmacy.tsx`, `records.tsx`, `reminders.tsx`, `schemes.tsx`, `wellness.tsx`.
  - Non-Patient Role Screens (`5`): `app/roles/caregiver.tsx`, `clinician.tsx`, `pharmacy.tsx`, `mobility.tsx`, `wellness.tsx`.
- **`apps/web`**:
  - Entry & Portals (`scripts/start-portals.mjs`): Launches 5 Next.js dev servers simultaneously on configurable `PORTAL_BASE_PORT` (`3000` default / `3100` tested): Patient (`+0 /login`), Clinician (`+1 /partner/clinician/login`), Pharmacy (`+2 /partner/pharmacy/login`), Mobility (`+3 /partner/mobility/login`), Owner (`+4 /owner-console/login`).
  - Routes (`22` compiled): `/`, `/login`, `/dashboard`, `/daily-care`, `/records`, `/caregiver`, `/insights`, `/health-tips`, `/more`, `/partners`, `/partner/clinician`, `/partner/clinician/login`, `/partner/pharmacy`, `/partner/pharmacy/login`, `/partner/mobility`, `/partner/mobility/login`, `/partner/wellness`, `/owner-console/login`, `/admin`, `/api/local-care-sync`.
- **`apps/api`**:
  - Entry: `src/main.ts` (`api/v1` global prefix, `ValidationPipe` with `whitelist: true` & `forbidNonWhitelisted: true`, CORS defaulting to `http://localhost:3000`, default port `4000`).
  - Modules (`11`): `PrismaModule`, `AuditModule`, `AuthModule`, `IdentityModule`, `BillingModule`, `GovernanceModule`, `SchemesModule`, `CareNetworkModule`, `RecordsModule`, `AppointmentsModule`, `FamilyModule` + `HealthController`.

#### 4. Unused, Duplicated, Incomplete, or Disconnected Implementations
1. **Unused API Clients:**
   - `apps/mobile/src/services/apiClient.ts` (`apiGet`, `apiPost`) has **zero callers** across `apps/mobile`.
   - `apps/web/src/lib/api-client.ts` (`fetchApiJson`) has **zero callers** across `apps/web`.
2. **Mobile OAuth URL Scheme Mismatch:** `apps/mobile/src/services/socialAuth.ts` line 40 sets `AuthSession.makeRedirectUri({ scheme: 'finlayhealth' })`, which does **not** match `apps/mobile/app.json` line 12 (`"scheme": "myhealthfinlay"`).
3. **Orphaned Firestore Repository Functions:** `apps/web/src/lib/firebase/firestore-repositories.ts` exports `fetchWorkspaceRequestsPage`, `updateWorkspaceRequestStatus`, `fetchAuditLogsPage`, and `updatePartnerWorkspaceAssignment`, none of which currently have active callers (`apps/web/src/app/admin/page.tsx` calls only the `governmentSchemes` helpers; `/partners` was refactored into a router).
4. **Heavy Duplication Across Web and Mobile:** Body-zone taxonomy & interviews (`apps/web/src/lib/guided-assessment.ts` vs `apps/mobile/src/lib/guided-body.ts`), country verification catalogs (`global-config.ts` vs `globalConfig.ts`), 7-language translation dictionaries (`i18n.tsx` vs `translations.ts`), prescription allergy conflict rules, and workflow state transitions are duplicated instead of shared via packages.

---

### C. Mobile Application Assessment (`apps/mobile`)

The mobile app is built genuinely for touch usage (`SafeAreaView`, `ScrollView`, large tactile chips/buttons, native icons, `Montserrat` typography, camera/document pickers, `AppState` resume gate, haptic/visual guidance). However, **no mobile screen completes a real authenticated backend persistence round trip.**

#### Screen-by-Screen Classification

| Category | Screens / Files | Honest Verification Notes |
|---|---|---|
| **A. Fully Functional (End-to-End Backend/DB Persisted)** | **None (0 screens)** | Zero mobile screens currently send authenticated mutations to `apps/api` (`apiClient.ts` has 0 callers) or write user records to Cloud Firestore. |
| **B. Partially Functional (Real Native Device APIs or Read-Only Cloud Sync)** | `app/index.tsx` | Real native Face ID / Fingerprint (`expo-local-authentication`) and Apple Sign-In (`expo-apple-authentication`) + `SecureStore` session/role metadata persistence. **Gap:** Google, Facebook, Phone OTP, and Email Link flows only save local label strings (`saveMobileSessionMeta`) and navigate locally without real Firebase Auth or backend tokens. |
| **B. Partially Functional** | `app/_layout.tsx` | Real `AppState` transition listener triggering `BiometricResumeGate` via `promptBiometricUnlock`. **Gap:** Local UI lock only; does not validate or refresh server/Firebase tokens. |
| **B. Partially Functional** | `app/services/schemes.tsx` | Real read-only Firestore query (`fetchVerifiedMobileSchemes` with `where('countryCode', ...)`, `where('reviewStatus', '==', 'VERIFIED_OFFICIAL')`, `limit(20)`, `https://` check) with built-in offline catalog fallback + real `Linking.openURL` + `expo-notifications` permission prompt. |
| **B. Partially Functional** | `app/services/records.tsx` | Real device Camera (`expo-image-picker`) & Document Picker (`expo-document-picker`) + `ErrorGuidanceModal`. **Gap:** Captured files stay strictly in volatile `CareStateContext.stagedUploads` React state — never uploaded to encrypted storage or persisted. |
| **B. Partially Functional** | `app/services/daily-checkin.tsx` | Real native biometric prompt (`promptBiometricUnlock`) for Caregiver Fingerprint/Face ID confirmation + rich 3D touch/draw body stage + guided interview. **Gap:** Logged entries, foods, and allergies live only in local React component `useState` (lost on close). |
| **B. Partially Functional** | `app/(tabs)/more.tsx` | Real 7-language UI switch, country selector, `expo-notifications` permission check, `SecureStore` biometric toggle, Firestore config readiness readout, and role switcher. **Gap:** Profile settings do not sync to cloud user profile. |
| **C. UI-Only / Interactive In-Memory Prototypes** | `app/(tabs)/home.tsx`, `insights.tsx`, `health-tips.tsx` | Interactive cards and navigation driven by static catalogs or in-memory `CareStateContext` (unlike web `insights/page.tsx`, mobile `insights.tsx` is decoupled from durable check-in history). |
| **C. UI-Only / Interactive In-Memory Prototypes** | `app/services/body-check.tsx`, `appointments.tsx`, `family-doctor.tsx`, `family.tsx`, `pharmacy.tsx`, `mobility.tsx`, `find-care.tsx`, `reminders.tsx`, `wellness.tsx` | Clean touch UIs with guided steps, local preview alerts/states (`confirmed`, `refillApproved`), and static partner lists; zero API/Firestore writes (`appointments.tsx` shows a confirmation preview only). |
| **C. UI-Only / Interactive In-Memory Prototypes** | `app/roles/caregiver.tsx`, `clinician.tsx`, `pharmacy.tsx`, `mobility.tsx`, `wellness.tsx` | Dedicated mobile partner/caregiver UIs wired into volatile `CareStateContext` arrays (`mobilePrescriptions`, `mobileMobilityJobs`, `mobileWellnessReferrals`) and hardcoded demo patients (`Sabarish Nair`, `Lakshmi Nair`). `caregiver.tsx` calls real `promptBiometricUnlock`, but without backend audit or consent verification. |
| **D. Not Implemented on Mobile** | Auth Sync, Encrypted Uploads, Push Delivery, Offline Queue | Live Google/Facebook/SMS OTP Firebase sign-in on React Native; pre-signed encrypted file uploads to S3/GCS; push token registration with backend triggers; offline SQLite/AsyncStorage sync queue across mobile <-> web. |

---

### D. Web Application Assessment (`apps/web`)

- **Architecture & Routing:** Next.js 15 App Router, React 18.3.1, Tailwind CSS + TypeScript (`22` compiled routes). Isolated 5-portal launcher (`scripts/start-portals.mjs`) works cleanly locally on ports `3100`–`3104` (`Patient`, `Clinician`, `Pharmacy`, `Mobility`, `Owner`).
- **Authentication:** `apps/web/src/features/auth/AuthContext.tsx` & `client.ts` implement genuine Firebase Auth flows (Google, Apple, Facebook, Microsoft OAuth popups, `sendSignInLinkToEmail` / `signInWithEmailLink`, `RecaptchaVerifier` + `signInWithPhoneNumber`, `onIdTokenChanged`, Firestore `users/{uid}` lookup/creation) plus browser WebAuthn platform passkey creation (`passkey-biometric.ts`). However:
  - No `.env.local` exists locally, so Firebase Auth stays unconfigured (`firebaseConfigured = false`).
  - `AuthGuard.tsx` provides an unguarded `Open Local Preview Console (Firebase Pending)` toggle without checking `process.env.NODE_ENV !== 'production'`.
  - `passkey-biometric.ts` generates random challenges client-side with zero server-side WebAuthn verification or token issuance.
- **Database Integration Reality:**
  - `apps/web/src/app/admin/page.tsx` (`Gov Schemes Queue` tab) is the **only** web screen wired to Cloud Firestore (`firestore-repositories.ts`: `fetchGovernmentSchemesPage`, `submitGovernmentSchemeCandidate`, `reviewGovernmentScheme`).
  - Every other operational workspace (`/daily-care`, `/dashboard`, `/records`, `/insights`, `/caregiver`, `/partner/clinician`, `/partner/pharmacy`, `/partner/mobility`, `/partner/wellness`, and `/admin`'s Partners/SOS/Audit tabs) persists solely in `window.localStorage` + localhost JSON file `apps/web/.local-care-sync.json` via `GET/POST /api/local-care-sync`.
  - `apps/web/src/lib/api-client.ts` (`NestJS` REST client) is completely unused.
- **Shared vs. Web-Specific Recommendation (Architectural Note Only):**
  - **Keep Web-Specific:** 5-portal enterprise partner/admin consoles (`/partner/clinician`, `/partner/pharmacy`, `/partner/mobility`, `/partner/wellness`, `/admin`), printable summary layouts, desktop multi-column tables.
  - **Share Between Web & Mobile:** Clinical domain types, body-zone guided interviews, allergy conflict screening, 7-day lock calculation, workflow state machines, 7-language i18n dictionaries, and API/Firestore validation schemas.

---

### E. Backend Assessment (`apps/api`)

- **Structure & Validation:** Clean NestJS modular layout (`11` feature/core modules under `src/app.module.ts`), strict `ValidationPipe` (`whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`) with `class-validator` DTOs, global prefix `/api/v1`, `/health` controller, and `BillingController` reporting free-launch status (`PAYMENTS_ENABLED=false`).
- **Critical Deficiencies:**
  1. **No Authentication Strategy / Middleware:** `AuthController.getSession()` (`src/auth/auth.controller.ts`) and `RolesGuard` (`src/rbac/roles.ts`) read `request.user`, **but zero JWT verification, Firebase ID token verification, OIDC Passport strategy, or session middleware exists in `apps/api`** to populate `request.user`. Real HTTP calls to guarded endpoints (`/api/v1/audit/logs`, `/api/v1/schemes/*`) always return `403 Forbidden`, whereas **all clinical/patient endpoints are completely unguarded** (`RecordsController`, `AppointmentsController`, `FamilyController`, `CareNetworkController` have zero `@UseGuards` decorators).
  2. **Volatile In-Memory Stores:**
     - `RecordsController` (`recordsStore = []`)
     - `AppointmentsController` (`appointmentsStore = []`)
     - `FamilyController` (`membersStore = []`)
     - `CareNetworkService` (`refillEvents = []`, `mobilityRequests = []`)
     None of these read from or write to PostgreSQL or Firestore; all state vanishes on server restart.
  3. **Missing API Surface for Core Workflows:** `apps/api` exposes zero controllers or endpoints for `DailyCheckIn`, `CareAssessmentCase`, `PrescriptionOrder`, `EmergencyBroadcast`, `AllergyRecord`, `WellnessReferral`, or partner onboarding.
  4. **CORS Mismatch:** `apps/api/src/main.ts` line 10 allows only `process.env.CORS_ORIGIN ?? 'http://localhost:3000'`, blocking cross-origin requests from portals on ports `3100`–`3104` unless overridden.
  5. **File Storage & Notifications:** `RecordsController.createEncryptedUploadIntent` generates placeholder strings (`vault/encrypted/...enc`); there is no S3/GCS pre-signed URL generator or KMS client. No email/SMS/FCM/APNs backend notification service exists.

---

### F. Database Assessment

#### 1. Multi-Database Architecture Audit (PostgreSQL vs. Cloud Firestore vs. Local File JSON)
- **Does the project use both PostgreSQL and Cloud Firestore?**
  - In code/config, **yes, both are defined**, alongside a third localhost JSON file:
    1. **PostgreSQL / Prisma (`apps/api/prisma/schema.prisma`)**: Defines `17` `PlatformRole` enum values and `16` models (`User`, `IdentityVerificationAttempt`, `FamilyMember`, `HealthRecordMetadata`, `Appointment`, `AuditLog`, `BillingAccount`, `FamilyDoctorAssignment`, `MedicationRefillCycle`, `MobilityDispatchRequest`, `GovernmentWelfareScheme`, `DailyCheckIn`, `CareAssessmentCase`, `PrescriptionOrder`, `EmergencyBroadcast`, `AllergyRecord`, `WellnessReferral`). **No Prisma migrations folder (`prisma/migrations`) exists.** Currently only `AuditService` (async fire-and-forget `auditLog.create`) and `SchemesService` (optional fallback) even reference `PrismaService`.
    2. **Cloud Firestore (`firestore.rules`, `firestore.indexes.json`, `apps/web/src/lib/firebase/firestore-repositories.ts`, `apps/mobile/src/services/firestoreMobileService.ts`)**: Defines client-directly-accessed collections `users`, `workspaces`, `healthRecords`, `appointments`, `refillRequests`, `mobilityRequests`, `governmentSchemes`, `auditLogs`, `dailyCheckIns`, `careCases`, `prescriptions`, `emergencyAlerts`, `allergyProfiles`, `wellnessReferrals`. Actively called only for `users` profile loading (web auth) and `governmentSchemes` (web admin + mobile schemes).
    3. **Localhost Bridge (`apps/web/.local-care-sync.json` + `localStorage`)**: Currently holds 100% of interactive patient, caregiver, doctor, assistant, pharmacy, mobility, wellness, and partner/audit preview state on web.
- **Which database is authoritative?** **Neither PostgreSQL nor Firestore is currently authoritative across workflows.**
- **Synchronisation & Consistency Problems:**
  - **Zero synchronization exists** between PostgreSQL (`apps/api`) and Cloud Firestore.
  - **Active Schema & Enum Drift Already Present:**
    - `cross-role-workflows.ts` uses prescription statuses `ALLERGY_VERIFIED | PACKING | OUT_FOR_DELIVERY | DELIVERED | COURSE_FOLLOWUP_DUE`, whereas `firestore.rules` line 396 enforces `SENT_TO_PHARMACY | PREPARING | READY_FOR_PICKUP | DISPENSED | COMPLETED | CANCELLED`.
    - `cross-role-workflows.ts` `MobilityDispatchStatus` uses `SOS_ALERT | EN_ROUTE | ARRIVED`, `api/prisma/schema.prisma` uses free string `"REQUESTED"`, and `firestore.rules` validates partner updates cleanly per collection without shared enums.
    - `cross-role-workflows.ts` allows `localStorage` fallback defaults (`DEFAULT_PRESCRIPTIONS`, `DEFAULT_MOBILITY`, etc.), masking empty database states.

---

### G. Healthcare Workflow Assessment (All 25 Workflows)

| # | Workflow | Frontend (Mobile / Web) | Backend (`apps/api`) | Database Persistence | Permission Enforcement | External Dependencies | Current Status & Testing Evidence |
|---|---|---|---|---|---|---|---|
| 1 | **Patient registration** | Web Firebase OAuth/OTP/Email (`AuthContext`); Mobile UI preview (`index.tsx`) + `PatientIdentitySafetyBar` local form | `GET /auth/providers` status only | `users/{uid}` in Firestore (Web if `.env` configured); Web local `finlay_registered_patients_v1` | Web Firestore rules enforce `role in ['PATIENT', 'FAMILY_CARER']` & `UNVERIFIED` on create; Mobile none | Live Firebase Auth project + OAuth apps | **Partial (Web Firebase ready, unconfigured locally; Mobile local UI only)** — tested statically & via error mapping unit tests |
| 2 | **Identity verification** | Country method list UI (`CountrySelector` web & mobile) | `GET /identity/countries` & `/methods` (catalog only) | Prisma `IdentityVerificationAttempt` unused; Firestore `verificationStatus` locked to admin update | `firestore.rules` blocks self-update of `verificationStatus` | National KYC/eID providers (NHS Login, UAE PASS, ABHA, Aadhaar, Singpass, etc.) | **UI Catalog Only (Blocked pending accredited KYC providers)** — country catalog tests only |
| 3 | **Patient profile management** | `PatientIdentitySafetyBar` switcher/registration on Web; hardcoded demo patients on Mobile | None | Web `localStorage` + `.local-care-sync.json`; Mobile memory | None across local sync | Live DB sync | **Local Sync Prototype (Web) / Mock (Mobile)** — `patient-safety.test.mjs` |
| 4 | **Emergency contact management** | Web add/remove editor (`PatientIdentitySafetyBar`); Mobile quick add (`daily-checkin.tsx`) | None | Web `localStorage` + `.local-care-sync.json`; Mobile local component state | Blocks removing last contact in client JS helper; no server rule | None for storage | **Local UI Prototype** — unit tested in `patient-safety.test.mjs` |
| 5 | **Caregiver authorisation** | Web OTP/Face/Finger buttons (`CaregiverHub`, `PatientIdentitySafetyBar`); Mobile `promptBiometricUnlock` in `caregiver.tsx` & `daily-checkin.tsx` | `POST /api/v1/family` (in-memory only, no auth guard) | `firestore.rules` checks `users/{patientUid}.authorizedCarerUids`, **but no UI/API writes it to Firestore**; OTP generated client-side | Client state only; zero server/SMS OTP verification | SMS gateway / Firebase phone/biometric attestation | **Partial / Prototype (Local OTP & device biometric only; no cloud grant/revoke UI)** — `firebase-mobile.test.mjs`, `rbac-and-schemes.test.mjs` |
| 6 | **Daily health check-ins** | Rich 4-window tap UI (`DailyCheckInHub.tsx`, `daily-checkin.tsx`) | None (`DailyCheckIn` Prisma model unused) | Web `localStorage` + `.local-care-sync.json`; Mobile ephemeral `useState` | `firestore.rules` defines 7-day immutability lock on `dailyCheckIns`, unused by frontend | Cloud DB + scheduled check-in push | **Local Prototype (Web) / Ephemeral UI (Mobile)** — unit tested in `daily-checkin.test.mjs` |
| 7 | **Symptom recording** | Tap-only categorized symptoms + self-resolved tracking (Web & Mobile) | None | Web `localStorage` + `.local-care-sync.json`; Mobile ephemeral `useState` | None in runtime; `firestore.rules` defined for `dailyCheckIns` | Cloud DB | **Local Prototype** — `daily-checkin.test.mjs` |
| 8 | **Symptom duration tracking** | `analyzeSymptomPersistence` + Duration & History tabs (Web & Mobile) | None | Computed client-side from local array | Client JS 7-day edit/delete lock (`canModifySymptomRecord`); Firestore rule unexercised | Cloud DB | **Local Logic + UI Prototype** — `daily-checkin.test.mjs`, `patient-safety.test.mjs` |
| 9 | **Body-area symptom reporting** | 3D multi-angle Male/Female body, 3x zoom, pin/draw strokes + zone interview (Web `BodyExplorer3D` + Mobile `MobileBodyStage`) | None (`CareAssessmentCase` Prisma model unused) | Web `localStorage` (`careCases`); Mobile ephemeral `useState` | `firestore.rules` `careCases` defined, unused | Cloud DB | **Rich Local UI Prototype** — unit tested in `daily-checkin.test.mjs` & `patient-safety.test.mjs` |
| 10 | **Medical document uploads** | Web file input metadata preview (`records/page.tsx`); Mobile camera/document picker (`records.tsx`) | `POST /records/upload-intent` (unguarded, in-memory placeholder key) | Volatile React state (`Mobile`), local state (`Web`) | Web API missing; API endpoint unauthenticated | S3/GCS + KMS pre-signed upload pipeline | **UI + Placeholder Backend Intent Only (Zero file persistence)** — `rbac-and-schemes.test.mjs` |
| 11 | **Doctor review** | Web `DoctorFollowUpPanel` (`/partner/clinician`); Mobile `app/roles/clinician.tsx` | None | Web `localStorage` + `.local-care-sync.json`; Mobile `CareStateContext` | Guarded on web by `AuthGuard` (bypassable locally); none on local sync API | Live Firestore/API | **Local Sync Prototype** — static assertions |
| 12 | **Consultation records** | Web Doctor per-line comments & `BookedAppointmentSlot`; Mobile `appointments.tsx` preview | `GET/POST /appointments` (in-memory, unguarded) | Web `localStorage`; Mobile local boolean state | `firestore.rules` `appointments` defined, unused by appointment UI | Live Firestore/API | **UI Prototype** — `rbac-and-schemes.test.mjs` |
| 13 | **Treatment plans** | Web Doctor per-line `solution` / `tests_needed` / `follow_up` + course days | None | Web `localStorage` (`careCases`) | Same as #11 | Live Firestore/API | **Local Sync Prototype** — static assertions |
| 14 | **E-prescriptions** | Web `createPrescriptionFromDoctor` in `DoctorFollowUpPanel`; Mobile `issueMobilePrescription` in `clinician.tsx` | None (`PrescriptionOrder` Prisma model unused) | Web `localStorage` (`finlay_rx_orders_v1`) + `.local-care-sync.json`; Mobile context | Enum mismatch vs `firestore.rules` line 396; `AuthGuard` only on Web | Pharmacy network + live DB | **Local Sync Prototype (Enum drift with Firestore rules)** — `cross-role-workflows.test.mjs` |
| 15 | **Pharmacy fulfilment** | Web `PharmacyFulfillmentConsole` (`/partner/pharmacy`); Mobile `app/roles/pharmacy.tsx` | `CareNetworkController` overview/catalog/refills (in-memory, unguarded) | Web `localStorage` + `.local-care-sync.json`; Mobile context | `firestore.rules` `prescriptions` & `refillRequests` unused | Live DB & pharmacy partners | **Local Sync Prototype** — `cross-role-workflows.test.mjs` |
| 16 | **Medication allergy warnings** | Web `checkPrescriptionAllergyConflicts` / `findMedicineAllergyConflicts` blocks Pharmacy dispatch & warns Doctor; Mobile hardcoded keyword array in `clinician.tsx` | None (`AllergyRecord` Prisma model unused) | Web `localStorage`; Mobile static demo note | `firestore.rules` `allergyProfiles` defined, unused | Standardized RxNorm/SNOMED terminology service (future hardening) | **Local Logic + UI Prototype** — `cross-role-workflows.test.mjs` |
| 17 | **Refill requests** | Web Caregiver/Patient refill approval; Mobile `services/pharmacy.tsx` & `roles/caregiver.tsx` | `POST /care-network/pharmacy/refills/approve` (in-memory, unguarded) | Web `localStorage`; Mobile boolean `refillApproved` | None in API; `firestore.rules` `refillRequests` unused | Live DB & push notifications | **Local Prototype** — `rbac-and-schemes.test.mjs` |
| 18 | **Treatment completion** | Web `AssistantFollowUpDesk` & `PatientCareLoop` (`RECOVERED` button); Mobile `body-check.tsx` & `clinician.tsx` buttons | None | Web `localStorage` (`careCases`); Mobile local `courseFeedback` | Same as #11 | Push reminders | **Local Prototype** — `patient-safety.test.mjs` |
| 19 | **Recovery tracking** | Web `DailyCheckIn` (`ongoing / improving / cured`) + `AssistantFollowUpDesk`; Mobile `clinician.tsx` reminder button (toast text only) | None | Web `localStorage`; Mobile local state | Same as #11 | Scheduled push/SMS reminders | **Local Prototype** — `daily-checkin.test.mjs` |
| 20 | **Recurring symptom identification** | `evaluateDailyPatterns` & `analyzeSymptomPersistence` flagging symptoms `>= 3 days` or repeated self-resolved events (Web + Mobile insights) | None | Pure client JS computation on local check-ins | Client-only | Historical DB persistence | **Working Local Pure Logic + UI / No DB History** — `daily-checkin.test.mjs` |
| 21 | **Doctor re-evaluation** | Web `FOLLOW_UP_NEEDED` feedback routes to `RE_PRESCRIBED` in `DoctorFollowUpPanel` | None | Web `localStorage` (`careCases` + `prescriptions`) | Same as #11 | Push notification to clinician | **Local Sync Prototype** — static assertions |
| 22 | **Wellness referrals** | Web `createWellnessReferral` -> `WellnessPartnerConsole` (`/partner/wellness`); Mobile `roles/wellness.tsx` | None (`WellnessReferral` Prisma model unused) | Web `localStorage` + `.local-care-sync.json`; Mobile context | `firestore.rules` `wellnessReferrals` unused | Live DB | **Local Sync Prototype** — `cross-role-workflows.test.mjs` |
| 23 | **Emergency SOS** | Web `PatientIdentitySafetyBar` / `CaregiverHub` -> `dispatchFromEmergencySos`; Mobile `roles/caregiver.tsx` -> `triggerMobileSosDispatch` | None (`EmergencyBroadcast` Prisma model unused) | Web `localStorage` + `.local-care-sync.json`; Mobile context | `firestore.rules` `emergencyAlerts` unused; no real SMS/push/GPS sent | SMS/Push gateway, location permissions, emergency API | **Local Sync Prototype (NO external SOS alert sent)** — `cross-role-workflows.test.mjs`, `patient-safety.test.mjs` |
| 24 | **Mobility coordination** | Web `MobilityDispatchConsole` (`/partner/mobility`); Mobile `services/mobility.tsx` & `roles/mobility.tsx` | `POST /care-network/mobility/requests` (in-memory, unguarded) | Web `localStorage` + `.local-care-sync.json`; Mobile context | `firestore.rules` `mobilityRequests` & `emergencyAlerts` unused | Live GPS, driver fleet dispatch, FCM | **Local Sync Prototype** — `cross-role-workflows.test.mjs`, `rbac-and-schemes.test.mjs` |
| 25 | **Administrative oversight** | Web 4-Tab `/admin` (`Partners & Roles`, `Gov Schemes Queue`, `SOS & Wellbeing SLA`, `Audit Logs`) | `GET/POST /schemes/*` & `GET /audit/logs` (guarded by `RolesGuard`, which fails closed due to missing auth middleware) | `Gov Schemes Queue` uses live Firestore (`firestore-repositories.ts`); Partners/SOS/Audit tabs use local `.local-care-sync.json` | Isolated to port `:3104`, **but** `AuthGuard` local preview toggle unlocks `/admin` when Firebase keys are missing | Live Firebase Auth + Cloud Functions / Admin SDK for custom claims & user role management | **Partial (Gov Schemes Firestore-wired; Partners/SOS/Audit local prototype)** — `firestore-repositories.test.mjs`, `cross-role-workflows.test.mjs` |

---

### H. Security & Permissions Audit

#### Mandatory 7 Scenario Analysis (Evidence-Based)

1. **Can one patient access another patient's records?**
   - **Firestore Rules (`firestore.rules`):** **Protected** (`resource.data.patientUid == request.auth.uid`, `isOwner(uid)`).
   - **NestJS Backend (`apps/api`):** **YES — VULNERABLE.** `RecordsController` (`src/records/records.module.ts`), `AppointmentsController`, `FamilyController`, and `CareNetworkController` have zero authentication guards and zero `userId` ownership filters, storing all entries in process-wide arrays shared across all callers.
   - **Web Local Sync (`apps/web/src/app/api/local-care-sync/route.ts`):** **YES — VULNERABLE in local/dev.** Any unauthenticated localhost request reads/overwrites `.local-care-sync.json`.

2. **Can a doctor access patients without appropriate authorisation?**
   - **Firestore Rules (`firestore.rules`):** `healthRecords` properly requires `request.auth.uid in resource.data.consentedDoctorUids`. **HOWEVER**, in the newer collections:
     - Lines 813, 852, 886 grant read access to **any active member of `resource.data.workspaceId`** on `dailyCheckIns`, `careCases`, and `prescriptions`, without verifying individual doctor-patient assignment or patient consent.
     - Line 895 allows **any user whose profile has `role == 'CLINICIAN'`** (or `HOSPITAL_ADMIN`) to create a prescription for **any arbitrary `patientUid`** without proving clinic assignment or patient consent.
   - **NestJS & Mobile/Web Local State:** No authorization check enforced.

3. **Can an assistant access information beyond delegated permissions?**
   - **Firestore Rules (`firestore.rules` lines 851 & 869–871):** **YES — VULNERABLE.** In `careCases`, `assistantUid` and any `isAssignedWorkspaceMember(resource.data, 'workspaceId')` have unrestricted `update` permission over the entire document — meaning a Clinical Assistant can overwrite `doctorNote`, `clinicalNotes`, `prescriptionLabel`, and `courseDays` rather than only follow-up status fields. No delegated scope restriction exists for `CLINICAL_ASSISTANT`.

4. **Can a caregiver access information after consent is revoked?**
   - **Firestore Rules (`firestore.rules` lines 107–113):** `isAuthorizedCarerFor(patientUid)` dynamically checks `request.auth.uid in get(/databases/$(database)/documents/users/$(patientUid)).data.authorizedCarerUids` on every request — so revocation is immediately enforced in Firestore **if** `authorizedCarerUids` is updated in Cloud Firestore.
   - **Application Reality:** **YES — GAP.** Neither the Web UI (`CaregiverHub.tsx`, `PatientIdentitySafetyBar.tsx`) nor the Mobile UI nor `apps/api` updates `authorizedCarerUids` in Firestore or checks revocation timestamps; current caregiver consent state lives purely in transient client memory.

5. **Can a pharmacy access unrelated clinical records?**
   - **Firestore Rules (`firestore.rules`):** Properly **blocked** from `healthRecords`, `dailyCheckIns`, `careCases`, and `wellnessReferrals`. **HOWEVER**, lines 1020–1034 allow consented `PHARMACY_VENDOR` workspace members to read the entire `allergyProfiles/{patientUid}` document (which exposes `foodAllergies`, `environmentalAllergies`, `bloodGroup`, and `emergencyNotes`, not just medication allergies).
   - **Web Local Sync (`route.ts`) & `apps/api`:** Port `:3102` receives the entire `/api/local-care-sync` payload (`cases`, `dailyCheckIns`, `foodAllergies`) if queried, violating data minimization.

6. **Can a mobility provider access medical information?**
   - **Firestore Rules (`firestore.rules`):** Properly **blocked** from `dailyCheckIns`, `careCases`, `prescriptions`, `healthRecords`, `allergyProfiles`.
   - **Web Local Sync (`apps/web/src/app/api/local-care-sync/route.ts`):** **YES — LEAKAGE.** `GET /api/local-care-sync` returns **all keys** (`cases`, `dailyCheckIns`, `foodAllergies`, `medicineAllergies`) to the client regardless of port `:3103` (`Mobility`) vs `:3100` (`Patient`), even though `MobilityDispatchConsole.tsx` only reads `mobilityDispatches`.

7. **Can organisation administrators access restricted clinical information?**
   - **Firestore Rules (`firestore.rules`):** **YES — CRITICAL PRIVACY OVER-EXPOSURE.**
     - `isPlatformAdmin()` (`SUPER_ADMIN`, `OPS_ADMIN`, `COMPLIANCE_ADMIN`) is granted full `read`, `update`, and `delete` access on `dailyCheckIns`, `careCases`, `prescriptions`, `allergyProfiles`, and `wellnessReferrals` (contradicting `apps/api/src/rbac/roles.ts`, which specifies zero unconsented medical payloads for Ops/Support/Compliance admins).
     - Line 895 grants `HOSPITAL_ADMIN` permission to **create `prescriptions`**, and line 1030 lets `HOSPITAL_ADMIN` read full `allergyProfiles`.

#### Additional Security & Compliance Findings
- **Critical Production Auth Bypass Risk (`apps/web/src/features/auth/AuthGuard.tsx` lines 41 & 111–120):** Whenever `!firebaseConfigured`, any user on `/admin`, `/partner/clinician`, `/partner/pharmacy`, or `/partner/mobility` can click **"Open Local Preview Console"** and enter the console. This bypass is **not** guarded by `process.env.NODE_ENV !== 'production'`.
- **Token Validation & Session Management:** Web uses Firebase Auth `onIdTokenChanged`; Mobile stores session labels in `SecureStore` without verifying JWT/Firebase tokens on screen access; `apps/api` has zero token validation guard.
- **Password Recovery:** Deliberately passwordless across Web and Mobile (zero `<input type="password">` or `secureTextEntry`), which eliminates password reuse/reset attack surface — **provided** live Firebase OAuth/Phone/Email-Link verification and server-side WebAuthn challenge verification are actually connected. Currently WebAuthn (`passkey-biometric.ts`) lacks server-side cryptographic assertion verification.
- **Environment Secrets & Encryption:** No secrets are leaked in git; `KMS / AES-256-GCM` file vault encryption referenced in `RecordsController` is **conceptual metadata only** (no actual file encryption or KMS key integration exists yet).
- **Audit Trails:** `apps/api` `AuditService` logs nicely to NestJS stdout and optionally Prisma when `DATABASE_URL` exists; Web `cross-role-workflows.ts` stores `auditEvents` in `localStorage`/JSON file instead of Firestore `auditLogs`; `firestore-repositories.ts` `fetchAuditLogsPage` is unused.
- **Regulatory Note:** No HIPAA, GDPR, NHS DTAC, DHA, or ISO 27001 compliance can be claimed at this stage.

---

### I. UX/UI & Brand Audit

**Approved Brand Target:** `MY HEALTH BY FINLAY` | `Your Health. Our Priority.` | `Montserrat` | Deep Blue `#073B8C`, Electric Cyan `#00B8E6`, Vibrant Green `#39D353`, Bright Amber `#FFB800`, White `#FFFFFF`, Light blue surfaces | Picture-first, minimal text (<10%), vibrant, accessible, large touch targets, smooth animations.

| Audit Dimension | Verified Findings |
|---|---|
| **Color Palette Drift (`packages/design-tokens/src/index.ts`)** | **Mismatch on all 4 core brand hex values:** `deepBlue` is `#0D47A1` (expected `#073B8C`), `electricCyan` is `#00A8E8` (expected `#00B8E6`), `vibrantGreen` is `#10B981` (expected `#39D353`), `brightAmber` is `#F59E0B` (expected `#FFB800`). |
| **Hardcoded Colors Bypassing Tokens** | Multiple screens hardcode `#061329`, `#6366F1`, `#F5654A`, `#0D47A1`, `#10B981`, `#38BDF8`, `#E6FAEE` directly instead of reading centralized theme tokens (e.g., `apps/mobile/app/(tabs)/home.tsx` inline styles lines 80–166, `DailyCheckInHub.tsx`, `AuthPanel.tsx`). `apps/mobile/app.json` also uses `#F2F8FF` instead of token `#F4F8FF`. |
| **Typography (`Montserrat`)** | Correctly wired on both Web (`apps/web/src/app/layout.tsx` `next/font/google` + `tailwind.config.ts`) and Mobile (`apps/mobile/app/_layout.tsx` `@expo-google-fonts/montserrat` + `theme.ts`). |
| **Brand-Compliant & Pictorial Screens** | `apps/mobile/app/(tabs)/home.tsx`, `apps/mobile/app/services/body-check.tsx`, `daily-checkin.tsx`, `apps/web/src/components/dashboard/DashboardTilesGrid.tsx`, `BodyExplorer3D.tsx`, and `DailyCheckInHub.tsx` deliver vibrant, low-text, large-touch-target, pictorial experiences with smooth animations and custom anatomical imagery. |
| **Excessive Text / Weak Visual Parity** | `/partner/clinician`, `/partner/pharmacy`, `/partner/mobility`, `/partner/wellness`, `/admin`, `AuthPanel.tsx`, and the 5 mobile `app/roles/*.tsx` screens still rely heavily on text badges/paragraphs, lack bespoke custom medical/pharmacy/ambulance illustrations, and do not uniformly match the pictorial style of the Patient Dashboard. |
| **Accessibility & Responsiveness** | Large touch targets (`min-h-[42px]` / `44px` buttons on web, padded `Pressable` cards on mobile), ARIA `role="alert"`, RTL `dir="rtl"` for Arabic. However, fixed bottom tab bar sizing and keyboard/screen-reader contrast on light cyan/amber badges have not been audited with assistive tooling or live devices. |

---

### J. Testing & Build Verification

#### Independently Executed Read-Only Checks During This Audit
1. **Unit & Static Test Run:**  
   - **Command:** `$tests = @(Get-ChildItem -Path 'apps\web\tests\*.test.mjs','apps\mobile\tests\*.test.mjs','apps\api\test\*.test.mjs' | ForEach-Object { $_.FullName }); node --test $tests`  
   - **Result:** **61 passed, 0 failed** (`duration_ms: 959.56`).
2. **Workspace ESLint & TypeScript Typecheck:**  
   - **Command:** `npm.cmd run lint; $lintExit = $LASTEXITCODE; npm.cmd run typecheck; $tcExit = $LASTEXITCODE`  
   - **Result:** **`LINT_EXIT=0`, `TYPECHECK_EXIT=0`** across `packages/design-tokens`, `apps/mobile`, `apps/api`, and `apps/web` (`next lint` warns only of its deprecation in upcoming Next.js 16).
3. **Prior Build/Export Claims & Running Local Portals:**  
   - Verified `apps/web/.next` (`22` routes manifest) and `apps/mobile/dist/` (`android` and `ios` JS bundles) exist from recent builds, and confirmed `task-3748` (`PORTAL_BASE_PORT=3100 node scripts/start-portals.mjs`) is running on ports `3100`–`3104`. Consistent with Section 2 preservation rules, destructive/overwriting rebuilds were not re-executed.

#### Honest Test Coverage Breakdown

| Verification Type | Present? | Exact Reality & Limitations |
|---|---|---|
| **Pure Logic Unit Tests** | **Yes (~36 tests)** | Test pure helpers (`auth-errors`, `query-guards`, `daily-checkin`, `patient-safety`, `cross-role-workflows` in memory). **Reliable for pure JS logic.** |
| **Static Source / Config Tests** | **Yes (~20 tests)** | Inspect `fs.readFileSync` patterns (`<StepGuide`, `usesAppleSignIn`, `apps/mobile/app/roles/*.tsx` presence, `limit(20)`). **Verify structure, NOT runtime UI behavior.** |
| **In-Memory API Unit Tests** | **Yes (5 tests)** | `apps/api/test/rbac-and-schemes.test.mjs` invokes NestJS controllers/services in memory (mocking `ExecutionContext` for `RolesGuard`). **Does NOT test HTTP routing, DTO pipes, Auth headers, or PostgreSQL.** |
| **Real Database / Rules Integration Tests** | **NO (0 tests)** | **0** PostgreSQL/Prisma DB integration tests; **0** Firebase Emulator `firestore.rules` runtime tests (Firebase CLI is not installed in environment). |
| **Mobile Component / Device UI Tests** | **NO (0 tests)** | Zero `@testing-library/react-native`, Detox, or Maestro tests; live iOS Simulator / Android Emulator execution has not been tested in repo automation. |
| **Automated Browser E2E Tests** | **NO (0 tests)** | Zero Playwright/Cypress suites committed; prior browser checks manually exercised local preview UI backed by `.local-care-sync.json`, which **does not** prove real database persistence or multi-user production sync. |

---

### K. Technical Risks (Prioritized)

- **CRITICAL:**
  1. **Database Split-Brain & In-Memory Loss:** Clinical APIs (`apps/api`) lose all data on restart, lack Prisma migrations, and contradict Firestore/local sync schemas (`PrescriptionStatus` mismatch).
  2. **Unauthenticated Backend Endpoints & Web Auth Bypass:** `apps/api` clinical endpoints lack any auth guard or tenant ownership filter; `apps/web` `AuthGuard` exposes `Open Local Preview Console` unconditionally when `!firebaseConfigured`.
  3. **Privacy Over-Exposure in `firestore.rules`:** `isPlatformAdmin()` has read/write across clinical check-ins, cases, prescriptions, allergies, and referrals; `workspaceId` & `assistantUid` grant overly broad clinical read/write access; `HOSPITAL_ADMIN` can write prescriptions.
  4. **Simulated Mobile Sign-In / OTP:** Mobile Google, Facebook, Phone OTP, and Email Magic Link transitions are local stubs without backend/Firebase tokens.
- **HIGH:**
  5. **Zero Persistent File Vault:** Document/photo uploads live only in client RAM (`stagedUploads`), with zero S3/GCS/KMS integration.
  6. **Disconnected Clients (`apiClient.ts` & `api-client.ts`):** Backend REST API is completely unwired from Web and Mobile UIs.
  7. **Mobile Deep-Link Scheme Mismatch:** `socialAuth.ts` (`finlayhealth`) disagrees with `app.json` (`myhealthfinlay`), breaking native OAuth redirects.
  8. **Cross-Portal Data Leakage via `/api/local-care-sync`:** Unauthenticated local endpoint returns full clinical payloads to Mobility/Pharmacy ports.
  9. **Code Duplication & Schema Drift:** Business rules duplicated between `apps/web` and `apps/mobile`.
- **MEDIUM:**
  10. **Brand Color Drift:** Core token hex values deviate from `#073B8C`, `#00B8E6`, `#39D353`, `#FFB800`, alongside inline hex overrides.
  11. **Partner/Admin Text Density:** Partner and Admin consoles are less pictorial and less localized than Patient dashboards.
  12. **Repository Hygiene:** 46 uncommitted files + 5 untracked `.next-*` build cache directories in working tree.
  13. **Zero Firebase Emulator / Real DB / Mobile E2E Tests.**
- **LOW:**
  14. `next lint` deprecation notice targeting Next.js 16 migration; `BillingController` unused `ServiceUnavailableException` import / minor stub warnings.

---

### L. Existing Work Worth Preserving (Do Not Rebuild)

1. **`packages/design-tokens` Architecture & `Montserrat` Setup** across Next.js CSS variables and Expo Google Fonts.
2. **Expo SDK 52 + EAS Project Config (`apps/mobile/app.json`, `eas.json`)** including `com.finlay.myhealth`, `7cfa0ff2-1fd9-4271-a7f0-8faebfd0d2cd`, Face ID, Apple Sign-In, and Android biometric permissions.
3. **Interactive 3D Anatomy Exploration & Pain Drawing** (`apps/web/src/components/care/BodyExplorer3D.tsx`, `apps/mobile/src/components/MobileBodyStage.tsx`, plus male/female multi-angle anatomy assets in `apps/web/public/anatomy` and `apps/mobile/assets/anatomy`).
4. **Guided Body-Zone Doctor Interview & Priority Separation Logic** (`guided-assessment.ts`, `guided-body.ts`, `daily-checkin.ts`, `patient-safety.ts` — including no-diagnosis guardrails, allergy conflict logic, and 7-day lock logic).
5. **7-Language RTL-Ready Dictionaries (`i18n.tsx`, `translations.ts`)**.
6. **Proactive Assistance UI (`StepGuide`, `StepGuideBanner`, `ErrorGuidanceModal`, `SmartScreenGuide`, `QueryStateBanner`)**.
7. **Firebase Multi-Provider Web Auth Context (`AuthContext.tsx`)** and **Country Verification Catalogs (`global-config.ts`, `globalConfig.ts`)**.
8. **NestJS `RolesGuard` & Accredited `.gov` HTTPS Domain Validator (`schemes.service.ts`)**.
9. **Dedicated 5-Portal Navigation Isolation (`portals.ts`, `AppShell.tsx`)** keeping Platform Owner isolated on `:3104`.

---

### M. Recommended Corrections (Priority Order)

1. **P0 — Choose One Authoritative Clinical Datastore & Align Schemas:** Decide cleanly whether **NestJS + PostgreSQL (Prisma)** OR **Cloud Firestore** is the authoritative backend for clinical/operational workflows (or define strict separation: e.g., Firebase Auth + Firestore/Cloud Storage OR Firebase Auth JWTs verified by NestJS + PostgreSQL/Prisma + S3/GCS), then unify all statuses (`PrescriptionStatus`, `CareCaseStatus`, `MobilityDispatchStatus`) in a single shared TypeScript package.
2. **P0 — Close Security & Privacy Holes Before Any Live Deployment:**
   - Implement real Firebase ID Token / OIDC JWT verification middleware in `apps/api` and add `@UseGuards` + strict ownership/consent/workspace checks on every endpoint.
   - Gate `AuthGuard.tsx`'s `Open Local Preview Console` strictly to non-production (`process.env.NODE_ENV === 'development'`).
   - Harden `firestore.rules` to remove unconsented `isPlatformAdmin()` clinical payload reads, scope `CLINICAL_ASSISTANT` updates to follow-up fields only, prevent `HOSPITAL_ADMIN` from prescribing, narrow Pharmacy allergy reads to medicine allergies only, and enforce doctor-patient consent.
3. **P1 — Wire Real Authentication Across Mobile & API:** Fix `socialAuth.ts` redirect scheme to `myhealthfinlay`, wire Firebase Auth / OAuth token exchange on mobile (`Google`, `Apple`, `Facebook`, `Phone OTP`, `Email Link`), implement server-side WebAuthn challenge verification for passkeys, and build real caregiver consent grant/revoke persistence (`authorizedCarerUids`).
4. **P1 — Replace In-Memory Stores & Local JSON Bridge with Real Persistence & Encrypted File Vault:** Generate and run Prisma PostgreSQL migrations (if PostgreSQL is authoritative) and/or connect repositories to live Cloud Firestore, remove `.local-care-sync.json` usage outside local preview, configure `CORS_ORIGIN` for all portal origins, and implement real S3/GCS pre-signed encrypted uploads (`KMS`) + FCM/APNs notification delivery.
5. **P2 — Extract Shared Packages & Align Brand Tokens:** Move shared clinical domain types, body-zone interview data, allergy matching, and 7-language i18n into `packages/shared-domain` (or similar shared workspace), update `packages/design-tokens` to exact approved `#073B8C`, `#00B8E6`, `#39D353`, `#FFB800` colors (removing hardcoded hex overrides), and convert text-heavy Partner/Admin screens to match the Patient pictorial standard.
6. **P3 — Add Real Verification Coverage & Repo Hygiene:** Commit clean baseline commits, gitignore `.next-*` portal folders cleanly, add Firebase Emulator security rule tests, PostgreSQL API integration tests, Playwright E2E portal tests, and real iOS Simulator / Android Emulator smoke runs.

---

### N. External Dependencies Still Required

1. **Firebase Project & Credentials:** Live `.env` / `.env.local` keys (`API_KEY`, `AUTH_DOMAIN`, `PROJECT_ID`, `STORAGE_BUCKET`, `MESSAGING_SENDER_ID`, `APP_ID`), Firebase Admin SDK service account for backend token/claim management, and enabled Auth providers (Google, Apple, Facebook, Microsoft, Phone SMS + reCAPTCHA, Email Link).
2. **Apple & Meta / Microsoft Developer Accounts:** Apple Developer (`com.finlay.myhealth` Services ID & private key for Sign in with Apple on Web + iOS, APNs key for iOS push, EAS Build/TestFlight credentials), Google Play Console & FCM server credentials, Meta & Microsoft OAuth app registrations.
3. **Managed Databases & Encrypted File Vault:** Production PostgreSQL instance (`DATABASE_URL` + automated encrypted snapshots) and Cloud KMS + encrypted object storage (`VAULT_S3_BUCKET` / GCS) for lab results and imaging.
4. **External Healthcare & Compliance Providers:** Accredited national digital identity / KYC integrations per country (NHS Login, UAE PASS, ABHA/Aadhaar, Singpass, etc.), SMS/notification delivery provider, emergency dispatch / telemedicine integrations (if required per jurisdiction), clinical terminology checks, and formal regional privacy/healthcare regulatory compliance reviews (HIPAA, GDPR, local MOH/DHA approvals).

---

### O. Development Readiness Verdict

**Verdict: Ready to proceed into structured Phase 2 Foundation Hardening — NOT ready for clinical pilot or production release.**  
The project already possesses valuable, cleanly structured React Native / Next.js UI prototypes, modular NestJS scaffolding, comprehensive client domain helpers, and a strong safety/UX philosophy worth preserving. Attempting to build production features directly on top of the current three-way split-brain (`localStorage` vs in-memory NestJS vs unused Firestore collections) would compound technical debt and risk patient privacy. Resolving the **P0 architectural choice, security fixes, and database persistence wiring first** will allow Phase 2+ to convert the existing UI cleanly into a production-grade healthcare platform without rewriting the UI work already accomplished.
