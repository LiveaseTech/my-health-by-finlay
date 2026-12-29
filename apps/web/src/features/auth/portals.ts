import type { PlatformUserRole } from './types';

export type PortalId = 'patient' | 'clinician' | 'pharmacy' | 'mobility' | 'owner';

export interface UserPortalConfig {
  id: PortalId;
  title: string;
  subtitle: string;
  badgeLabel: string;
  localhostPort: number;
  localhostUrl: string;
  loginPath: string;
  destinationPath: string;
  allowedRoles: PlatformUserRole[];
  showInPublicDirectory: boolean;
}

const parsedBasePort = Number.parseInt(
  process.env.NEXT_PUBLIC_PORTAL_BASE_PORT ?? '3000',
  10,
);
const BASE_PORT =
  Number.isFinite(parsedBasePort) && parsedBasePort > 0 ? parsedBasePort : 3000;

export const USER_PORTALS: Record<PortalId, UserPortalConfig> = {
  patient: {
    id: 'patient',
    title: 'Patient & Family Carer Sign-In',
    subtitle:
      'Access personal health records, appointments, refill approvals, and government welfare schemes.',
    badgeLabel: 'Patient & Family Portal',
    localhostPort: BASE_PORT,
    localhostUrl: `http://localhost:${BASE_PORT}/login`,
    loginPath: '/login',
    destinationPath: '/dashboard',
    allowedRoles: ['PATIENT', 'FAMILY_CARER'],
    showInPublicDirectory: true,
  },
  clinician: {
    id: 'clinician',
    title: 'Doctor, Assistant & Wellness Sign-In',
    subtitle:
      'Manage consultations, assistant recovery follow-ups, wellness referrals, e-prescriptions, and emergency SOS links.',
    badgeLabel: 'Doctor, Assistant & Wellness Portal',
    localhostPort: BASE_PORT + 1,
    localhostUrl: `http://localhost:${BASE_PORT + 1}/partner/clinician/login`,
    loginPath: '/partner/clinician/login',
    destinationPath: '/partner/clinician',
    allowedRoles: [
      'CLINICIAN',
      'CLINICAL_ASSISTANT',
      'HOSPITAL_ADMIN',
      'WELLNESS_PROVIDER',
      'INDEPENDENT_PRACTITIONER',
    ],
    showInPublicDirectory: true,
  },
  pharmacy: {
    id: 'pharmacy',
    title: 'Pharmacy Partner Sign-In',
    subtitle:
      'Verify prescriptions, double-check medicine allergies, accept approved refills, and coordinate medicine delivery.',
    badgeLabel: 'Pharmacy Portal',
    localhostPort: BASE_PORT + 2,
    localhostUrl: `http://localhost:${BASE_PORT + 2}/partner/pharmacy/login`,
    loginPath: '/partner/pharmacy/login',
    destinationPath: '/partner/pharmacy',
    allowedRoles: ['PHARMACY_VENDOR'],
    showInPublicDirectory: true,
  },
  mobility: {
    id: 'mobility',
    title: 'Mobility & Helpful-Hands Sign-In',
    subtitle:
      'Operate wheelchair transportation, non-clinical patient transport assistance, care escorts, and Helpful Hands support. Does not dispatch ambulances.',
    badgeLabel: 'Mobility Dispatch Portal',
    localhostPort: BASE_PORT + 3,
    localhostUrl: `http://localhost:${BASE_PORT + 3}/partner/mobility/login`,
    loginPath: '/partner/mobility/login',
    destinationPath: '/partner/mobility',
    allowedRoles: ['MOBILITY_VENDOR'],
    showInPublicDirectory: true,
  },
  owner: {
    id: 'owner',
    title: 'Platform Admin Sign-In',
    subtitle:
      'Restricted administration link for Platform Admin roles (Super Admin, Operations, Compliance, Finance, and Support).',
    badgeLabel: 'Platform Admin Only',
    localhostPort: BASE_PORT + 4,
    localhostUrl: `http://localhost:${BASE_PORT + 4}/platform-admin/login`,
    loginPath: '/platform-admin/login',
    destinationPath: '/admin',
    allowedRoles: [
      'SUPER_ADMIN',
      'OPS_ADMIN',
      'COMPLIANCE_ADMIN',
      'FINANCE_ADMIN',
      'SUPPORT_ADMIN',
    ],
    showInPublicDirectory: false,
  },
};

export const PUBLIC_USER_PORTALS = Object.values(USER_PORTALS).filter(
  (portal) => portal.showInPublicDirectory,
);
