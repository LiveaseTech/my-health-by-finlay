export const CANONICAL_ROLES = [
  'SUPER_ADMIN',
  'OPS_ADMIN',
  'COMPLIANCE_ADMIN',
  'FINANCE_ADMIN',
  'SUPPORT_ADMIN',
  'LEAD_ARCHITECT',
  'BACKEND_ENGINEER',
  'APP_ENGINEER',
  'DEVOPS_SRE',
  'CLINICIAN',
  'CLINICAL_ASSISTANT',
  'HOSPITAL_ADMIN',
  'PHARMACY_VENDOR',
  'MOBILITY_VENDOR',
  'WELLNESS_PROVIDER',
  'INDEPENDENT_PRACTITIONER',
  'PATIENT',
  'FAMILY_CARER',
] as const;

export type CanonicalRole = (typeof CANONICAL_ROLES)[number];

export type CanonicalRoleGroup =
  | 'ADMIN_CONTROL'
  | 'DEVELOPER_INFRA'
  | 'HEALTHCARE_PARTNER'
  | 'END_USER';

export const CANONICAL_PERMISSIONS = [
  'PATIENT_VAULT_READ_OWN',
  'PATIENT_VAULT_WRITE_OWN',
  'CAREGIVER_CONSENT_MANAGE',
  'CAREGIVER_DELEGATED_READ',
  'CAREGIVER_CHECKIN_SUBMIT',
  'CAREGIVER_APPOINTMENT_MANAGE',
  'CAREGIVER_MED_REMINDER_VIEW',
  'CAREGIVER_MOBILITY_REQUEST',
  'CAREGIVER_SOS_TRIGGER',
  'CLINICAL_CHART_READ',
  'CLINICAL_ASSESSMENT_WRITE',
  'CLINICAL_PRESCRIPTION_SIGN',
  'ASSISTANT_FOLLOWUP_DESK',
  'PHARMACY_RX_FULFIL',
  'PHARMACY_MEDICINE_ALLERGY_VIEW',
  'MOBILITY_DISPATCH_MANAGE',
  'WELLNESS_REFERRAL_MANAGE',
  'FACILITY_OPERATIONS_MANAGE',
  'EMERGENCY_BREAK_GLASS_INVOKE',
  'AUDIT_LOG_READ_METADATA',
  'GOVERNANCE_SCHEME_REVIEW',
  'FINANCE_LEDGER_MANAGE',
  'SUPPORT_TICKET_SCOPED_READ',
  'INFRA_TELEMETRY_READ',
] as const;

export type CanonicalPermission = (typeof CANONICAL_PERMISSIONS)[number];

export interface CanonicalRoleMetadata {
  role: CanonicalRole;
  group: CanonicalRoleGroup;
  title: string;
  responsibilities: string;
  dataAccessPolicy: string;
  defaultClinicalChartAccess: boolean;
  defaultPermissions: readonly CanonicalPermission[];
}

export const CANONICAL_ROLE_CATALOGUE: readonly CanonicalRoleMetadata[] = [
  {
    role: 'SUPER_ADMIN',
    group: 'ADMIN_CONTROL',
    title: 'Super Admin / Business Owner',
    responsibilities:
      'Platform governance, organisation onboarding approvals, feature policy flags, and compliance oversight.',
    dataAccessPolicy:
      'Zero automatic clinical chart access; audit metadata only unless explicitly emergency-consented.',
    defaultClinicalChartAccess: false,
    defaultPermissions: [
      'AUDIT_LOG_READ_METADATA',
      'GOVERNANCE_SCHEME_REVIEW',
      'FINANCE_LEDGER_MANAGE',
    ],
  },
  {
    role: 'OPS_ADMIN',
    group: 'ADMIN_CONTROL',
    title: 'Operations Manager',
    responsibilities:
      'Monitors operational SLAs across pharmacy queues, mobility handoffs, and outbox delivery alerts.',
    dataAccessPolicy:
      'Operational queue statuses only; zero clinical records.',
    defaultClinicalChartAccess: false,
    defaultPermissions: ['AUDIT_LOG_READ_METADATA'],
  },
  {
    role: 'COMPLIANCE_ADMIN',
    group: 'ADMIN_CONTROL',
    title: 'Compliance & Verification Officer',
    responsibilities:
      'Reviews clinician/partner credentials, break-glass post-event audits, privacy requests, and welfare schemes.',
    dataAccessPolicy:
      'Audit metadata, license verifications, and compliance queues only; zero unconsented raw clinical charts.',
    defaultClinicalChartAccess: false,
    defaultPermissions: ['AUDIT_LOG_READ_METADATA', 'GOVERNANCE_SCHEME_REVIEW'],
  },
  {
    role: 'FINANCE_ADMIN',
    group: 'ADMIN_CONTROL',
    title: 'Finance & Billing Admin',
    responsibilities:
      'Manages billing accounts, partner settlements, and country-policy payment readiness flags.',
    dataAccessPolicy: 'Financial ledger metadata only; zero clinical records.',
    defaultClinicalChartAccess: false,
    defaultPermissions: ['FINANCE_LEDGER_MANAGE'],
  },
  {
    role: 'SUPPORT_ADMIN',
    group: 'ADMIN_CONTROL',
    title: 'Customer Support Agent',
    responsibilities:
      'Assists users and partners with non-clinical account access, portal navigation, and status checks.',
    dataAccessPolicy:
      'Scoped masked account metadata only; every access is logged; zero clinical records.',
    defaultClinicalChartAccess: false,
    defaultPermissions: ['SUPPORT_TICKET_SCOPED_READ'],
  },
  {
    role: 'LEAD_ARCHITECT',
    group: 'DEVELOPER_INFRA',
    title: 'Lead Architect / Tech Lead',
    responsibilities:
      'Approves database schema migrations, security boundaries, and architecture gates.',
    dataAccessPolicy:
      'Development/staging synthetic fixtures only; zero production patient clinical access.',
    defaultClinicalChartAccess: false,
    defaultPermissions: ['INFRA_TELEMETRY_READ'],
  },
  {
    role: 'BACKEND_ENGINEER',
    group: 'DEVELOPER_INFRA',
    title: 'Backend & Security Engineer',
    responsibilities:
      'Builds NestJS modules, PostgreSQL/Prisma schemas, RBAC guards, and transactional outbox workers.',
    dataAccessPolicy:
      'Development/staging synthetic fixtures only; zero production clinical records.',
    defaultClinicalChartAccess: false,
    defaultPermissions: ['INFRA_TELEMETRY_READ'],
  },
  {
    role: 'APP_ENGINEER',
    group: 'DEVELOPER_INFRA',
    title: 'Mobile & Web Developer',
    responsibilities:
      'Builds Expo React Native mobile apps and Next.js five-portal web experiences.',
    dataAccessPolicy:
      'Staging synthetic APIs only; zero direct production database or clinical access.',
    defaultClinicalChartAccess: false,
    defaultPermissions: ['INFRA_TELEMETRY_READ'],
  },
  {
    role: 'DEVOPS_SRE',
    group: 'DEVELOPER_INFRA',
    title: 'DevOps / SRE Engineer',
    responsibilities:
      'Maintains regional PostgreSQL cells, encrypted backups, KMS rotation, and service reliability.',
    dataAccessPolicy:
      'Infrastructure telemetry only with PII-redacted logs; zero clinical chart access.',
    defaultClinicalChartAccess: false,
    defaultPermissions: ['INFRA_TELEMETRY_READ'],
  },
  {
    role: 'CLINICIAN',
    group: 'HEALTHCARE_PARTNER',
    title: 'Licensed Clinician / Family Doctor',
    responsibilities:
      'Conducts consultations, records diagnoses, orders investigations, signs prescriptions, and confirms clinical outcomes.',
    dataAccessPolicy:
      'Restricted strictly to consented patient assignments or controlled audited break-glass emergency encounters.',
    defaultClinicalChartAccess: true,
    defaultPermissions: [
      'CLINICAL_CHART_READ',
      'CLINICAL_ASSESSMENT_WRITE',
      'CLINICAL_PRESCRIPTION_SIGN',
      'EMERGENCY_BREAK_GLASS_INVOKE',
    ],
  },
  {
    role: 'CLINICAL_ASSISTANT',
    group: 'HEALTHCARE_PARTNER',
    title: 'Doctor Assistant / Nurse Coordinator',
    responsibilities:
      'Manages follow-up queues, vital-sign intake, and recovery check-ins without altering clinician diagnoses or prescriptions.',
    dataAccessPolicy:
      'Delegated clinic follow-up scope only; prohibited from signing prescriptions or overwriting clinical findings.',
    defaultClinicalChartAccess: true,
    defaultPermissions: ['CLINICAL_CHART_READ', 'ASSISTANT_FOLLOWUP_DESK'],
  },
  {
    role: 'HOSPITAL_ADMIN',
    group: 'HEALTHCARE_PARTNER',
    title: 'Clinic / Hospital Admin',
    responsibilities:
      'Manages organisation profile, clinician staffing memberships, appointment schedules, and emergency capability metadata.',
    dataAccessPolicy:
      'Organisation operations and scheduling metadata only; zero raw patient clinical notes.',
    defaultClinicalChartAccess: false,
    defaultPermissions: ['FACILITY_OPERATIONS_MANAGE'],
  },
  {
    role: 'PHARMACY_VENDOR',
    group: 'HEALTHCARE_PARTNER',
    title: 'Pharmacy & Supplement Vendor',
    responsibilities:
      'Verifies active prescriptions, checks medicine allergies only, and updates fulfilment/refill dispatch status.',
    dataAccessPolicy:
      'Scoped strictly to assigned prescriptions and kind=MEDICINE allergy flags; zero full medical charts or food allergies.',
    defaultClinicalChartAccess: false,
    defaultPermissions: ['PHARMACY_RX_FULFIL', 'PHARMACY_MEDICINE_ALLERGY_VIEW'],
  },
  {
    role: 'MOBILITY_VENDOR',
    group: 'HEALTHCARE_PARTNER',
    title: 'Mobility & Helpful-Hands Vendor',
    responsibilities:
      'Operates non-clinical wheelchair vehicles, clinic escorts, and helpful-hands assistance; updates logistics availability and arrival status. Does not dispatch ambulances or emergency medical services.',
    dataAccessPolicy:
      'Scoped strictly to pickup/destination logistics, neutral mobility tags, and dispatch state; zero medical PHI.',
    defaultClinicalChartAccess: false,
    defaultPermissions: ['MOBILITY_DISPATCH_MANAGE'],
  },
  {
    role: 'WELLNESS_PROVIDER',
    group: 'HEALTHCARE_PARTNER',
    title: 'Wellness, Psychology & Allied Provider',
    responsibilities:
      'Conducts physiotherapy, nutrition, fitness, or psychology referrals with safe clinician escalation.',
    dataAccessPolicy:
      'Scoped strictly to explicitly authorised referral information and patient-shared wellness summary context; zero default clinical-chart access.',
    defaultClinicalChartAccess: false,
    defaultPermissions: ['WELLNESS_REFERRAL_MANAGE'],
  },
  {
    role: 'INDEPENDENT_PRACTITIONER',
    group: 'HEALTHCARE_PARTNER',
    title: 'Independent Solo Practitioner',
    responsibilities:
      'Operates an independent solo practice holding combined practitioner authority without requiring a multi-staff hospital.',
    dataAccessPolicy:
      'Restricted strictly to explicitly consented patients or audited emergency encounters.',
    defaultClinicalChartAccess: true,
    defaultPermissions: [
      'CLINICAL_CHART_READ',
      'CLINICAL_ASSESSMENT_WRITE',
      'CLINICAL_PRESCRIPTION_SIGN',
      'EMERGENCY_BREAK_GLASS_INVOKE',
    ],
  },
  {
    role: 'PATIENT',
    group: 'END_USER',
    title: 'Patient / Citizen',
    responsibilities:
      'Owns personal health profile, multi-concern symptoms, check-ins, caregiver consent, recovery reports, and SOS triggers.',
    dataAccessPolicy:
      'Full ownership of own records, instant caregiver consent revocation, and transparent audit access.',
    defaultClinicalChartAccess: true,
    defaultPermissions: [
      'PATIENT_VAULT_READ_OWN',
      'PATIENT_VAULT_WRITE_OWN',
      'CAREGIVER_CONSENT_MANAGE',
    ],
  },
  {
    role: 'FAMILY_CARER',
    group: 'END_USER',
    title: 'Authorized Family Carer / Guardian',
    responsibilities:
      'Supports dependent check-ins, authorised appointments, medication reminder viewing, non-clinical mobility requests, and manual SOS triggers within active patient consent.',
    dataAccessPolicy:
      'Scoped strictly to active non-revoked ConsentRecord boundaries using dedicated delegated permissions; never reuses PATIENT_VAULT_READ_OWN; access fails closed immediately upon expiry or revocation.',
    defaultClinicalChartAccess: false,
    defaultPermissions: [
      'CAREGIVER_DELEGATED_READ',
      'CAREGIVER_CHECKIN_SUBMIT',
      'CAREGIVER_APPOINTMENT_MANAGE',
      'CAREGIVER_MED_REMINDER_VIEW',
      'CAREGIVER_MOBILITY_REQUEST',
      'CAREGIVER_SOS_TRIGGER',
    ],
  },
] as const;

export function hasDefaultClinicalAccess(role: CanonicalRole): boolean {
  const entry = CANONICAL_ROLE_CATALOGUE.find((item) => item.role === role);
  return entry ? entry.defaultClinicalChartAccess : false;
}
