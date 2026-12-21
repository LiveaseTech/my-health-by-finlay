import type { CanonicalRole } from './roles';

export const RECORD_SOURCE_TYPES = [
  'PATIENT_REPORTED',
  'DOCUMENT_EXTRACTED',
  'SYSTEM_GENERATED',
  'CLINICIAN_VERIFIED',
] as const;

export type RecordSourceType = (typeof RECORD_SOURCE_TYPES)[number];

export const CLINICAL_VERIFICATION_STATUSES = [
  'UNVERIFIED',
  'PENDING_REVIEW',
  'CLINICIAN_VERIFIED',
  'DISPUTED',
  'CORRECTED',
] as const;

export type ClinicalVerificationStatus =
  (typeof CLINICAL_VERIFICATION_STATUSES)[number];

/**
 * Patient-reported recovery states deliberately exclude "CURED".
 * Clinical cure/remission confirmation requires ClinicalOutcomeAssessment by a clinician.
 */
export const PATIENT_RECOVERY_STATUSES = [
  'IMPROVING',
  'NO_IMPROVEMENT',
  'WORSENING',
  'SIDE_EFFECTS_REPORTED',
  'RECURRENCE_SUSPECTED',
  'SYMPTOMS_RESOLVED_SELF_REPORTED',
] as const;

export type PatientRecoveryStatus = (typeof PATIENT_RECOVERY_STATUSES)[number];

export const CLINICAL_OUTCOME_STATUSES = [
  'UNDER_TREATMENT',
  'CLINICALLY_IMPROVING',
  'TREATMENT_MODIFIED',
  'CLINICALLY_RESOLVED',
  'CHRONIC_MANAGED',
  'REFERRED_SPECIALIST',
  'REQUIRES_EMERGENCY_CARE',
] as const;

export type ClinicalOutcomeStatus = (typeof CLINICAL_OUTCOME_STATUSES)[number];

export const EMERGENCY_DISPATCH_MODES = [
  'STANDARD_ALERT_WITH_CALL_PROMPT',
  'DISCREET_SILENT_ALERT',
  'INCAPACITATED_CARER_ALERT',
] as const;

export type EmergencyDispatchMode = (typeof EMERGENCY_DISPATCH_MODES)[number];

export const BREAK_GLASS_MODES = [
  'APP_SOS_TRIGGERED',
  'CLINICAL_EMERGENCY_NO_SOS',
] as const;

export type BreakGlassMode = (typeof BREAK_GLASS_MODES)[number];

export const BREAK_GLASS_ELIGIBLE_ROLES: readonly CanonicalRole[] = [
  'CLINICIAN',
  'INDEPENDENT_PRACTITIONER',
] as const;

export const EMERGENCY_CONTACT_PREFERENCES = [
  'REGISTERED_CONTACTS',
  'LIVING_ALONE_ADD_LATER',
  'PRIMARY_CLINIC_ONLY',
  'STATUTORY_EMS_ONLY',
] as const;

export type EmergencyContactPreference =
  (typeof EMERGENCY_CONTACT_PREFERENCES)[number];

export const DOCUMENT_SCAN_STATUSES = [
  'PENDING_UPLOAD',
  'QUARANTINE_SCANNING',
  'CLEAN_VAULTED',
  'QUARANTINED_BLOCKED',
  'CHECKSUM_MISMATCH',
] as const;

export type DocumentScanStatus = (typeof DOCUMENT_SCAN_STATUSES)[number];
