export type PlatformUserRole =
  | 'SUPER_ADMIN'
  | 'OPS_ADMIN'
  | 'COMPLIANCE_ADMIN'
  | 'FINANCE_ADMIN'
  | 'SUPPORT_ADMIN'
  | 'CLINICIAN'
  | 'CLINICAL_ASSISTANT'
  | 'HOSPITAL_ADMIN'
  | 'PHARMACY_VENDOR'
  | 'MOBILITY_VENDOR'
  | 'WELLNESS_PROVIDER'
  | 'PATIENT'
  | 'FAMILY_CARER';

export type VerificationStatus = 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'REJECTED';

export type AuthLifecycleStatus =
  | 'initializing'
  | 'loading'
  | 'unauthenticated'
  | 'authenticated'
  | 'error';

export interface UserProfileRecord {
  uid: string;
  email: string;
  fullName: string;
  role: PlatformUserRole;
  countryCode: string;
  verificationStatus: VerificationStatus;
  workspaceIds?: string[];
}

export interface AuthSessionState {
  status: AuthLifecycleStatus;
  user: UserProfileRecord | null;
  isNewUserSession: boolean;
  firebaseConfigured: boolean;
  missingConfigKeys: string[];
  errorMessage: string | null;
  errorCategory: string | null;
  requiresReauth: boolean;
}
