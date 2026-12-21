-- CreateEnum
CREATE TYPE "VerificationStatus" AS ENUM ('UNVERIFIED', 'PENDING', 'VERIFIED', 'REJECTED');

-- CreateEnum
CREATE TYPE "RecordCategory" AS ENUM ('LAB_RESULT', 'PRESCRIPTION', 'IMMUNIZATION', 'IMAGING', 'CLINICAL_SUMMARY');

-- CreateEnum
CREATE TYPE "AppointmentStatus" AS ENUM ('REQUESTED', 'CONFIRMED', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "BillingStatus" AS ENUM ('FREE_LAUNCH', 'ACTIVE', 'PAST_DUE', 'CANCELLED');

-- CreateEnum
CREATE TYPE "PlatformRole" AS ENUM ('SUPER_ADMIN', 'OPS_ADMIN', 'COMPLIANCE_ADMIN', 'FINANCE_ADMIN', 'SUPPORT_ADMIN', 'LEAD_ARCHITECT', 'BACKEND_ENGINEER', 'APP_ENGINEER', 'DEVOPS_SRE', 'CLINICIAN', 'CLINICAL_ASSISTANT', 'HOSPITAL_ADMIN', 'PHARMACY_VENDOR', 'MOBILITY_VENDOR', 'WELLNESS_PROVIDER', 'INDEPENDENT_PRACTITIONER', 'PATIENT', 'FAMILY_CARER');

-- CreateEnum
CREATE TYPE "SchemeReviewStatus" AS ENUM ('PENDING_REVIEW', 'VERIFIED_OFFICIAL', 'REJECTED');

-- CreateEnum
CREATE TYPE "RefillStatus" AS ENUM ('ACTIVE', 'REMINDER_SENT', 'APPROVED_DISPATCHED');

-- CreateEnum
CREATE TYPE "MobilityServiceType" AS ENUM ('AMBULANCE', 'WHEELCHAIR_CAR', 'HELPFUL_HANDS');

-- CreateEnum
CREATE TYPE "OrganisationType" AS ENUM ('HOSPITAL', 'CLINIC', 'INDEPENDENT_PRACTICE', 'PHARMACY', 'MOBILITY_FLEET', 'WELLNESS_CENTRE', 'PLATFORM_OWNER');

-- CreateEnum
CREATE TYPE "MembershipStatus" AS ENUM ('INVITED', 'ACTIVE', 'SUSPENDED', 'REVOKED');

-- CreateEnum
CREATE TYPE "RoleGroup" AS ENUM ('ADMIN_CONTROL', 'DEVELOPER_INFRA', 'HEALTHCARE_PARTNER', 'END_USER');

-- CreateEnum
CREATE TYPE "EmergencyContactPreference" AS ENUM ('REGISTERED_CONTACTS', 'LIVING_ALONE_ADD_LATER', 'PRIMARY_CLINIC_ONLY', 'STATUTORY_EMS_ONLY');

-- CreateEnum
CREATE TYPE "ConsentStatus" AS ENUM ('ACTIVE', 'REVOKED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "ConsentScopeType" AS ENUM ('FULL_PATIENT_VAULT', 'SYMPTOMS_AND_CHECKINS', 'MEDICATIONS_AND_REFILLS', 'EMERGENCY_ONLY');

-- CreateEnum
CREATE TYPE "RecordSourceType" AS ENUM ('PATIENT_REPORTED', 'DOCUMENT_EXTRACTED', 'SYSTEM_GENERATED', 'CLINICIAN_VERIFIED');

-- CreateEnum
CREATE TYPE "ClinicalVerificationStatus" AS ENUM ('UNVERIFIED', 'PENDING_REVIEW', 'CLINICIAN_VERIFIED', 'DISPUTED', 'CORRECTED');

-- CreateEnum
CREATE TYPE "ConcernPriority" AS ENUM ('MILD', 'MEDIUM', 'HIGH', 'URGENT');

-- CreateEnum
CREATE TYPE "ConcernLifecycleStatus" AS ENUM ('OPEN', 'UNDER_REVIEW', 'TREATMENT_ACTIVE', 'FOLLOW_UP_DUE', 'CLOSED');

-- CreateEnum
CREATE TYPE "AllergyKind" AS ENUM ('MEDICINE', 'FOOD', 'ENVIRONMENTAL', 'OTHER');

-- CreateEnum
CREATE TYPE "AllergySeverity" AS ENUM ('MILD', 'MODERATE', 'SEVERE', 'ANAPHYLAXIS_RISK');

-- CreateEnum
CREATE TYPE "InvestigationStatus" AS ENUM ('ORDERED', 'SAMPLE_COLLECTED', 'RESULT_AVAILABLE', 'REVIEWED_BY_CLINICIAN', 'CANCELLED');

-- CreateEnum
CREATE TYPE "TreatmentPlanStatus" AS ENUM ('ACTIVE', 'MODIFIED', 'COMPLETED', 'DISCONTINUED');

-- CreateEnum
CREATE TYPE "PrescriptionStatus" AS ENUM ('DRAFT', 'ISSUED_SIGNED', 'SENT_TO_PHARMACY', 'PARTIALLY_FILLED', 'DISPENSED', 'CANCELLED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "PharmacyFulfilmentStatus" AS ENUM ('QUEUED', 'ALLERGY_CHECK_HOLD', 'PREPARING', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY', 'DELIVERED', 'REFILL_DUE', 'REJECTED');

-- CreateEnum
CREATE TYPE "PatientRecoveryStatus" AS ENUM ('IMPROVING', 'NO_IMPROVEMENT', 'WORSENING', 'SIDE_EFFECTS_REPORTED', 'RECURRENCE_SUSPECTED', 'SYMPTOMS_RESOLVED_SELF_REPORTED');

-- CreateEnum
CREATE TYPE "ClinicalOutcomeStatus" AS ENUM ('UNDER_TREATMENT', 'CLINICALLY_IMPROVING', 'TREATMENT_MODIFIED', 'CLINICALLY_RESOLVED', 'CHRONIC_MANAGED', 'REFERRED_SPECIALIST', 'REQUIRES_EMERGENCY_CARE');

-- CreateEnum
CREATE TYPE "WellnessReferralStatus" AS ENUM ('REFERRED', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'ESCALATED_TO_CLINICIAN', 'CANCELLED');

-- CreateEnum
CREATE TYPE "EmergencyDispatchMode" AS ENUM ('STANDARD_ALERT_WITH_CALL_PROMPT', 'DISCREET_SILENT_ALERT', 'INCAPACITATED_CARER_ALERT');

-- CreateEnum
CREATE TYPE "SosEventStatus" AS ENUM ('SOS_ALERT', 'ACKNOWLEDGED', 'DISPATCHED', 'RESOLVED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "MobilityDispatchStatus" AS ENUM ('REQUESTED', 'ACCEPTED', 'PARTNER_UNAVAILABLE', 'EN_ROUTE', 'ARRIVED', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "BreakGlassMode" AS ENUM ('APP_SOS_TRIGGERED', 'CLINICAL_EMERGENCY_NO_SOS');

-- CreateEnum
CREATE TYPE "DocumentScanStatus" AS ENUM ('PENDING_UPLOAD', 'QUARANTINE_SCANNING', 'CLEAN_VAULTED', 'QUARANTINED_BLOCKED', 'CHECKSUM_MISMATCH');

-- CreateEnum
CREATE TYPE "OutboxStatus" AS ENUM ('PENDING', 'LEASED', 'SENT', 'ACKNOWLEDGED', 'FAILED_RETRY', 'DEAD_LETTER');

-- CreateEnum
CREATE TYPE "ReconciliationStatus" AS ENUM ('PENDING', 'ACKNOWLEDGED', 'ORPHANED_ALERT', 'RECONCILED');

-- CreateEnum
CREATE TYPE "PrivacyRequestType" AS ENUM ('DATA_EXPORT', 'CORRECTION', 'ERASURE_OR_ANONYMISATION', 'RESTRICTION');

-- CreateEnum
CREATE TYPE "PrivacyRequestStatus" AS ENUM ('SUBMITTED', 'UNDER_COMPLIANCE_REVIEW', 'RETENTION_RESTRICTED', 'COMPLETED_ANONYMISED', 'COMPLETED_EXPORTED', 'REJECTED');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "firebaseUid" TEXT,
    "email" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "primaryRole" "PlatformRole" NOT NULL DEFAULT 'PATIENT',
    "countryCode" VARCHAR(2) NOT NULL,
    "preferredLocale" TEXT NOT NULL DEFAULT 'en',
    "verificationStatus" "VerificationStatus" NOT NULL DEFAULT 'UNVERIFIED',
    "privacyConsentAccepted" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "identity_verifications" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "countryCode" VARCHAR(2) NOT NULL,
    "methodCode" TEXT NOT NULL,
    "providerName" TEXT NOT NULL,
    "externalSessionRef" TEXT,
    "status" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
    "verifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "identity_verifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organisations" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "organisationType" "OrganisationType" NOT NULL,
    "countryCode" VARCHAR(2) NOT NULL,
    "dataRegion" TEXT NOT NULL DEFAULT 'UAE',
    "emergencyCapable" BOOLEAN NOT NULL DEFAULT false,
    "licenseNumber" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "organisations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organisation_memberships" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "organisationId" TEXT NOT NULL,
    "status" "MembershipStatus" NOT NULL DEFAULT 'ACTIVE',
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "organisation_memberships_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "roles" (
    "id" TEXT NOT NULL,
    "code" "PlatformRole" NOT NULL,
    "group" "RoleGroup" NOT NULL,
    "title" TEXT NOT NULL,
    "defaultClinicalChartAccess" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "permissions" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "permissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "role_permissions" (
    "roleId" TEXT NOT NULL,
    "permissionId" TEXT NOT NULL,

    CONSTRAINT "role_permissions_pkey" PRIMARY KEY ("roleId","permissionId")
);

-- CreateTable
CREATE TABLE "role_assignments" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "roleId" TEXT NOT NULL,
    "organisationId" TEXT,
    "membershipId" TEXT,
    "isIndependent" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "role_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "patient_profiles" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "healthId" TEXT NOT NULL,
    "countryCode" VARCHAR(2) NOT NULL,
    "dataRegion" TEXT NOT NULL DEFAULT 'UAE',
    "biologicalSex" TEXT,
    "anatomyPreference" TEXT,
    "bloodGroup" TEXT,
    "emergencyContactPreference" "EmergencyContactPreference" NOT NULL DEFAULT 'REGISTERED_CONTACTS',
    "retentionExemptHold" BOOLEAN NOT NULL DEFAULT false,
    "anonymisedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "patient_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "emergency_contacts" (
    "id" TEXT NOT NULL,
    "patientProfileId" TEXT NOT NULL,
    "contactName" TEXT NOT NULL,
    "relationship" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "notifyOnSos" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "emergency_contacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "caregiver_relationships" (
    "id" TEXT NOT NULL,
    "patientProfileId" TEXT NOT NULL,
    "caregiverUserId" TEXT NOT NULL,
    "relationship" TEXT NOT NULL,
    "canApproveRefill" BOOLEAN NOT NULL DEFAULT false,
    "canTriggerSos" BOOLEAN NOT NULL DEFAULT true,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "caregiver_relationships_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "consent_records" (
    "id" TEXT NOT NULL,
    "patientProfileId" TEXT NOT NULL,
    "granteeUserId" TEXT NOT NULL,
    "scopeType" "ConsentScopeType" NOT NULL,
    "status" "ConsentStatus" NOT NULL DEFAULT 'ACTIVE',
    "grantedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "revocationReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "consent_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "health_concerns" (
    "id" TEXT NOT NULL,
    "patientProfileId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "primaryBodyZone" TEXT NOT NULL,
    "priority" "ConcernPriority" NOT NULL DEFAULT 'MEDIUM',
    "status" "ConcernLifecycleStatus" NOT NULL DEFAULT 'OPEN',
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "closedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "health_concerns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "symptom_records" (
    "id" TEXT NOT NULL,
    "patientProfileId" TEXT NOT NULL,
    "healthConcernId" TEXT NOT NULL,
    "bodyZone" TEXT NOT NULL,
    "painType" TEXT NOT NULL,
    "severity" "ConcernPriority" NOT NULL,
    "durationLabel" TEXT NOT NULL,
    "answersJson" JSONB NOT NULL,
    "notes" TEXT,
    "sourceType" "RecordSourceType" NOT NULL DEFAULT 'PATIENT_REPORTED',
    "verificationStatus" "ClinicalVerificationStatus" NOT NULL DEFAULT 'UNVERIFIED',
    "currentVersion" INTEGER NOT NULL DEFAULT 1,
    "isCorrected" BOOLEAN NOT NULL DEFAULT false,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "symptom_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "symptom_record_revisions" (
    "id" TEXT NOT NULL,
    "symptomRecordId" TEXT NOT NULL,
    "versionNo" INTEGER NOT NULL,
    "editedByUserId" TEXT NOT NULL,
    "changeReason" TEXT NOT NULL,
    "snapshotJson" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "symptom_record_revisions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "daily_check_ins" (
    "id" TEXT NOT NULL,
    "patientProfileId" TEXT NOT NULL,
    "windowId" TEXT NOT NULL,
    "symptomCodes" TEXT[],
    "bodyZones" TEXT[],
    "severity" TEXT NOT NULL,
    "foodNotes" TEXT,
    "selfResolvedNote" TEXT,
    "sourceType" "RecordSourceType" NOT NULL DEFAULT 'PATIENT_REPORTED',
    "checkInDate" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "daily_check_ins_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "allergies" (
    "id" TEXT NOT NULL,
    "patientProfileId" TEXT NOT NULL,
    "kind" "AllergyKind" NOT NULL,
    "allergenName" TEXT NOT NULL,
    "severity" "AllergySeverity" NOT NULL DEFAULT 'MODERATE',
    "reactionNote" TEXT NOT NULL,
    "stillExposed" BOOLEAN NOT NULL DEFAULT false,
    "sourceType" "RecordSourceType" NOT NULL DEFAULT 'PATIENT_REPORTED',
    "verificationStatus" "ClinicalVerificationStatus" NOT NULL DEFAULT 'UNVERIFIED',
    "verifiedByUserId" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "allergies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "medical_history_entries" (
    "id" TEXT NOT NULL,
    "patientProfileId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "conditionTitle" TEXT NOT NULL,
    "onsetYear" INTEGER,
    "isOngoing" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "sourceType" "RecordSourceType" NOT NULL DEFAULT 'PATIENT_REPORTED',
    "verificationStatus" "ClinicalVerificationStatus" NOT NULL DEFAULT 'UNVERIFIED',
    "verifiedByUserId" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "medical_history_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vital_sign_records" (
    "id" TEXT NOT NULL,
    "patientProfileId" TEXT NOT NULL,
    "metricCode" TEXT NOT NULL,
    "valueNumeric" DOUBLE PRECISION NOT NULL,
    "unit" TEXT NOT NULL,
    "measuredAt" TIMESTAMP(3) NOT NULL,
    "sourceType" "RecordSourceType" NOT NULL DEFAULT 'PATIENT_REPORTED',
    "verificationStatus" "ClinicalVerificationStatus" NOT NULL DEFAULT 'UNVERIFIED',
    "verifiedByUserId" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "vital_sign_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "procedure_and_surgery_records" (
    "id" TEXT NOT NULL,
    "patientProfileId" TEXT NOT NULL,
    "procedureName" TEXT NOT NULL,
    "performedDate" TIMESTAMP(3),
    "facilitySummary" TEXT,
    "outcomeNote" TEXT,
    "sourceType" "RecordSourceType" NOT NULL DEFAULT 'PATIENT_REPORTED',
    "verificationStatus" "ClinicalVerificationStatus" NOT NULL DEFAULT 'UNVERIFIED',
    "verifiedByUserId" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "procedure_and_surgery_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "medication_history_entries" (
    "id" TEXT NOT NULL,
    "patientProfileId" TEXT NOT NULL,
    "medicationName" TEXT NOT NULL,
    "dosageLabel" TEXT,
    "startedAt" TIMESTAMP(3),
    "endedAt" TIMESTAMP(3),
    "isCurrent" BOOLEAN NOT NULL DEFAULT true,
    "sourceType" "RecordSourceType" NOT NULL DEFAULT 'PATIENT_REPORTED',
    "verificationStatus" "ClinicalVerificationStatus" NOT NULL DEFAULT 'UNVERIFIED',
    "verifiedByUserId" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "medication_history_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "consultations" (
    "id" TEXT NOT NULL,
    "patientProfileId" TEXT NOT NULL,
    "clinicianUserId" TEXT NOT NULL,
    "organisationId" TEXT,
    "consultationMode" TEXT NOT NULL DEFAULT 'IN_PERSON',
    "clinicalNotes" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL,
    "endedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "consultations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "consultation_concern_links" (
    "consultationId" TEXT NOT NULL,
    "healthConcernId" TEXT NOT NULL,

    CONSTRAINT "consultation_concern_links_pkey" PRIMARY KEY ("consultationId","healthConcernId")
);

-- CreateTable
CREATE TABLE "diagnoses" (
    "id" TEXT NOT NULL,
    "consultationId" TEXT NOT NULL,
    "icdCode" TEXT,
    "diagnosisTitle" TEXT NOT NULL,
    "clinicalRationale" TEXT,
    "sourceType" "RecordSourceType" NOT NULL DEFAULT 'CLINICIAN_VERIFIED',
    "verificationStatus" "ClinicalVerificationStatus" NOT NULL DEFAULT 'CLINICIAN_VERIFIED',
    "verifiedByUserId" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "diagnoses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "investigation_orders" (
    "id" TEXT NOT NULL,
    "patientProfileId" TEXT NOT NULL,
    "consultationId" TEXT NOT NULL,
    "orderTitle" TEXT NOT NULL,
    "status" "InvestigationStatus" NOT NULL DEFAULT 'ORDERED',
    "orderedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "investigation_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lab_results" (
    "id" TEXT NOT NULL,
    "investigationOrderId" TEXT NOT NULL,
    "resultSummary" TEXT NOT NULL,
    "metricsJson" JSONB NOT NULL,
    "sourceType" "RecordSourceType" NOT NULL DEFAULT 'DOCUMENT_EXTRACTED',
    "verificationStatus" "ClinicalVerificationStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
    "verifiedByUserId" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "reportedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lab_results_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "treatment_plans" (
    "id" TEXT NOT NULL,
    "patientProfileId" TEXT NOT NULL,
    "consultationId" TEXT NOT NULL,
    "healthConcernId" TEXT NOT NULL,
    "planSummary" TEXT NOT NULL,
    "status" "TreatmentPlanStatus" NOT NULL DEFAULT 'ACTIVE',
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "targetReviewAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "treatment_plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "treatment_change_logs" (
    "id" TEXT NOT NULL,
    "treatmentPlanId" TEXT NOT NULL,
    "changedByUserId" TEXT NOT NULL,
    "changeReason" TEXT NOT NULL,
    "previousSummary" TEXT,
    "newSummary" TEXT NOT NULL,
    "changedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "treatment_change_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "prescriptions" (
    "id" TEXT NOT NULL,
    "patientProfileId" TEXT NOT NULL,
    "treatmentPlanId" TEXT NOT NULL,
    "signedByUserId" TEXT NOT NULL,
    "medicineName" TEXT NOT NULL,
    "dosageSchedule" TEXT NOT NULL,
    "courseDays" INTEGER NOT NULL,
    "countryCode" VARCHAR(2) NOT NULL,
    "status" "PrescriptionStatus" NOT NULL DEFAULT 'ISSUED_SIGNED',
    "issuedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "prescriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pharmacy_fulfilments" (
    "id" TEXT NOT NULL,
    "prescriptionId" TEXT NOT NULL,
    "pharmacyOrganisationId" TEXT,
    "status" "PharmacyFulfilmentStatus" NOT NULL DEFAULT 'QUEUED',
    "batchNumber" TEXT,
    "refillDueAt" TIMESTAMP(3),
    "externalCourierRef" TEXT,
    "allergyConflictFlag" TEXT,
    "dispatchedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pharmacy_fulfilments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "patient_recovery_reports" (
    "id" TEXT NOT NULL,
    "patientProfileId" TEXT NOT NULL,
    "treatmentPlanId" TEXT NOT NULL,
    "recoveryStatus" "PatientRecoveryStatus" NOT NULL,
    "sideEffectsNote" TEXT,
    "patientNotes" TEXT,
    "sourceType" "RecordSourceType" NOT NULL DEFAULT 'PATIENT_REPORTED',
    "reportedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "patient_recovery_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "clinical_outcome_assessments" (
    "id" TEXT NOT NULL,
    "patientProfileId" TEXT NOT NULL,
    "treatmentPlanId" TEXT NOT NULL,
    "clinicianUserId" TEXT NOT NULL,
    "outcomeStatus" "ClinicalOutcomeStatus" NOT NULL,
    "clinicalNotes" TEXT,
    "sourceType" "RecordSourceType" NOT NULL DEFAULT 'CLINICIAN_VERIFIED',
    "verificationStatus" "ClinicalVerificationStatus" NOT NULL DEFAULT 'CLINICIAN_VERIFIED',
    "assessedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "clinical_outcome_assessments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "follow_up_records" (
    "id" TEXT NOT NULL,
    "patientProfileId" TEXT NOT NULL,
    "treatmentPlanId" TEXT NOT NULL,
    "recordedByUserId" TEXT NOT NULL,
    "followUpSummary" TEXT NOT NULL,
    "escalationNeeded" BOOLEAN NOT NULL DEFAULT false,
    "scheduledFor" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "follow_up_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wellness_referrals" (
    "id" TEXT NOT NULL,
    "patientProfileId" TEXT NOT NULL,
    "treatmentPlanId" TEXT,
    "category" TEXT NOT NULL,
    "referralReason" TEXT NOT NULL,
    "status" "WellnessReferralStatus" NOT NULL DEFAULT 'REFERRED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wellness_referrals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "patient_sos_events" (
    "id" TEXT NOT NULL,
    "patientProfileId" TEXT NOT NULL,
    "dispatchMode" "EmergencyDispatchMode" NOT NULL DEFAULT 'STANDARD_ALERT_WITH_CALL_PROMPT',
    "status" "SosEventStatus" NOT NULL DEFAULT 'SOS_ALERT',
    "locationSummary" TEXT,
    "triggeredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),

    CONSTRAINT "patient_sos_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "caregiver_sos_events" (
    "id" TEXT NOT NULL,
    "patientProfileId" TEXT NOT NULL,
    "caregiverUserId" TEXT NOT NULL,
    "verificationMethod" TEXT NOT NULL,
    "incapacityReason" TEXT NOT NULL,
    "dispatchMode" "EmergencyDispatchMode" NOT NULL DEFAULT 'INCAPACITATED_CARER_ALERT',
    "status" "SosEventStatus" NOT NULL DEFAULT 'SOS_ALERT',
    "triggeredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),

    CONSTRAINT "caregiver_sos_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "emergency_contact_notifications" (
    "id" TEXT NOT NULL,
    "patientSosEventId" TEXT NOT NULL,
    "emergencyContactId" TEXT NOT NULL,
    "deliveryStatus" TEXT NOT NULL DEFAULT 'QUEUED',
    "suppressedReason" TEXT,
    "notifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "emergency_contact_notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mobility_dispatch_orders" (
    "id" TEXT NOT NULL,
    "patientSosEventId" TEXT,
    "patientProfileId" TEXT NOT NULL,
    "mobilityOrganisationId" TEXT,
    "serviceType" "MobilityServiceType" NOT NULL,
    "countryCode" VARCHAR(2) NOT NULL,
    "pickupSummary" TEXT NOT NULL,
    "destinationSummary" TEXT NOT NULL,
    "status" "MobilityDispatchStatus" NOT NULL DEFAULT 'REQUESTED',
    "externalPartnerRef" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mobility_dispatch_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public_emergency_service_handoffs" (
    "id" TEXT NOT NULL,
    "patientSosEventId" TEXT NOT NULL,
    "statutoryNumber" TEXT NOT NULL,
    "promptDisplayedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userConfirmedDialed" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "public_emergency_service_handoffs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "emergency_access_events" (
    "id" TEXT NOT NULL,
    "patientProfileId" TEXT NOT NULL,
    "clinicianUserId" TEXT NOT NULL,
    "organisationId" TEXT,
    "patientSosEventId" TEXT,
    "mode" "BreakGlassMode" NOT NULL,
    "encounterAttestationRef" TEXT,
    "identityVerificationMethod" TEXT NOT NULL,
    "justification" TEXT NOT NULL,
    "safetyNotificationSuppressedReason" TEXT,
    "complianceReviewStatus" TEXT NOT NULL DEFAULT 'PENDING_REVIEW',
    "grantedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),

    CONSTRAINT "emergency_access_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "medical_documents" (
    "id" TEXT NOT NULL,
    "patientProfileId" TEXT NOT NULL,
    "category" "RecordCategory" NOT NULL,
    "title" TEXT NOT NULL,
    "currentVersion" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "medical_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "medical_document_versions" (
    "id" TEXT NOT NULL,
    "medicalDocumentId" TEXT NOT NULL,
    "versionNo" INTEGER NOT NULL,
    "sha256Checksum" TEXT NOT NULL,
    "mimeTypeDeclared" TEXT NOT NULL,
    "mimeTypeDetected" TEXT,
    "scanStatus" "DocumentScanStatus" NOT NULL DEFAULT 'PENDING_UPLOAD',
    "quarantineObjectKey" TEXT NOT NULL,
    "vaultObjectKey" TEXT,
    "uploadedByUserId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "medical_document_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "country_policy_configs" (
    "id" TEXT NOT NULL,
    "countryCode" VARCHAR(2) NOT NULL,
    "assignedDataRegion" TEXT NOT NULL,
    "statutoryEmergencyNumber" TEXT NOT NULL,
    "minClinicalRetentionYears" INTEGER NOT NULL DEFAULT 10,
    "technicallyCapableJson" JSONB NOT NULL,
    "legallyApprovedJson" JSONB NOT NULL,
    "legalApprovalRef" TEXT,
    "enabledInProduction" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "country_policy_configs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "privacy_requests" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "patientProfileId" TEXT,
    "countryCode" VARCHAR(2) NOT NULL,
    "requestType" "PrivacyRequestType" NOT NULL,
    "status" "PrivacyRequestStatus" NOT NULL DEFAULT 'SUBMITTED',
    "retentionExemptHold" BOOLEAN NOT NULL DEFAULT false,
    "holdReason" TEXT,
    "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "privacy_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "government_schemes" (
    "id" TEXT NOT NULL,
    "countryCode" VARCHAR(2) NOT NULL,
    "schemeName" TEXT NOT NULL,
    "regionLabel" TEXT NOT NULL,
    "eligibilitySummary" TEXT NOT NULL,
    "benefitsSummary" TEXT NOT NULL,
    "enrollmentWindow" TEXT NOT NULL,
    "officialDomain" TEXT NOT NULL,
    "officialSourceUrl" TEXT NOT NULL,
    "reviewStatus" "SchemeReviewStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
    "reviewedByUserId" TEXT,
    "lastVerifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "government_schemes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "billing_accounts" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "status" "BillingStatus" NOT NULL DEFAULT 'FREE_LAUNCH',
    "planCode" TEXT NOT NULL DEFAULT 'GLOBAL_FREE_LAUNCH',
    "externalCustomer" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "billing_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "appointments" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "facilityName" TEXT NOT NULL,
    "clinician" TEXT,
    "countryCode" VARCHAR(2) NOT NULL,
    "scheduledFor" TIMESTAMP(3) NOT NULL,
    "status" "AppointmentStatus" NOT NULL DEFAULT 'REQUESTED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "appointments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification_outbox" (
    "id" TEXT NOT NULL,
    "deduplicationKey" TEXT NOT NULL,
    "channel" TEXT NOT NULL,
    "eventType" TEXT NOT NULL,
    "recipientUserId" TEXT,
    "payloadJson" JSONB NOT NULL,
    "status" "OutboxStatus" NOT NULL DEFAULT 'PENDING',
    "attemptCount" INTEGER NOT NULL DEFAULT 0,
    "nextAttemptAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lockedByWorkerId" TEXT,
    "leaseExpiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "notification_outbox_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification_delivery_logs" (
    "id" TEXT NOT NULL,
    "outboxId" TEXT NOT NULL,
    "attemptNo" INTEGER NOT NULL,
    "providerName" TEXT NOT NULL,
    "externalRefId" TEXT,
    "acknowledgedAt" TIMESTAMP(3),
    "reconciliationStatus" "ReconciliationStatus" NOT NULL DEFAULT 'PENDING',
    "errorCode" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notification_delivery_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "device_push_tokens" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "device_push_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_records" (
    "id" TEXT NOT NULL,
    "actorUserId" TEXT,
    "assignmentId" TEXT,
    "organisationId" TEXT,
    "action" TEXT NOT NULL,
    "resourceType" TEXT NOT NULL,
    "resourceId" TEXT,
    "metadataJson" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_records_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_firebaseUid_key" ON "users"("firebaseUid");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_countryCode_idx" ON "users"("countryCode");

-- CreateIndex
CREATE INDEX "identity_verifications_userId_countryCode_idx" ON "identity_verifications"("userId", "countryCode");

-- CreateIndex
CREATE INDEX "organisations_countryCode_organisationType_idx" ON "organisations"("countryCode", "organisationType");

-- CreateIndex
CREATE INDEX "organisation_memberships_organisationId_status_idx" ON "organisation_memberships"("organisationId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "organisation_memberships_userId_organisationId_key" ON "organisation_memberships"("userId", "organisationId");

-- CreateIndex
CREATE UNIQUE INDEX "roles_code_key" ON "roles"("code");

-- CreateIndex
CREATE UNIQUE INDEX "permissions_code_key" ON "permissions"("code");

-- CreateIndex
CREATE INDEX "role_assignments_userId_isActive_idx" ON "role_assignments"("userId", "isActive");

-- CreateIndex
CREATE INDEX "role_assignments_organisationId_isActive_idx" ON "role_assignments"("organisationId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "patient_profiles_userId_key" ON "patient_profiles"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "patient_profiles_healthId_key" ON "patient_profiles"("healthId");

-- CreateIndex
CREATE INDEX "patient_profiles_countryCode_idx" ON "patient_profiles"("countryCode");

-- CreateIndex
CREATE INDEX "emergency_contacts_patientProfileId_idx" ON "emergency_contacts"("patientProfileId");

-- CreateIndex
CREATE INDEX "caregiver_relationships_caregiverUserId_isActive_idx" ON "caregiver_relationships"("caregiverUserId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "caregiver_relationships_patientProfileId_caregiverUserId_key" ON "caregiver_relationships"("patientProfileId", "caregiverUserId");

-- CreateIndex
CREATE INDEX "consent_records_patientProfileId_granteeUserId_status_idx" ON "consent_records"("patientProfileId", "granteeUserId", "status");

-- CreateIndex
CREATE INDEX "health_concerns_patientProfileId_status_idx" ON "health_concerns"("patientProfileId", "status");

-- CreateIndex
CREATE INDEX "symptom_records_patientProfileId_recordedAt_idx" ON "symptom_records"("patientProfileId", "recordedAt");

-- CreateIndex
CREATE INDEX "symptom_records_healthConcernId_idx" ON "symptom_records"("healthConcernId");

-- CreateIndex
CREATE UNIQUE INDEX "symptom_record_revisions_symptomRecordId_versionNo_key" ON "symptom_record_revisions"("symptomRecordId", "versionNo");

-- CreateIndex
CREATE INDEX "daily_check_ins_patientProfileId_checkInDate_idx" ON "daily_check_ins"("patientProfileId", "checkInDate");

-- CreateIndex
CREATE INDEX "allergies_patientProfileId_kind_idx" ON "allergies"("patientProfileId", "kind");

-- CreateIndex
CREATE INDEX "medical_history_entries_patientProfileId_category_idx" ON "medical_history_entries"("patientProfileId", "category");

-- CreateIndex
CREATE INDEX "vital_sign_records_patientProfileId_metricCode_measuredAt_idx" ON "vital_sign_records"("patientProfileId", "metricCode", "measuredAt");

-- CreateIndex
CREATE INDEX "procedure_and_surgery_records_patientProfileId_idx" ON "procedure_and_surgery_records"("patientProfileId");

-- CreateIndex
CREATE INDEX "medication_history_entries_patientProfileId_isCurrent_idx" ON "medication_history_entries"("patientProfileId", "isCurrent");

-- CreateIndex
CREATE INDEX "consultations_patientProfileId_startedAt_idx" ON "consultations"("patientProfileId", "startedAt");

-- CreateIndex
CREATE INDEX "consultations_clinicianUserId_startedAt_idx" ON "consultations"("clinicianUserId", "startedAt");

-- CreateIndex
CREATE INDEX "diagnoses_consultationId_idx" ON "diagnoses"("consultationId");

-- CreateIndex
CREATE INDEX "investigation_orders_patientProfileId_status_idx" ON "investigation_orders"("patientProfileId", "status");

-- CreateIndex
CREATE INDEX "lab_results_investigationOrderId_idx" ON "lab_results"("investigationOrderId");

-- CreateIndex
CREATE INDEX "treatment_plans_patientProfileId_status_idx" ON "treatment_plans"("patientProfileId", "status");

-- CreateIndex
CREATE INDEX "treatment_change_logs_treatmentPlanId_changedAt_idx" ON "treatment_change_logs"("treatmentPlanId", "changedAt");

-- CreateIndex
CREATE INDEX "prescriptions_patientProfileId_status_idx" ON "prescriptions"("patientProfileId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "pharmacy_fulfilments_prescriptionId_key" ON "pharmacy_fulfilments"("prescriptionId");

-- CreateIndex
CREATE INDEX "pharmacy_fulfilments_pharmacyOrganisationId_status_idx" ON "pharmacy_fulfilments"("pharmacyOrganisationId", "status");

-- CreateIndex
CREATE INDEX "patient_recovery_reports_patientProfileId_treatmentPlanId_idx" ON "patient_recovery_reports"("patientProfileId", "treatmentPlanId");

-- CreateIndex
CREATE INDEX "clinical_outcome_assessments_patientProfileId_treatmentPlan_idx" ON "clinical_outcome_assessments"("patientProfileId", "treatmentPlanId");

-- CreateIndex
CREATE INDEX "follow_up_records_patientProfileId_escalationNeeded_idx" ON "follow_up_records"("patientProfileId", "escalationNeeded");

-- CreateIndex
CREATE INDEX "wellness_referrals_patientProfileId_status_idx" ON "wellness_referrals"("patientProfileId", "status");

-- CreateIndex
CREATE INDEX "patient_sos_events_patientProfileId_status_idx" ON "patient_sos_events"("patientProfileId", "status");

-- CreateIndex
CREATE INDEX "caregiver_sos_events_patientProfileId_status_idx" ON "caregiver_sos_events"("patientProfileId", "status");

-- CreateIndex
CREATE INDEX "emergency_contact_notifications_patientSosEventId_idx" ON "emergency_contact_notifications"("patientSosEventId");

-- CreateIndex
CREATE UNIQUE INDEX "mobility_dispatch_orders_patientSosEventId_key" ON "mobility_dispatch_orders"("patientSosEventId");

-- CreateIndex
CREATE INDEX "mobility_dispatch_orders_mobilityOrganisationId_status_idx" ON "mobility_dispatch_orders"("mobilityOrganisationId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "public_emergency_service_handoffs_patientSosEventId_key" ON "public_emergency_service_handoffs"("patientSosEventId");

-- CreateIndex
CREATE INDEX "emergency_access_events_patientProfileId_expiresAt_idx" ON "emergency_access_events"("patientProfileId", "expiresAt");

-- CreateIndex
CREATE INDEX "emergency_access_events_clinicianUserId_grantedAt_idx" ON "emergency_access_events"("clinicianUserId", "grantedAt");

-- CreateIndex
CREATE INDEX "medical_documents_patientProfileId_category_idx" ON "medical_documents"("patientProfileId", "category");

-- CreateIndex
CREATE INDEX "medical_document_versions_scanStatus_idx" ON "medical_document_versions"("scanStatus");

-- CreateIndex
CREATE UNIQUE INDEX "medical_document_versions_medicalDocumentId_versionNo_key" ON "medical_document_versions"("medicalDocumentId", "versionNo");

-- CreateIndex
CREATE UNIQUE INDEX "country_policy_configs_countryCode_key" ON "country_policy_configs"("countryCode");

-- CreateIndex
CREATE INDEX "privacy_requests_userId_status_idx" ON "privacy_requests"("userId", "status");

-- CreateIndex
CREATE INDEX "government_schemes_countryCode_reviewStatus_idx" ON "government_schemes"("countryCode", "reviewStatus");

-- CreateIndex
CREATE UNIQUE INDEX "billing_accounts_userId_key" ON "billing_accounts"("userId");

-- CreateIndex
CREATE INDEX "appointments_userId_scheduledFor_idx" ON "appointments"("userId", "scheduledFor");

-- CreateIndex
CREATE UNIQUE INDEX "notification_outbox_deduplicationKey_key" ON "notification_outbox"("deduplicationKey");

-- CreateIndex
CREATE INDEX "notification_outbox_status_nextAttemptAt_idx" ON "notification_outbox"("status", "nextAttemptAt");

-- CreateIndex
CREATE INDEX "notification_outbox_leaseExpiresAt_idx" ON "notification_outbox"("leaseExpiresAt");

-- CreateIndex
CREATE INDEX "notification_delivery_logs_outboxId_idx" ON "notification_delivery_logs"("outboxId");

-- CreateIndex
CREATE UNIQUE INDEX "device_push_tokens_tokenHash_key" ON "device_push_tokens"("tokenHash");

-- CreateIndex
CREATE INDEX "device_push_tokens_userId_isActive_idx" ON "device_push_tokens"("userId", "isActive");

-- CreateIndex
CREATE INDEX "audit_records_actorUserId_createdAt_idx" ON "audit_records"("actorUserId", "createdAt");

-- CreateIndex
CREATE INDEX "audit_records_resourceType_resourceId_idx" ON "audit_records"("resourceType", "resourceId");

-- AddForeignKey
ALTER TABLE "identity_verifications" ADD CONSTRAINT "identity_verifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organisation_memberships" ADD CONSTRAINT "organisation_memberships_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organisation_memberships" ADD CONSTRAINT "organisation_memberships_organisationId_fkey" FOREIGN KEY ("organisationId") REFERENCES "organisations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_permissionId_fkey" FOREIGN KEY ("permissionId") REFERENCES "permissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_assignments" ADD CONSTRAINT "role_assignments_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_assignments" ADD CONSTRAINT "role_assignments_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_assignments" ADD CONSTRAINT "role_assignments_organisationId_fkey" FOREIGN KEY ("organisationId") REFERENCES "organisations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_assignments" ADD CONSTRAINT "role_assignments_membershipId_fkey" FOREIGN KEY ("membershipId") REFERENCES "organisation_memberships"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patient_profiles" ADD CONSTRAINT "patient_profiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "emergency_contacts" ADD CONSTRAINT "emergency_contacts_patientProfileId_fkey" FOREIGN KEY ("patientProfileId") REFERENCES "patient_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "caregiver_relationships" ADD CONSTRAINT "caregiver_relationships_patientProfileId_fkey" FOREIGN KEY ("patientProfileId") REFERENCES "patient_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "caregiver_relationships" ADD CONSTRAINT "caregiver_relationships_caregiverUserId_fkey" FOREIGN KEY ("caregiverUserId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consent_records" ADD CONSTRAINT "consent_records_patientProfileId_fkey" FOREIGN KEY ("patientProfileId") REFERENCES "patient_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consent_records" ADD CONSTRAINT "consent_records_granteeUserId_fkey" FOREIGN KEY ("granteeUserId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "health_concerns" ADD CONSTRAINT "health_concerns_patientProfileId_fkey" FOREIGN KEY ("patientProfileId") REFERENCES "patient_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "symptom_records" ADD CONSTRAINT "symptom_records_patientProfileId_fkey" FOREIGN KEY ("patientProfileId") REFERENCES "patient_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "symptom_records" ADD CONSTRAINT "symptom_records_healthConcernId_fkey" FOREIGN KEY ("healthConcernId") REFERENCES "health_concerns"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "symptom_record_revisions" ADD CONSTRAINT "symptom_record_revisions_symptomRecordId_fkey" FOREIGN KEY ("symptomRecordId") REFERENCES "symptom_records"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_check_ins" ADD CONSTRAINT "daily_check_ins_patientProfileId_fkey" FOREIGN KEY ("patientProfileId") REFERENCES "patient_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "allergies" ADD CONSTRAINT "allergies_patientProfileId_fkey" FOREIGN KEY ("patientProfileId") REFERENCES "patient_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "allergies" ADD CONSTRAINT "allergies_verifiedByUserId_fkey" FOREIGN KEY ("verifiedByUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "medical_history_entries" ADD CONSTRAINT "medical_history_entries_patientProfileId_fkey" FOREIGN KEY ("patientProfileId") REFERENCES "patient_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "medical_history_entries" ADD CONSTRAINT "medical_history_entries_verifiedByUserId_fkey" FOREIGN KEY ("verifiedByUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vital_sign_records" ADD CONSTRAINT "vital_sign_records_patientProfileId_fkey" FOREIGN KEY ("patientProfileId") REFERENCES "patient_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vital_sign_records" ADD CONSTRAINT "vital_sign_records_verifiedByUserId_fkey" FOREIGN KEY ("verifiedByUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "procedure_and_surgery_records" ADD CONSTRAINT "procedure_and_surgery_records_patientProfileId_fkey" FOREIGN KEY ("patientProfileId") REFERENCES "patient_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "procedure_and_surgery_records" ADD CONSTRAINT "procedure_and_surgery_records_verifiedByUserId_fkey" FOREIGN KEY ("verifiedByUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "medication_history_entries" ADD CONSTRAINT "medication_history_entries_patientProfileId_fkey" FOREIGN KEY ("patientProfileId") REFERENCES "patient_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "medication_history_entries" ADD CONSTRAINT "medication_history_entries_verifiedByUserId_fkey" FOREIGN KEY ("verifiedByUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consultations" ADD CONSTRAINT "consultations_patientProfileId_fkey" FOREIGN KEY ("patientProfileId") REFERENCES "patient_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consultations" ADD CONSTRAINT "consultations_clinicianUserId_fkey" FOREIGN KEY ("clinicianUserId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consultations" ADD CONSTRAINT "consultations_organisationId_fkey" FOREIGN KEY ("organisationId") REFERENCES "organisations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consultation_concern_links" ADD CONSTRAINT "consultation_concern_links_consultationId_fkey" FOREIGN KEY ("consultationId") REFERENCES "consultations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consultation_concern_links" ADD CONSTRAINT "consultation_concern_links_healthConcernId_fkey" FOREIGN KEY ("healthConcernId") REFERENCES "health_concerns"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "diagnoses" ADD CONSTRAINT "diagnoses_consultationId_fkey" FOREIGN KEY ("consultationId") REFERENCES "consultations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "diagnoses" ADD CONSTRAINT "diagnoses_verifiedByUserId_fkey" FOREIGN KEY ("verifiedByUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "investigation_orders" ADD CONSTRAINT "investigation_orders_patientProfileId_fkey" FOREIGN KEY ("patientProfileId") REFERENCES "patient_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "investigation_orders" ADD CONSTRAINT "investigation_orders_consultationId_fkey" FOREIGN KEY ("consultationId") REFERENCES "consultations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_results" ADD CONSTRAINT "lab_results_investigationOrderId_fkey" FOREIGN KEY ("investigationOrderId") REFERENCES "investigation_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_results" ADD CONSTRAINT "lab_results_verifiedByUserId_fkey" FOREIGN KEY ("verifiedByUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "treatment_plans" ADD CONSTRAINT "treatment_plans_patientProfileId_fkey" FOREIGN KEY ("patientProfileId") REFERENCES "patient_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "treatment_plans" ADD CONSTRAINT "treatment_plans_consultationId_fkey" FOREIGN KEY ("consultationId") REFERENCES "consultations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "treatment_plans" ADD CONSTRAINT "treatment_plans_healthConcernId_fkey" FOREIGN KEY ("healthConcernId") REFERENCES "health_concerns"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "treatment_change_logs" ADD CONSTRAINT "treatment_change_logs_treatmentPlanId_fkey" FOREIGN KEY ("treatmentPlanId") REFERENCES "treatment_plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prescriptions" ADD CONSTRAINT "prescriptions_patientProfileId_fkey" FOREIGN KEY ("patientProfileId") REFERENCES "patient_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prescriptions" ADD CONSTRAINT "prescriptions_treatmentPlanId_fkey" FOREIGN KEY ("treatmentPlanId") REFERENCES "treatment_plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prescriptions" ADD CONSTRAINT "prescriptions_signedByUserId_fkey" FOREIGN KEY ("signedByUserId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pharmacy_fulfilments" ADD CONSTRAINT "pharmacy_fulfilments_prescriptionId_fkey" FOREIGN KEY ("prescriptionId") REFERENCES "prescriptions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pharmacy_fulfilments" ADD CONSTRAINT "pharmacy_fulfilments_pharmacyOrganisationId_fkey" FOREIGN KEY ("pharmacyOrganisationId") REFERENCES "organisations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patient_recovery_reports" ADD CONSTRAINT "patient_recovery_reports_patientProfileId_fkey" FOREIGN KEY ("patientProfileId") REFERENCES "patient_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patient_recovery_reports" ADD CONSTRAINT "patient_recovery_reports_treatmentPlanId_fkey" FOREIGN KEY ("treatmentPlanId") REFERENCES "treatment_plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clinical_outcome_assessments" ADD CONSTRAINT "clinical_outcome_assessments_patientProfileId_fkey" FOREIGN KEY ("patientProfileId") REFERENCES "patient_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clinical_outcome_assessments" ADD CONSTRAINT "clinical_outcome_assessments_treatmentPlanId_fkey" FOREIGN KEY ("treatmentPlanId") REFERENCES "treatment_plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clinical_outcome_assessments" ADD CONSTRAINT "clinical_outcome_assessments_clinicianUserId_fkey" FOREIGN KEY ("clinicianUserId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "follow_up_records" ADD CONSTRAINT "follow_up_records_patientProfileId_fkey" FOREIGN KEY ("patientProfileId") REFERENCES "patient_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "follow_up_records" ADD CONSTRAINT "follow_up_records_treatmentPlanId_fkey" FOREIGN KEY ("treatmentPlanId") REFERENCES "treatment_plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wellness_referrals" ADD CONSTRAINT "wellness_referrals_patientProfileId_fkey" FOREIGN KEY ("patientProfileId") REFERENCES "patient_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wellness_referrals" ADD CONSTRAINT "wellness_referrals_treatmentPlanId_fkey" FOREIGN KEY ("treatmentPlanId") REFERENCES "treatment_plans"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patient_sos_events" ADD CONSTRAINT "patient_sos_events_patientProfileId_fkey" FOREIGN KEY ("patientProfileId") REFERENCES "patient_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "caregiver_sos_events" ADD CONSTRAINT "caregiver_sos_events_patientProfileId_fkey" FOREIGN KEY ("patientProfileId") REFERENCES "patient_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "caregiver_sos_events" ADD CONSTRAINT "caregiver_sos_events_caregiverUserId_fkey" FOREIGN KEY ("caregiverUserId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "emergency_contact_notifications" ADD CONSTRAINT "emergency_contact_notifications_patientSosEventId_fkey" FOREIGN KEY ("patientSosEventId") REFERENCES "patient_sos_events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "emergency_contact_notifications" ADD CONSTRAINT "emergency_contact_notifications_emergencyContactId_fkey" FOREIGN KEY ("emergencyContactId") REFERENCES "emergency_contacts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mobility_dispatch_orders" ADD CONSTRAINT "mobility_dispatch_orders_patientSosEventId_fkey" FOREIGN KEY ("patientSosEventId") REFERENCES "patient_sos_events"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mobility_dispatch_orders" ADD CONSTRAINT "mobility_dispatch_orders_mobilityOrganisationId_fkey" FOREIGN KEY ("mobilityOrganisationId") REFERENCES "organisations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public_emergency_service_handoffs" ADD CONSTRAINT "public_emergency_service_handoffs_patientSosEventId_fkey" FOREIGN KEY ("patientSosEventId") REFERENCES "patient_sos_events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "emergency_access_events" ADD CONSTRAINT "emergency_access_events_patientProfileId_fkey" FOREIGN KEY ("patientProfileId") REFERENCES "patient_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "emergency_access_events" ADD CONSTRAINT "emergency_access_events_clinicianUserId_fkey" FOREIGN KEY ("clinicianUserId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "emergency_access_events" ADD CONSTRAINT "emergency_access_events_organisationId_fkey" FOREIGN KEY ("organisationId") REFERENCES "organisations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "emergency_access_events" ADD CONSTRAINT "emergency_access_events_patientSosEventId_fkey" FOREIGN KEY ("patientSosEventId") REFERENCES "patient_sos_events"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "medical_documents" ADD CONSTRAINT "medical_documents_patientProfileId_fkey" FOREIGN KEY ("patientProfileId") REFERENCES "patient_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "medical_document_versions" ADD CONSTRAINT "medical_document_versions_medicalDocumentId_fkey" FOREIGN KEY ("medicalDocumentId") REFERENCES "medical_documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "privacy_requests" ADD CONSTRAINT "privacy_requests_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "privacy_requests" ADD CONSTRAINT "privacy_requests_patientProfileId_fkey" FOREIGN KEY ("patientProfileId") REFERENCES "patient_profiles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "billing_accounts" ADD CONSTRAINT "billing_accounts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_delivery_logs" ADD CONSTRAINT "notification_delivery_logs_outboxId_fkey" FOREIGN KEY ("outboxId") REFERENCES "notification_outbox"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "device_push_tokens" ADD CONSTRAINT "device_push_tokens_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_records" ADD CONSTRAINT "audit_records_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- Append-only AuditRecord database protection:
-- Blocks UPDATE, DELETE (row-level) and TRUNCATE (statement-level) via triggers,
-- and revokes mutating table privileges from runtime role finlay_app.
-- Note: Database/table owner (finlay_migrator) and superuser remain a privileged administrative boundary.
CREATE OR REPLACE FUNCTION prevent_audit_record_mutation()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'audit_records is append-only: % operations are prohibited', TG_OP
    USING ERRCODE = '55000';
END;
$$;

CREATE TRIGGER trg_audit_records_no_update_delete
  BEFORE UPDATE OR DELETE ON "audit_records"
  FOR EACH ROW
  EXECUTE FUNCTION prevent_audit_record_mutation();

CREATE TRIGGER trg_audit_records_no_truncate
  BEFORE TRUNCATE ON "audit_records"
  FOR EACH STATEMENT
  EXECUTE FUNCTION prevent_audit_record_mutation();

REVOKE ALL ON TABLE "audit_records" FROM PUBLIC;
REVOKE UPDATE, DELETE, TRUNCATE ON TABLE "audit_records" FROM finlay_app;
GRANT SELECT, INSERT ON TABLE "audit_records" TO finlay_app;
