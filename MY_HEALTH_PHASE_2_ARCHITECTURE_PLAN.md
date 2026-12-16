# MY HEALTH BY FINLAY — PHASE 2 ARCHITECTURE & IMPLEMENTATION PLAN (REVISION 2.1)

**Date:** 2026-12-16  
**Document Status:** Approved in Principle — Final Clarifications Incorporated (Awaiting Explicit Owner Go-Ahead Before Stage 1 Implementation)  
**Project Location:** `C:\dev\my-health-by-finlay`  
**Reference Audit:** [MY_HEALTH_PHASE_1_AUDIT_REPORT.md](file:///C:/dev/my-health-by-finlay/MY_HEALTH_PHASE_1_AUDIT_REPORT.md)  
**Decision Log:** [OWNER_DECISIONS_AND_STAGE_1_READINESS.md](file:///C:/dev/my-health-by-finlay/OWNER_DECISIONS_AND_STAGE_1_READINESS.md)  

> **Strict Planning-Only Boundary:** Zero source code, Prisma schemas, migrations, `package.json` manifests, Firebase settings, Expo/EAS settings, or Git history were modified in producing Revision 2.1. Implementation of Stage 1 will not begin until explicit owner approval is granted.

---

## 1. Final Architecture & Existing Technology Preservation

**My Health by Finlay** adopts a single-authoritative-backend architecture where **NestJS (`apps/api`, `/api/v1`)** backed by **PostgreSQL (via Prisma ORM)** is the sole authoritative source of truth for clinical, workflow, consent, organisation, notification, and audit data, while **Firebase Authentication** handles federated passwordless identity.

### Verified Installed Technology Baseline (Strict Version Freeze — Upgrades Not Approved)
Inspected directly from `package.json` manifests and installed `node_modules`:

| Layer | Workspace / Package | Configured Spec | Verified Installed Version | Owner Preservation Decision |
|---|---|---|---|---|
| **Mobile Runtime** | `apps/mobile` (`expo`) | `~52.0.25` (root override `52.0.49`) | `52.0.49` | Preserved; core version upgrades NOT approved. |
| **Mobile Navigation** | `apps/mobile` (`expo-router`) | `~4.0.17` | `4.0.22` | Preserved; typed routes & file router unchanged. |
| **React / React Native** | Root `overrides` + Workspaces | `18.3.1` / `^0.76.9` | `18.3.1` / `0.76.9` | Preserved & pinned across workspaces. |
| **EAS / Mobile Identity** | `apps/mobile/app.json`, `eas.json` | `com.finlay.myhealth`, `myhealthfinlay`, `7cfa0ff2-1fd9-4271-a7f0-8faebfd0d2cd` | Preserved | Untouched (`usesAppleSignIn`, biometric permissions preserved). |
| **Secondary Web App** | `apps/web` (`next`, `tailwindcss`) | `^15.1.6` / `^3.4.17` | `15.5.29` / `3.4.19` | Preserved; 5-portal launcher unchanged (`PORTAL_BASE_PORT` +0..+4). |
| **Backend Framework** | `apps/api` (`@nestjs/core`) | `^10.4.15` | `10.4.22` | Preserved modular NestJS API (`/api/v1`). |
| **ORM & Database** | `apps/api` (`prisma`, `@prisma/client`) | `^6.2.1` | `6.19.3` (PostgreSQL) | Authoritative database engine & ORM. |
| **Identity Client SDK** | `apps/web` & `apps/mobile` (`firebase`) | `^13.4.0` | `13.4.0` | Preserved for Firebase Auth. |
| **Language** | All workspaces (`typescript`) | `^5.7.3` | `5.9.3` | Strict TypeScript across packages. |

**Existing Project Preservation Guarantee:** All existing repository code, uncommitted working-tree changes (`46` modified tracked files and untracked directories), visual components, Male/Female 3D anatomy mappings, 7-language RTL translations, brand logos/icons, and Expo/EAS configurations are preserved verbatim. Zero destructive Git operations, mass deletions, or unnecessary redesigns are permitted. Minimal necessary backend/testing packages are approved in principle subject to package-by-package review in [OWNER_DECISIONS_AND_STAGE_1_READINESS.md](file:///C:/dev/my-health-by-finlay/OWNER_DECISIONS_AND_STAGE_1_READINESS.md).

```mermaid
flowchart TB
    subgraph Clients
        M["Primary Mobile App (iOS & Android)\nExpo 52.0.49 + RN 0.76.9 + Biometric SecureStore"]
        W["Secondary 5-Portal Web (Next.js 15.5.29)\n:3100 Patient/Carer | :3101 Clinical/Wellness\n:3102 Pharmacy | :3103 Mobility | :3104 Isolated Owner"]
    end

    FA["Firebase Authentication\nGoogle / Apple / Facebook / Microsoft\nPhone OTP / Email Magic Link"]
    DIR["Non-PHI Regional Directory\nfirebaseUid -> assignedDataRegion"]

    subgraph RegionalCell["Regional Healthcare Cell (e.g., UAE Region Evaluation — Isolated Data Plane)"]
        API["Regional NestJS Backend (/api/v1 + SSE LISTEN/NOTIFY)\nFirebaseAuthGuard + ActiveRoleContextGuard + ResourcePolicyGuard"]
        PG[("Regional PostgreSQL (Prisma 6.19.3)\nAuthoritative Clinical, 18-Role RBAC,\nSource/Verification Metadata, Outbox & Immutable Audit")]
        VAULT[("Regional Encrypted Object Vault (KMS)\nQuarantine Prefix -> AV/MIME/SHA-256 -> Vault Prefix")]
        WORKERS["Async Workflow & Outbox Workers\nPush (FCM/APNs) / SMS / Email / External Pharmacy / Mobility"]
    end

    M & W -- "1. Sign-In" --> FA
    FA -- "2. Verified Firebase ID Token" --> M & W
    M & W -- "3. Region Lookup (Zero PHI)" --> DIR
    M & W -- "4. Bearer Token + X-Active-Assignment-Id" --> API
    API -- "Verify JWT & checkRevoked" --> FA
    API <-- "5. Internal ACID Transactions Only" --> PG
    API -- "6. Quarantine PUT / Clean 60s GET" --> VAULT
    M & W <-- "Direct Encrypted Document Transfer" --> VAULT
    PG -- "Transactional Outbox + SKIP LOCKED" --> WORKERS
    API -- "Real-Time Alerts (NestJS SSE)" --> W & M
```

---

## 2. Database Ownership, Provenance & Clinical Verification Decisions

### Authoritative Database & Real-Time Transport
- **PostgreSQL (via Prisma)** is the **single authoritative system of record** for all clinical, operational, identity, role-assignment, consent, document metadata, country policy, notification outbox, and audit data.
- **Cloud Firestore** is retired as a clinical/operational database (existing `firestore.rules`, `firestore.indexes.json`, and `firebase.json` stay untouched until Stages 5–10 complete).
- **Approved Real-Time Transport:** **NestJS Server-Sent Events (SSE) backed by PostgreSQL `LISTEN/NOTIFY`** (Owner Approved) delivers real-time queue and SOS console updates without maintaining a duplicate database.

### Clinical Source & Verification Metadata (Enforced Across Critical Clinical Records)
Every critical clinical model (`HealthConcern`, `SymptomRecord`, `DailyCheckIn`, `MedicalHistoryEntry`, `Allergy`, `VitalSignRecord`, `Diagnosis`, `InvestigationOrder`, `LabResult`, `ProcedureAndSurgeryRecord`, `MedicationHistoryEntry`, `TreatmentPlan`, `Prescription`, `PatientRecoveryReport`, `ClinicalOutcomeAssessment`) carries explicit source and clinical verification metadata so unverified self-entries or OCR/AI extractions are never confused with clinician-confirmed facts:

| Field | Type / Enum Values | Purpose |
|---|---|---|
| `sourceType` (`ClinicalSourceType`) | `PATIENT_REPORTED` \| `DOCUMENT_EXTRACTED` \| `SYSTEM_GENERATED` \| `CLINICIAN_RECORDED` \| `AI_ASSISTED_SUMMARY` | Records exact provenance: patient/carer input, document extraction, deterministic system rule, licensed clinician authoring, or non-diagnostic AI summary. |
| `verificationStatus` (`ClinicalVerificationStatus`) | `UNVERIFIED` \| `PENDING_CLINICIAN_REVIEW` \| `CLINICIAN_VERIFIED` \| `DISPUTED` \| `SUPERSEDED` | Distinguishes raw self-reported/extracted items from clinician-confirmed medical truth. |
| `verifiedByUserId` / `verifiedByAssignmentId` | UUID references (nullable) | Exact verified clinician identity + role assignment that confirmed or disputed the record. |
| `verifiedAt` | Timestamp (nullable) | UTC timestamp of clinical verification. |
| `sourceDocumentId` | UUID reference to `MedicalDocument` (nullable) | Mandatory trace link whenever `sourceType = DOCUMENT_EXTRACTED`. |
| `recordedByUserId` / `recordedAt` | UUID + Timestamp (required) | Original recorder and recording timestamp, preserved across revisions. |

### Patient-Reported Recovery vs. Clinician-Confirmed Outcome Terminology
`CURED` is excluded from patient-reported terminology:
- **`PatientRecoveryReport` (`sourceType = PATIENT_REPORTED`, `verificationStatus = UNVERIFIED` by default):**
  `FEELING_BETTER` | `SYMPTOMS_RESOLVED_SELF_REPORTED` | `NO_IMPROVEMENT` | `WORSENING_SYMPTOMS` | `NEW_SIDE_EFFECT` | `SYMPTOMS_RECURRED` | `STOPPED_TREATMENT_EARLY`.
- **`ClinicalOutcomeAssessment` (`sourceType = CLINICIAN_RECORDED`, `verificationStatus = CLINICIAN_VERIFIED`):**
  `CLINICALLY_IMPROVING` | `CLINICALLY_RESOLVED` | `UNRESOLVED_REASSESSMENT_NEEDED` | `TREATMENT_MODIFIED` | `ADVERSE_EVENT_RECORDED` | `RECURRENCE_CONFIRMED` | `REFERRED_SPECIALIST`.
- Automatic Escalation: Patient logging `WORSENING_SYMPTOMS`, `NEW_SIDE_EFFECT`, `NO_IMPROVEMENT`, or `SYMPTOMS_RECURRED` automatically moves `FollowUpRecord` to `ESCALATED_TO_DOCTOR` and enqueues clinician/assistant alerts via the outbox.

---

## 3. Canonical 18-Role Catalogue & Flexible Multi-Organisation Model

The platform standardizes on **one exact 18-role canonical catalogue** across PostgreSQL `Role` seeds, Prisma `PlatformRole` enum, NestJS `RolesGuard` / `RoleContextGuard`, `packages/shared-domain`, and all test suites (replacing older 15/17-role references).

### Canonical 18-Role Catalogue

| Group | Count | Canonical Role Codes (`PlatformRole` / `Role.code`) | Scope Rules |
|---|---|---|---|
| **Admin & Governance** | **5** | `SUPER_ADMIN`, `OPS_ADMIN`, `COMPLIANCE_ADMIN`, `FINANCE_ADMIN`, `SUPPORT_ADMIN` | `PLATFORM` scope only. Strictly zero default clinical PHI access. |
| **Developer & Infrastructure** | **4** | `LEAD_ARCHITECT`, `BACKEND_ENGINEER`, `APP_ENGINEER`, `DEVOPS_SRE` | Non-production staging / infrastructure telemetry only (`PLATFORM` non-clinical scope). |
| **Healthcare, Practice & Service Partners** | **7** | `CLINICIAN`, `CLINICAL_ASSISTANT`, `HOSPITAL_ADMIN`, `PHARMACY_VENDOR`, `MOBILITY_VENDOR`, `WELLNESS_PROVIDER`, `INDEPENDENT_PRACTITIONER` | `ORGANISATION` membership scope (via `OrganisationMembership`) OR `INDEPENDENT` verified license scope (`INDEPENDENT_PRACTITIONER` / solo verified `CLINICIAN`). Assistants cannot alter clinician diagnoses/findings or sign prescriptions without jurisdiction-allowed cosigned protocol. |
| **Patients & Carers** | **2** | `PATIENT`, `FAMILY_CARER` | `PATIENT_SELF` / consented caregiver relationship scope. |
| **Total** | **18** | **18 Distinct Canonical Roles** | Exact parity across DB, RBAC Matrix, APIs, Web, Mobile & Tests. |

### `Identity -> Organisation -> Membership -> Role -> Permission` Relational Model
A single authenticated human (`User`) can hold **any combination of independent, multi-organisation, and personal roles simultaneously**:
- `User` (Identity anchored to `firebaseUid`).
- `Organisation` (Clinic, Hospital, Pharmacy, Mobility Fleet, Wellness Centre).
- `OrganisationMembership` (`[userId, organisationId]`, status `INVITED | ACTIVE | SUSPENDED | REMOVED`).
- `Role` (canonical 18-role catalogue) <-> `RolePermission` <-> `Permission` (fine-grained capabilities).
- `RoleAssignment` (`userId`, `roleId`, `scopeType: PLATFORM | ORGANISATION | INDEPENDENT | PATIENT_SELF`, `organisationMembershipId?`, `independentLicenseRef?`, `status: ACTIVE | SUSPENDED | REVOKED`).
- `DelegatedPermissionGrant` (time-bounded explicit clinician delegation to a `CLINICAL_ASSISTANT` inside the same `Organisation`; never silently conveys doctor prescribing authority).
- **Per-Request Context Isolation:** Clients send `X-Active-Assignment-Id`; NestJS verifies the caller owns that active `RoleAssignment`, preventing cross-hospital or doctor-vs-patient privilege bleed.

---

## 4. Database Entity Relationships (Complete Clinical, Privacy & Emergency Model)

### Core Entities & Versioned Clinical Journeys
1. **Identity & Access:** `User`, `IdentityVerification`, `Organisation`, `OrganisationMembership`, `Role`, `RolePermission`, `Permission`, `RoleAssignment`, `DelegatedPermissionGrant`.
2. **Patients, Contacts & Consent:**
   - `PatientProfile`: `id`, `ownerUserId?`, `healthId`, `displayName`, `dateOfBirth`, `biologicalSex`, `bloodGroup`, `assignedDataRegion`, `voluntaryPauseLogs`, `retentionExemptHold`, `erasureStatus`.
   - `EmergencyContact`: `id`, `patientProfileId`, `fullName`, `relationship`, `phoneNumber`, `preferredLanguage`, `priorityOrder` (**Strongly Encouraged during onboarding with safe alternatives** — see Section 6).
   - `CaregiverRelationship` & `ConsentRecord`: Dynamic status (`ACTIVE | REVOKED | EXPIRED`) checked on every API call.
3. **Complete Clinical Model (Supports Concurrent Concerns + Anytime Audited Versioning):**
   - `HealthConcern`: Tracks **multiple concurrent, independent patient concerns** cleanly (`title`, `bodyZone`, `priority`, `status`, provenance + verification metadata).
   - `SymptomRecord` + `SymptomRecordRevision`: Versioned 3D pin/stroke & sensation history (`versionNo`, `isCurrent`, `correctionReason`, `correctedByUserId`). **No 7-day lock**; corrections create audited revisions at any time.
   - `DailyCheckIn` + `DailyCheckInRevision`: 4 routine time-windows (`WAKE_UP`, `MIDDAY`, `EVENING`, `WHILE_SLEEPING`), food logs, persistence calculation, versioned edits.
   - `MedicalHistoryEntry`: Past conditions, family/social history, immunization history (with `sourceType`, `verificationStatus`, `verifiedByUserId`).
   - `Allergy`: Food, Medicine, Environmental (`sourceType`, `verificationStatus`, `verifiedByUserId`, `verifiedAt`). Pharmacies read **strict projection (`kind = 'MEDICINE'`)** only.
   - `VitalSignRecord`: BP, HR, SpO2, Temp, RR, Weight, Height, Glucose (`sourceType`, `verificationStatus`).
   - `Consultation` + `ConsultationConcernLink` (N:M linking consultations cleanly to distinct concurrent `HealthConcern`s) + `ConsultationRevision` (clinician findings & assessment summary).
   - `Diagnosis` + `DiagnosisRevision`: Working/provisional vs confirmed diagnoses (`codingSystem: ICD10 | SNOMED | FREE_TEXT`, `code?`, `certainty`, clinician verification metadata).
   - `InvestigationOrder` & `LabResult`: Ordered tests/imaging + structured analyte results, abnormal flags, linked `MedicalDocument`, clinician sign-off (`sourceType`, `verificationStatus`).
   - `ProcedureAndSurgeryRecord`: Past & planned procedures/surgeries (`facility`, `performer`, `date`, `outcome`, linked document).
   - `TreatmentPlan` + `TreatmentChangeLog`: Plan summary & explicit history of every medication/dose/therapy change, rationale, and supersession link.
   - `MedicationHistoryEntry`: Longitudinal timeline of clinic prescriptions and patient-reported OTC/supplements (`sourceType`, `verificationStatus`).
   - `Prescription` + `PharmacyFulfilment`: Immutable signed Rx vs Pharmacy operational dispatch lifecycle (`Batch`, `RefillDueDate`, `CourierRef`).
   - `PatientRecoveryReport`, `ClinicalOutcomeAssessment`, `FollowUpRecord`, `WellnessReferral`.
4. **Separated Emergency, Vault, Governance, Notification & Audit:**
   - **Separated Emergency Events:** `PatientSosEvent`, `CaregiverSosEvent`, `EmergencyContactNotification`, `MobilityDispatchOrder`, `PublicEmergencyServiceHandoff`, `EmergencyAccessEvent` (controlled Break-Glass audit).
   - **Document Vault:** `MedicalDocument` + `MedicalDocumentVersion`.
   - **Regional Privacy & Governance:** `CountryPolicyConfig`, `PrivacyRequest`, `GovernmentScheme`.
   - **Reliability & Audit:** `NotificationOutbox`, `NotificationDeliveryLog`, `DevicePushToken`, `AuditRecord` (PostgreSQL `BEFORE UPDATE OR DELETE` trigger blocking all mutations).

```mermaid
erDiagram
    User ||--o{ RoleAssignment : holds_18_role_assignments
    User ||--o{ OrganisationMembership : member_of_multiple_orgs
    Organisation ||--o{ OrganisationMembership : scopes
    OrganisationMembership ||--o{ RoleAssignment : scopes_assignment
    Role ||--o{ RoleAssignment : assigns
    Role ||--o{ RolePermission : maps
    Permission ||--o{ RolePermission : defines

    PatientProfile ||--o{ CaregiverRelationship : links
    PatientProfile ||--o{ ConsentRecord : grants
    PatientProfile ||--o{ EmergencyContact : optional_recommended
    PatientProfile ||--o{ HealthConcern : concurrent_journeys
    HealthConcern ||--o{ SymptomRecord : versioned_symptoms
    HealthConcern ||--o{ ConsultationConcernLink : maps
    Consultation ||--o{ ConsultationConcernLink : treats
    Consultation ||--o{ Diagnosis : records_verified
    Consultation ||--o{ InvestigationOrder : orders
    InvestigationOrder ||--o{ LabResult : records_results
    Consultation ||--o{ TreatmentPlan : establishes
    TreatmentPlan ||--o{ TreatmentChangeLog : tracks_modifications
    TreatmentPlan ||--o{ Prescription : prescribes
    Prescription ||--|| PharmacyFulfilment : fulfilled_by
    TreatmentPlan ||--o{ PatientRecoveryReport : logs_unverified_recovery
    TreatmentPlan ||--o{ ClinicalOutcomeAssessment : confirms_clinical_outcome
    PatientProfile ||--o{ VitalSignRecord : measures
    PatientProfile ||--o{ MedicalHistoryEntry : records
    PatientProfile ||--o{ ProcedureAndSurgeryRecord : logs
    PatientProfile ||--o{ MedicationHistoryEntry : tracks
    PatientProfile ||--o{ MedicalDocument : stores_versions
    PatientProfile ||--o{ PatientSosEvent : triggers_sos
    PatientProfile ||--o{ CaregiverSosEvent : triggers_carer_sos
    PatientProfile ||--o{ EmergencyAccessEvent : audits_breakglass
    PatientSosEvent ||--o{ EmergencyContactNotification : notifies
    PatientSosEvent ||--o| MobilityDispatchOrder : dispatches
    PatientSosEvent ||--o| PublicEmergencyServiceHandoff : prompts_ems
```

---

## 5. Emergency, SOS Safety & Controlled Break-Glass Policy

1. **Five Strictly Separated Emergency Records (Never Conflated):**
   - **`PatientSosEvent`**: Patient-initiated emergency alert (`EmergencyDispatchMode`, optional GPS snapshot).
   - **`CaregiverSosEvent`**: Caregiver-initiated alert (`caregiverUserId`, verification method, unconscious/unresponsive reason).
   - **`EmergencyContactNotification`**: Per-contact delivery status tracking (except when safety notification exceptions apply).
   - **`MobilityDispatchOrder`**: Partner vehicle/escort request tracking explicit partner availability (`REQUESTED | ACCEPTED | PARTNER_UNAVAILABLE | EN_ROUTE | ARRIVED | COMPLETED`).
   - **`PublicEmergencyServiceHandoff`**: Explicit log of statutory EMS (`999 / 911 / 112 / 998 / 108`) call prompt or handoff.
2. **Explicit Non-Guarantee Disclaimer:** The platform coordinates information and partner alerts only; it **never guarantees rescue, ambulance dispatch, partner availability, or emergency response SLA**. Whenever severe red-flag symptoms or SOS occur, UI surfaces the country's statutory emergency dialing action first.
3. **`EmergencyDispatchMode` (Replaces Legacy `silentNoCall`):**
   - `STANDARD_ALERT_WITH_CALL_PROMPT` (Default): Displays statutory EMS dial CTA + sends partner & contact notifications.
   - `DISCREET_SILENT_ALERT` (Intentional stealth/safety mode, e.g., victim unable to speak safely): Alerts doctor/contacts/mobility silently without device siren/voice call, recording explicit user safety mode choice.
   - `INCAPACITATED_CARER_ALERT` (Caregiver mode for unconscious patient): Urges caregiver to dial statutory EMS immediately while notifying assigned clinic & mobility partner.
4. **Expanded Emergency Break-Glass (Two Separately Controlled Situations):**
   Both situations use `EmergencyAccessEvent` (time-limited — **4 hours proposed, subject to final security validation**, minimum emergency dataset only: Blood Group, Severe/Medication Allergies, Critical Chronic History, Active Critical Medications, Emergency Contacts — NEVER full psychiatric or wellness notes) + immutable `AuditRecord`:
   - **Situation A — Valid Patient/Caregiver SOS (`APP_SOS_TRIGGERED`):** Active `PatientSosEvent` or `CaregiverSosEvent` (`SOS_ALERT | ACKNOWLEDGED | DISPATCHED`) grants temporary emergency clinical summary access exclusively to an authenticated licensed `CLINICIAN` or hospital emergency responder participating in the SOS response.
   - **Situation B — Documented Clinical Emergency Without App SOS (`CLINICAL_EMERGENCY_NO_SOS`):** When an unconscious/critical patient arrives at an emergency facility without triggering an app SOS, an authenticated, verified licensed emergency `CLINICIAN` at a verified `HOSPITAL` / emergency `CLINIC` (`Organisation.emergencyCapable = true`) may invoke Break-Glass by submitting: (a) active emergency encounter attestation reference, (b) positive patient identity verification method (`healthId`, government ID match, biometric/carer confirmation), and (c) structured emergency clinical justification. Creates a mandatory high-priority `COMPLIANCE_ADMIN` post-event audit review task.
   - **`MOBILITY_VENDOR`, `PHARMACY_VENDOR`, `CLINICAL_ASSISTANT`, and Platform Admins are NEVER eligible for clinical Break-Glass access.**
5. **Post-Event Transparency & Safety Notification Exceptions:**
   - Default rule: When Break-Glass ends or within the post-event window, the patient (and primary emergency contact if patient was incapacitated) receives a transparent notification listing the clinician name, hospital, time, and reason.
   - **Safety Exception Rule:** Automated notifications to an emergency contact or family member MUST be held/suppressed if the clinician or patient flags **suspected domestic abuse, coercive control, self-harm retaliation, or acute clinical harm deferral** (`safetyNotificationSuppressedReason`), routing the exception immediately to `COMPLIANCE_ADMIN` / safeguarding review so notification rules never endanger a vulnerable patient.

---

## 6. Emergency Contact Policy, Document Security & Country Privacy/Retention

### Emergency Contact Policy (Strongly Encouraged, Not Universally Blocking)
- **Account Creation & Core Access:** Adding an emergency contact is **strongly encouraged** during onboarding via clear visual safety cards, **NOT a universal hard blocker** preventing patient registration or basic health check-ins.
- **Safe Onboarding Alternatives:** *Living Alone / Add Later*, *Primary Clinic Contact Only*, or *Rely on Statutory Emergency Number*.
- **Configurable Feature/Country Rules:** `CountryPolicyConfig` and feature settings require `>= 1` `EmergencyContact` **only when** enabling relative-directed features (e.g., 7-day relative inactivity alerts) or when specific regulated local services legally mandate next-of-kin details.

### Medical Document Security Pipeline
1. **Quarantine First:** Upload intent returns a 5-minute KMS pre-signed PUT URL to isolated `quarantine/{patientProfileId}/{documentId}/v{versionNo}`. Zero public access.
2. **Server Verification on Completion:** Backend verifies: (a) **server-computed SHA-256 checksum** equals declared `sha256Checksum`, (b) **actual magic-byte inspection** matches allowed `PDF/JPEG/PNG/WEBP` signatures, and (c) **malware/AV scan**.
3. **Quarantine vs. Promotion:** Mismatched or infected files lock at `scanStatus = QUARANTINED` (downloads denied `423`/`403`, ops alerted). Clean files copy atomically to KMS-encrypted **`vault/...`**, delete Quarantine copy, and increment `MedicalDocumentVersion` (preserving full version history on updates). Every 60-second pre-signed GET URL logs an `AuditRecord`.

### Privacy, Retention & Regional Healthcare Data Isolation
- **Regional Cell Architecture (Not Just a Country Config Flag):** Setting a `countryCode` flag does **not** satisfy legal data residency compliance. Regulated clinical data is isolated physically using **Regional Deployment Cells** (with **UAE regional hosting** selected for initial evaluation; cloud provider AWS vs GCP open):
  - Global non-PHI lookup table maps `firebaseUid -> assignedDataRegion` only.
  - Each Regional Cell operates an isolated **Regional PostgreSQL** (region-locked encrypted backups/PITR), **Regional KMS-Encrypted Object Storage**, **Regional NestJS API & Outbox Workers**, and **Region-Scoped IAM Controls** preventing cross-region replication/reads without explicit statutory adequacy/consent.
- **Country-Configurable Capabilities vs. Legal Approval (`CountryPolicyConfig`):** Every country explicitly separates `technicallyCapable` from `isLegallyApproved`, `legalApprovalRef`, and `enabledInProduction` for: KYC identity verification, eRx prescriptions, Telehealth, statutory emergency numbers, Mobility fleet dispatch, data residency cell, and `minClinicalRetentionYears` / minor retention age.
- **Lawful Retention & Erasure (`PrivacyRequest`):** Non-statutory user metadata (`DevicePushToken`, general preferences) deletes cleanly on lawful request. Statutory clinical records inside country retention windows or under legal hold (`retentionExemptHold`) transition to restricted/closed access (preventing premature unlawful deletion), and undergo scheduled post-retention PII anonymisation once statutory periods expire while preserving immutable `AuditRecord` integrity.

---

## 7. Corrected Transaction Boundaries & Notification Reliability

### Strict Transaction Boundary Principle
- **Internal PostgreSQL Transactions (`prisma.$transaction`) Cover Internal Database State Only:** Atomic DB transactions commit local clinical state changes, `AuditRecord` entries, `OutboxTask` / `NotificationOutbox` rows, and `MedicalDocument` metadata rows — **never** awaiting external HTTP/network calls inside open DB locks.
- **Asynchronous Outbox / Workflow Processing for External Systems:** All external actions — SMS, Email, FCM/APNs push, external Pharmacy/Clinic APIs, external Mobility fleet APIs, and S3/GCS quarantine-to-vault operations — run outside the DB transaction via durable outbox workers using:
  1. **Unique `deduplicationKey`** (enforced in PostgreSQL) + **`Idempotency-Key`** sent to external APIs.
  2. **External Acknowledgements & Reconciliation:** Records persist `externalRefId`, `acknowledgedAt`, and `reconciliationStatus`; scheduled reconciliation jobs detect orphaned `PENDING_UPLOAD` Quarantine objects (>1h) or unacknowledged external dispatches.
  3. **Multi-Worker Concurrency & Recovery:** Workers lease jobs using `SELECT ... FOR UPDATE SKIP LOCKED` (`lockedByWorkerId`, `leaseExpiresAt = NOW() + 60s`), retry with exponential backoff + jitter -> `DEAD_LETTER` ops alert, and run a 60-second **Missed-Event Recovery Sweeper** reclaiming expired crashed-worker leases and missed scheduled nudges. Lock-screen push notifications strictly carry redacted non-PHI copy.

---

## 8. Revised 12-Stage Implementation Sequence, Exit Criteria & Ownership Gates

All stages below preserve existing working UI/translations/anatomy/EAS assets and require passing the **9-Layer Verification Gate** (Unit -> NestJS HTTP Integration -> Real PostgreSQL Persistence -> `401` Auth -> `403` Negative RBAC/Security Scenarios -> Cross-Role Workflow -> Failure/Chaos Recovery -> Mobile Tests -> Playwright Web E2E).

1. **Baseline Preservation Step (Immediately Upon Stage 1 Approval, Before Code Edits):** Inspect and safely commit the current `46` modified tracked files + untracked directories onto a baseline snapshot branch (gitignoring `.next-*` caches; zero destructive Git commands).
2. **Stage 1 — PostgreSQL Authoritative Schema, Prisma Migrations, `packages/shared-domain` & Design Token Color Alignment (`#073B8C/#00B8E6/#39D353/#FFB800`)**
   - *Exit Criteria:* Clean `prisma migrate deploy` for 18 canonical roles, multi-org assignments, full clinical completeness + `sourceType`/`verificationStatus` metadata, revision tables, separated 5 SOS/Break-Glass models, `CountryPolicyConfig`, `NotificationOutbox`, immutable `AuditRecord` SQL trigger; `packages/shared-domain` verified; core dependencies untouched.
3. **Stage 2 — Firebase Auth, `FirebaseAuthGuard`, `X-Active-Assignment-Id` Context Guard, CORS & Dev-Only Preview Lock**
   - *Exit Criteria:* Verified `firebase-admin` token check (`401` on invalid/revoked), multi-org/multi-role assignment switch proven without context bleed, WebAuthn backend verification live, mobile OAuth scheme aligned to `myhealthfinlay`, preview toggle restricted strictly to dev flags.
4. **Stage 3 — Multi-Role Organisations, Identity Verification Catalog/Status, Profiles, Emergency Contacts & Country Policies**
   - *Exit Criteria:* Users hold independent + multi-org + patient roles concurrently; onboarding allows registration without hard-blocking missing emergency contacts (while offering safe alternatives); `CountryPolicyConfig` gates regulated capabilities cleanly.
5. **Stage 4 — Caregiver Relationships, Dynamic Consent Records & Instant Revocation**
   - *Exit Criteria:* Consent grant/revocation persists in PostgreSQL; revoking access causes immediate `403` on dependent reads/writes across Web & Mobile.
6. **Stage 5 — Concurrent Health Concerns, Versioned Symptoms, Check-Ins, Medical History & Vitals**
   - *Exit Criteria:* Multiple concurrent `HealthConcern` journeys supported; anytime corrections create audited revision rows (no 7-day lock); `PATIENT_REPORTED` + `UNVERIFIED` provenance persisted identically across Mobile & Web.
7. **Stage 6 — Hardened Encrypted Medical Document Vault**
   - *Exit Criteria:* Quarantine PUT -> server SHA-256 verification -> magic-byte inspection -> AV malware scan -> Vault KMS promotion -> `MedicalDocumentVersion` -> 60s audited pre-signed GET verified with automated spoofed/infected file rejection tests (`QUARANTINED`).
8. **Stage 7 — Consultations, Diagnoses, Investigations/Labs, Allergies, Treatment Plans & Prescriptions**
   - *Exit Criteria:* `ConsultationConcernLink` tracks concurrent concerns cleanly; `TreatmentChangeLog` + `Prescription` + `CountryPolicyConfig.eRxLegallyApproved` enforced; verified vs unverified allergies clearly distinguished.
9. **Stage 8 — Patient Recovery Reports, Clinical Outcome Assessments & Delegated Assistant Desk**
   - *Exit Criteria:* Zero patient `CURED` status anywhere; escalating patient reports auto-notify clinicians; `CLINICAL_ASSISTANT` requests modifying clinician diagnoses/findings/Rx always fail with `403`.
10. **Stage 9 — Pharmacy Fulfilment, Medicine-Only Allergy Projection & Country Retention/Erasure**
    - *Exit Criteria:* Async outbox reconciliation verified; Pharmacy sees `kind = 'MEDICINE'` allergies only (`403` on clinical charts/food allergies); lawful `PrivacyRequest` enforces retention restriction & post-retention anonymisation.
11. **Stage 10 — Separated Emergency SOS, 2-Mode Break-Glass, Mobility SSE Dispatch & Wellness Referrals**
    - *Exit Criteria:* All 5 separated emergency records + Non-Guarantee EMS UI + `EmergencyDispatchMode` live; both `APP_SOS_TRIGGERED` & `CLINICAL_EMERGENCY_NO_SOS` Break-Glass enforce minimal fields, expiry (4h proposed pending final security validation), immutable audit, and safety notification exceptions; Mobility sees zero medical PHI via PostgreSQL + NestJS SSE.
12. **Stage 11 — Production Multi-Worker Notification Outbox & Mobile Offline Queue**
    - *Exit Criteria:* `SKIP LOCKED` multi-worker tests prove zero duplicate sends; crashed-worker lease recovery + missed-event sweeper verified; mobile offline queue replays idempotently.
13. **Stage 12 — Full 9-Layer Staging E2E, UAE Regional Cell Validation, Security Penetration Review & Launch Readiness**
    - *Exit Criteria:* Staging E2E across all 5 web portals & iOS/Android builds green; legacy `.local-care-sync.json` removed; UAE regional cell isolation, backup/PITR, and security sign-off verified.

---

## 9. Recorded Owner Decisions & Open Items Before Stage 1 Sign-Off

All recorded decisions and pending confirmations are tracked in the dedicated governance summary: [OWNER_DECISIONS_AND_STAGE_1_READINESS.md](file:///C:/dev/my-health-by-finlay/OWNER_DECISIONS_AND_STAGE_1_READINESS.md). Implementation of Stage 1 remains paused pending explicit owner authorization.
