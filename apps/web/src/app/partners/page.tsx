'use client';

import Link from 'next/link';
import {
  Accessibility,
  Building2,
  ClipboardCheck,
  Code2,
  CreditCard,
  HeadphonesIcon,
  HeartPulse,
  Lock,
  Pill,
  Server,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UserCheck,
  Users,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { StepGuide } from '@/components/ui/StepGuide';

interface RoleCardEntry {
  code: string;
  title: string;
  subtitle: string;
  badge: string;
  badgeTone: 'blue' | 'cyan' | 'green' | 'amber' | 'coral' | 'indigo';
  bg: string;
  icon: LucideIcon;
  loginHref?: string;
  consoleHref?: string;
  accessLabel: string;
}

interface RoleGroupSection {
  id: string;
  heading: string;
  description: string;
  roles: RoleCardEntry[];
}

const ALL_18_ROLE_GROUPS: RoleGroupSection[] = [
  {
    id: 'end-users',
    heading: '1. End Users (2 Roles)',
    description: 'Patients always own their records. Family carers only see what is explicitly consented.',
    roles: [
      {
        code: 'PATIENT',
        title: 'Patient',
        subtitle: 'Personal health vault, quick symptoms, daily check-ins, appointments, reminders & consent controls.',
        badge: 'Free Forever',
        badgeTone: 'coral',
        bg: 'bg-[#FFEBE8] text-[#F5654A]',
        icon: HeartPulse,
        loginHref: '/login',
        consoleHref: '/dashboard',
        accessLabel: 'Self Sign-Up',
      },
      {
        code: 'FAMILY_CARER',
        title: 'Family Carer / Relative',
        subtitle: '6 dedicated delegated permissions: read shared info, check-ins, appointments, med reminders, mobility & manual SOS.',
        badge: 'Consent Only',
        badgeTone: 'amber',
        bg: 'bg-[#FFF5D6] text-[#D97706]',
        icon: Users,
        loginHref: '/login',
        consoleHref: '/caregiver',
        accessLabel: 'Consent Invite',
      },
    ],
  },
  {
    id: 'healthcare-partners',
    heading: '2. Healthcare & Service Partners (7 Roles)',
    description: 'Every partner role uses least-privilege access scoped strictly to its job.',
    roles: [
      {
        code: 'CLINICIAN',
        title: 'Licensed Clinician / Family Doctor',
        subtitle: 'Consultations, diagnoses, investigations, e-prescriptions & clinical outcomes for consented patients.',
        badge: 'Clinician',
        badgeTone: 'cyan',
        bg: 'bg-[#E0F7FD] text-[#0284C7]',
        icon: Stethoscope,
        loginHref: '/partner/clinician/login',
        consoleHref: '/partner/clinician',
        accessLabel: 'Verified License',
      },
      {
        code: 'INDEPENDENT_PRACTITIONER',
        title: 'Independent Solo Practitioner',
        subtitle: 'Solo licensed doctor or therapist managing consented patients without needing a multi-staff hospital.',
        badge: 'Solo Practice',
        badgeTone: 'cyan',
        bg: 'bg-[#E0F7FD] text-[#0369A1]',
        icon: UserCheck,
        loginHref: '/partner/clinician/login',
        consoleHref: '/partner/clinician',
        accessLabel: 'Verified License',
      },
      {
        code: 'CLINICAL_ASSISTANT',
        title: 'Doctor Assistant / Nurse Coordinator',
        subtitle: 'Follow-up queues, vital-sign intake & recovery check-ins without altering diagnoses or signing prescriptions.',
        badge: 'Assistant',
        badgeTone: 'blue',
        bg: 'bg-[#E8F3FF] text-[#0D47A1]',
        icon: ClipboardCheck,
        loginHref: '/partner/clinician/login',
        consoleHref: '/partner/clinician',
        accessLabel: 'Clinic Invite',
      },
      {
        code: 'HOSPITAL_ADMIN',
        title: 'Clinic / Hospital Admin',
        subtitle: 'Manages organisation profile, clinician memberships & scheduling metadata. Zero raw clinical notes.',
        badge: 'Facility Ops',
        badgeTone: 'indigo',
        bg: 'bg-[#EEF2FF] text-[#4338CA]',
        icon: Building2,
        loginHref: '/partner/clinician/login',
        consoleHref: '/partner/clinician',
        accessLabel: 'Org Onboarding',
      },
      {
        code: 'PHARMACY_VENDOR',
        title: 'Pharmacy & Supplement Vendor',
        subtitle: 'Prepares assigned prescriptions & checks medicine allergies ONLY (zero food allergies or full chart).',
        badge: 'Pharmacy',
        badgeTone: 'amber',
        bg: 'bg-[#FFF5D6] text-[#B45309]',
        icon: Pill,
        loginHref: '/partner/pharmacy/login',
        consoleHref: '/partner/pharmacy',
        accessLabel: 'Org Verification',
      },
      {
        code: 'MOBILITY_VENDOR',
        title: 'Mobility & Helpful-Hands Vendor',
        subtitle: 'Non-clinical wheelchair cars, care escorts & practical support. Zero medical PHI. Does not dispatch ambulances.',
        badge: 'Non-Clinical',
        badgeTone: 'blue',
        bg: 'bg-[#E8F3FF] text-[#0D47A1]',
        icon: Accessibility,
        loginHref: '/partner/mobility/login',
        consoleHref: '/partner/mobility',
        accessLabel: 'Fleet Verification',
      },
      {
        code: 'WELLNESS_PROVIDER',
        title: 'Wellness, Psychology & Allied Provider',
        subtitle: 'Referral-scoped holistic wellness, nutrition, physio or psychology support. Zero default clinical-chart access.',
        badge: 'Referral Only',
        badgeTone: 'green',
        bg: 'bg-[#E6FAEE] text-[#059669]',
        icon: Sparkles,
        loginHref: '/partner/clinician/login',
        consoleHref: '/partner/wellness',
        accessLabel: 'Referral Scoped',
      },
    ],
  },
  {
    id: 'admin-control',
    heading: '3. Platform Admin & Control (5 Roles)',
    description: 'Restricted governance roles. Zero automatic clinical chart access — audit metadata only.',
    roles: [
      {
        code: 'SUPER_ADMIN',
        title: 'Super Admin / Business Owner',
        subtitle: 'Platform governance, organisation approvals, policy flags & compliance oversight.',
        badge: 'Restricted',
        badgeTone: 'indigo',
        bg: 'bg-[#F1F5F9] text-[#0F172A]',
        icon: ShieldAlert,
        loginHref: '/owner-console/login',
        consoleHref: '/admin',
        accessLabel: 'Invite-Only',
      },
      {
        code: 'OPS_ADMIN',
        title: 'Operations Manager',
        subtitle: 'Monitors SLAs across pharmacy queues, mobility handoffs & notification delivery alerts.',
        badge: 'Restricted',
        badgeTone: 'indigo',
        bg: 'bg-[#F1F5F9] text-[#334155]',
        icon: Wrench,
        loginHref: '/owner-console/login',
        consoleHref: '/admin',
        accessLabel: 'Invite-Only',
      },
      {
        code: 'COMPLIANCE_ADMIN',
        title: 'Compliance & Verification Officer',
        subtitle: 'Verifies partner credentials, reviews break-glass audits (48h SLA), privacy requests & welfare schemes.',
        badge: 'Compliance',
        badgeTone: 'green',
        bg: 'bg-[#E6FAEE] text-[#047857]',
        icon: ShieldCheck,
        loginHref: '/owner-console/login',
        consoleHref: '/admin',
        accessLabel: 'Invite-Only',
      },
      {
        code: 'FINANCE_ADMIN',
        title: 'Finance & Billing Admin',
        subtitle: 'Manages billing accounts & country-policy payment readiness (payments currently disabled, $0).',
        badge: 'Finance',
        badgeTone: 'amber',
        bg: 'bg-[#FFF5D6] text-[#92400E]',
        icon: CreditCard,
        loginHref: '/owner-console/login',
        consoleHref: '/admin',
        accessLabel: 'Invite-Only',
      },
      {
        code: 'SUPPORT_ADMIN',
        title: 'Customer Support Agent',
        subtitle: 'Helps users with masked account metadata & portal navigation. Every access is logged; zero clinical charts.',
        badge: 'Support',
        badgeTone: 'cyan',
        bg: 'bg-[#E0F7FD] text-[#0E7490]',
        icon: HeadphonesIcon,
        loginHref: '/owner-console/login',
        consoleHref: '/admin',
        accessLabel: 'Invite-Only',
      },
    ],
  },
  {
    id: 'engineering-infra',
    heading: '4. Engineering & Infrastructure (4 Roles)',
    description: 'Internal invite-only technical roles using synthetic staging data. Zero production patient chart access.',
    roles: [
      {
        code: 'LEAD_ARCHITECT',
        title: 'Lead Architect / Tech Lead',
        subtitle: 'Approves schema migrations, security boundaries & architecture gates. Staging fixtures only.',
        badge: 'No PHI',
        badgeTone: 'indigo',
        bg: 'bg-[#F1F5F9] text-[#475569]',
        icon: Lock,
        accessLabel: 'Internal SSO Only',
      },
      {
        code: 'BACKEND_ENGINEER',
        title: 'Backend & Security Engineer',
        subtitle: 'Maintains NestJS APIs, PostgreSQL schemas, RBAC guards & transactional outbox workers.',
        badge: 'No PHI',
        badgeTone: 'indigo',
        bg: 'bg-[#F1F5F9] text-[#475569]',
        icon: Server,
        accessLabel: 'Internal SSO Only',
      },
      {
        code: 'APP_ENGINEER',
        title: 'Mobile & Web Developer',
        subtitle: 'Builds Expo React Native mobile apps & Next.js web portals against staging synthetic APIs.',
        badge: 'No PHI',
        badgeTone: 'indigo',
        bg: 'bg-[#F1F5F9] text-[#475569]',
        icon: Code2,
        accessLabel: 'Internal SSO Only',
      },
      {
        code: 'DEVOPS_SRE',
        title: 'DevOps / SRE Engineer',
        subtitle: 'Maintains regional PostgreSQL cells, encrypted backups, KMS rotation & redacted telemetry.',
        badge: 'No PHI',
        badgeTone: 'indigo',
        bg: 'bg-[#F1F5F9] text-[#475569]',
        icon: Wrench,
        accessLabel: 'Internal SSO Only',
      },
    ],
  },
];

export default function PartnerConsolesPage() {
  return (
    <AppShell pageTitle="All 18 Platform Roles & Sign-Up Directory">
      <div className="space-y-8">
        <StepGuide
          heading="All 18 Canonical Roles — 4 Groups"
          currentStep={1}
          steps={[
            { title: 'Pick Your Role', helperText: 'Every user group has least-privilege access.' },
            { title: 'Sign Up or Accept Invite', helperText: 'Self sign-up for patients; verified/invite for partners & staff.' },
            { title: 'Open Workspace', helperText: 'Role & consent rules apply automatically.' },
          ]}
          nextActionTip="Find your role below (18 of 18 canonical roles) to sign up, sign in, or review its exact access boundary."
        />

        <div id="all-18-roles" className="space-y-8">
          {ALL_18_ROLE_GROUPS.map((group) => (
            <section key={group.id} className="space-y-3">
              <div>
                <h2 className="text-lg font-bold text-brand-deep-blue">
                  {group.heading}
                </h2>
                <p className="text-xs text-brand-body">{group.description}</p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 motion-stagger">
                {group.roles.map((role) => {
                  const Icon = role.icon;
                  return (
                    <Card
                      key={role.code}
                      surface="white"
                      padding="md"
                      interactive
                      className="group flex h-full flex-col justify-between gap-4 border-2 border-brand-border"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-110 group-hover:rotate-3 ${role.bg}`}
                          >
                            <Icon className="h-5 w-5" />
                          </span>
                          <Badge tone={role.badgeTone}>{role.badge}</Badge>
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-brand-deep-blue">
                            {role.title}
                          </h3>
                          <p className="font-mono text-[10px] font-semibold text-brand-muted">
                            {role.code} · {role.accessLabel}
                          </p>
                        </div>
                        <p className="text-xs text-brand-body">{role.subtitle}</p>
                      </div>

                      {role.loginHref && role.consoleHref ? (
                        <div className="flex flex-wrap gap-2">
                          <Link href={role.loginHref}>
                            <Button variant="primary" size="sm">
                              Sign Up / Sign In
                            </Button>
                          </Link>
                          <Link href={role.consoleHref}>
                            <Button variant="outline" size="sm">
                              Open Portal
                            </Button>
                          </Link>
                        </div>
                      ) : (
                        <div className="rounded-xl border border-brand-border bg-brand-canvas px-3 py-2 text-[11px] font-semibold text-brand-muted">
                          Invite-only engineering role — no public sign-up &amp; zero patient data access.
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
