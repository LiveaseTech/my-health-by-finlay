import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PlatformRole } from '@prisma/client';

export const ROLES_METADATA_KEY = 'finlay_required_roles';

export const RequireRoles = (...roles: PlatformRole[]) =>
  SetMetadata(ROLES_METADATA_KEY, roles);

export type RoleGroup =
  | 'ADMIN_CONTROL'
  | 'DEVELOPER_INFRA'
  | 'HEALTHCARE_PARTNER'
  | 'END_USER';

export interface RoleDefinition {
  role: PlatformRole;
  group: RoleGroup;
  title: string;
  responsibilities: string;
  dataAccessPolicy: string;
}

export const PLATFORM_ROLES_REGISTRY: RoleDefinition[] = [
  {
    role: PlatformRole.SUPER_ADMIN,
    group: 'ADMIN_CONTROL',
    title: 'Super Admin / Business Owner',
    responsibilities:
      'Full system control, role assignments, feature flags, monetization & commission rules, compliance approvals.',
    dataAccessPolicy:
      'Full operational, billing, and AuditLog control; clinical vault files remain encrypted unless explicitly consented or audited.',
  },
  {
    role: PlatformRole.OPS_ADMIN,
    group: 'ADMIN_CONTROL',
    title: 'Operations Manager',
    responsibilities:
      'Monitors live pharmacy deliveries, refill queues, ambulance/mobility dispatches, and escalation SLAs.',
    dataAccessPolicy:
      'Operational order & dispatch statuses only; zero raw private medical payloads.',
  },
  {
    role: PlatformRole.COMPLIANCE_ADMIN,
    group: 'ADMIN_CONTROL',
    title: 'Compliance & Verification Officer',
    responsibilities:
      'Verifies partner licenses, reviews KYC audit trails, and approves/rejects auto-discovered Government Welfare Schemes.',
    dataAccessPolicy:
      'License records, official scheme URLs, and AuditLog; no unconsented personal charts.',
  },
  {
    role: PlatformRole.FINANCE_ADMIN,
    group: 'ADMIN_CONTROL',
    title: 'Finance & Billing Admin',
    responsibilities:
      'Manages subscription tiers, vendor commissions, settlements, invoices, and refunds.',
    dataAccessPolicy:
      'Financial ledger & payout data only; zero medical records.',
  },
  {
    role: PlatformRole.SUPPORT_ADMIN,
    group: 'ADMIN_CONTROL',
    title: 'Customer Support Agent',
    responsibilities:
      'Assists users/partners with account access, order tracking, and reminder resends.',
    dataAccessPolicy:
      'Scoped masked contact/order views; every lookup recorded in AuditLog.',
  },
  {
    role: PlatformRole.LEAD_ARCHITECT,
    group: 'DEVELOPER_INFRA',
    title: 'Lead Architect / Tech Lead',
    responsibilities:
      'Approves schema changes, security policies, encryption rotation, and release gates.',
    dataAccessPolicy:
      'Staging synthetic data; dual-approved audited break-glass policy for production maintenance.',
  },
  {
    role: PlatformRole.BACKEND_ENGINEER,
    group: 'DEVELOPER_INFRA',
    title: 'Backend & Security Engineer',
    responsibilities:
      'Builds NestJS APIs, Prisma schemas, RBAC guards, payment rails, and scheme discovery workers.',
    dataAccessPolicy:
      'Development/staging synthetic fixtures only; zero live user record copies.',
  },
  {
    role: PlatformRole.APP_ENGINEER,
    group: 'DEVELOPER_INFRA',
    title: 'Mobile & Web Developer',
    responsibilities:
      'Builds Expo React Native mobile app and Next.js partner/admin web portal.',
    dataAccessPolicy:
      'Staging APIs only; zero direct database access.',
  },
  {
    role: PlatformRole.DEVOPS_SRE,
    group: 'DEVELOPER_INFRA',
    title: 'DevOps / SRE Engineer',
    responsibilities:
      'Maintains PostgreSQL hosting, company-owned encrypted automated backups, KMS keys, and uptime.',
    dataAccessPolicy:
      'Infrastructure-only; company-owned encrypted snapshots with PII-redacted telemetry.',
  },
  {
    role: PlatformRole.CLINICIAN,
    group: 'HEALTHCARE_PARTNER',
    title: 'Family Doctor / Clinician',
    responsibilities:
      'Conducts consultations, manages prescriptions, and receives simultaneous refill & Emergency SOS alerts.',
    dataAccessPolicy:
      'Restricted strictly to assigned and patient-consented clinical profiles.',
  },
  {
    role: PlatformRole.CLINICAL_ASSISTANT,
    group: 'HEALTHCARE_PARTNER',
    title: 'Doctor Assistant / Nurse Coordinator',
    responsibilities:
      'Follows up on active prescription courses, collects patient recovery feedback, and schedules clinician re-reviews.',
    dataAccessPolicy:
      'Restricted strictly to assigned clinic workspace follow-up queues.',
  },
  {
    role: PlatformRole.HOSPITAL_ADMIN,
    group: 'HEALTHCARE_PARTNER',
    title: 'Clinic / Hospital Admin',
    responsibilities:
      'Manages facility details, onboarded clinicians, appointment slots, and clinic payouts.',
    dataAccessPolicy:
      'Scoped to own facility operations and appointments.',
  },
  {
    role: PlatformRole.PHARMACY_VENDOR,
    group: 'HEALTHCARE_PARTNER',
    title: 'Pharmacy & Supplement Vendor',
    responsibilities:
      'Manages catalog, verifies prescriptions, fulfills approved refills & delivery orders.',
    dataAccessPolicy:
      'Scoped to active verified pharmacy orders and delivery coordinates.',
  },
  {
    role: PlatformRole.MOBILITY_VENDOR,
    group: 'HEALTHCARE_PARTNER',
    title: 'Mobility & Helpful-Hands Vendor',
    responsibilities:
      'Operates ambulances, wheelchair cars, and care escorts; accepts dispatches and updates trip tracking.',
    dataAccessPolicy:
      'Scoped to active dispatch pickup/destination and mobility assistance notes.',
  },
  {
    role: PlatformRole.WELLNESS_PROVIDER,
    group: 'HEALTHCARE_PARTNER',
    title: 'Wellness, Psychologist & Alternative Clinic',
    responsibilities:
      'Manages mental wellness, yoga/gym, physiotherapy, and alternative referrals with safe medical escalation.',
    dataAccessPolicy:
      'Scoped to referred wellness sessions without unconsented acute records.',
  },
  {
    role: PlatformRole.PATIENT,
    group: 'END_USER',
    title: 'Patient / Citizen',
    responsibilities:
      'Owns health vault, books appointments, assigns Family Doctor, orders medicines, triggers SOS, joins local welfare schemes.',
    dataAccessPolicy:
      'Full ownership of own health vault and explicit sharing consent.',
  },
  {
    role: PlatformRole.FAMILY_CARER,
    group: 'END_USER',
    title: 'Authorized Family Carer / Guardian',
    responsibilities:
      'Cares for dependents, receives finishing-medicine reminders, approves refill orders, tracks emergency trips.',
    dataAccessPolicy:
      'Scoped strictly to consented FamilyMember relationships.',
  },
];

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<
      PlatformRole[] | undefined
    >(ROLES_METADATA_KEY, [context.getHandler(), context.getClass()]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<{
      user?: { id?: string; role?: PlatformRole };
    }>();

    // Fail closed: role must come from a verified server-side session, never client headers
    const authenticatedRole = request.user?.role;
    if (!authenticatedRole || !requiredRoles.includes(authenticatedRole)) {
      throw new ForbiddenException(
        'Authenticated platform role is required for this governance action.',
      );
    }

    return true;
  }
}
