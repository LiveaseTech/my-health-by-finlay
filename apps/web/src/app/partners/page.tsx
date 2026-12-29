'use client';

import Link from 'next/link';
import {
  Accessibility,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Pill,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  UserCheck,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { StepGuide } from '@/components/ui/StepGuide';

interface PartnerPortalEntry {
  code: string;
  title: string;
  badge: string;
  badgeTone: 'blue' | 'cyan' | 'green' | 'amber' | 'coral' | 'indigo';
  bg: string;
  icon: LucideIcon;
  loginHref: string;
  allowed: string;
  blocked: string;
}

const EXTERNAL_PARTNER_ROLES: PartnerPortalEntry[] = [
  {
    code: 'FAMILY_CARER',
    title: 'Family Carer / Relative',
    badge: 'Consent Only',
    badgeTone: 'amber',
    bg: 'bg-[#FFF5D6] text-[#D97706]',
    icon: Users,
    loginHref: '/login',
    allowed: 'View consented records only; Submit permitted check-ins; Request mobility or manual SOS if granted.',
    blocked: 'Never sees unconsented data; cannot prescribe, edit diagnoses, or override patient revocation.',
  },
  {
    code: 'CLINICIAN',
    title: 'Licensed Clinician / Doctor',
    badge: 'Verified License',
    badgeTone: 'cyan',
    bg: 'bg-[#E0F7FD] text-[#0284C7]',
    icon: Stethoscope,
    loginHref: '/partner/clinician/login',
    allowed: 'View consented charts; Prescribe & sign e-Rx; Confirm appointments & clinical outcomes; Submit notes.',
    blocked: 'No access to unconsented patients without audited 1h break-glass emergency justification.',
  },
  {
    code: 'INDEPENDENT_PRACTITIONER',
    title: 'Independent Solo Practitioner',
    badge: 'Solo Practice',
    badgeTone: 'cyan',
    bg: 'bg-[#E0F7FD] text-[#0369A1]',
    icon: UserCheck,
    loginHref: '/partner/clinician/login',
    allowed: 'View consented patients; Prescribe & sign e-Rx; Confirm visits & follow-ups independently.',
    blocked: 'Cannot view other practices’ patients or platform-wide administration logs.',
  },
  {
    code: 'CLINICAL_ASSISTANT',
    title: 'Doctor Assistant / Nurse Coordinator',
    badge: 'Clinic Invite',
    badgeTone: 'blue',
    bg: 'bg-[#E8F3FF] text-[#0D47A1]',
    icon: ClipboardCheck,
    loginHref: '/partner/clinician/login',
    allowed: 'View assigned follow-up queues; Submit vital-sign intake & recovery check-ins; Coordinate appointments.',
    blocked: 'Cannot sign prescriptions, issue diagnoses, or overwrite clinician assessments.',
  },
  {
    code: 'HOSPITAL_ADMIN',
    title: 'Clinic / Hospital Admin',
    badge: 'Org Onboarding',
    badgeTone: 'indigo',
    bg: 'bg-[#EEF2FF] text-[#4338CA]',
    icon: Building2,
    loginHref: '/partner/clinician/login',
    allowed: 'Manage clinic profile, clinician staffing memberships & scheduling metadata; Confirm facility slots.',
    blocked: 'Zero access to raw patient clinical notes, diagnoses, or private vault documents.',
  },
  {
    code: 'PHARMACY_VENDOR',
    title: 'Pharmacy Partner',
    badge: 'Org Verification',
    badgeTone: 'amber',
    bg: 'bg-[#FFF5D6] text-[#B45309]',
    icon: Pill,
    loginHref: '/partner/pharmacy/login',
    allowed: 'View assigned e-Rx + MEDICINE allergies ONLY; Hold, Prepare, Reject, or Confirm delivery/pickup.',
    blocked: 'Never sees food allergies, environmental allergies, clinical notes, or full medical chart.',
  },
  {
    code: 'MOBILITY_VENDOR',
    title: 'Mobility & Helpful Hands',
    badge: 'Non-Clinical',
    badgeTone: 'blue',
    bg: 'bg-[#E8F3FF] text-[#0D47A1]',
    icon: Accessibility,
    loginHref: '/partner/mobility/login',
    allowed: 'View pickup/destination logistics ONLY; Accept, En Route, Arrived, or Complete wheelchair/escort requests.',
    blocked: 'Zero medical PHI. Does not dispatch ambulances or provide emergency medical response.',
  },
  {
    code: 'WELLNESS_PROVIDER',
    title: 'Wellness, Psychology & Allied Provider',
    badge: 'Referral Scoped',
    badgeTone: 'green',
    bg: 'bg-[#E6FAEE] text-[#059669]',
    icon: Sparkles,
    loginHref: '/partner/clinician/login',
    allowed: 'View authorised referral context ONLY; Confirm sessions, Submit wellness notes & escalate red flags.',
    blocked: 'Zero default clinical-chart access; cannot prescribe or diagnose.',
  },
];

export default function PartnerConsolesPage() {
  return (
    <AppShell pageTitle="Partner Sign-In (Isolated Workspaces)">
      <div className="space-y-6">
        <StepGuide
          heading="Choose Your Partner Role to Sign In"
          currentStep={1}
          steps={[
            { title: 'Pick Your Role', helperText: 'Each role opens only its own isolated workspace.' },
            { title: 'Sign In Securely', helperText: 'Role & organisation permissions are verified first.' },
            { title: 'Act Within Scope', helperText: 'View, Request, Prescribe, Confirm, or Submit only what your role permits.' },
          ]}
          nextActionTip="Internal admin and engineering accounts do not use public sign-up. Patients should sign in at /login."
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 motion-stagger">
          {EXTERNAL_PARTNER_ROLES.map((role) => {
            const Icon = role.icon;
            return (
              <Card
                key={role.code}
                surface="white"
                padding="md"
                interactive
                className="group flex h-full flex-col justify-between gap-4 border-2 border-brand-border"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-110 group-hover:rotate-3 ${role.bg}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <Badge tone={role.badgeTone}>{role.badge}</Badge>
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-brand-deep-blue">
                      {role.title}
                    </h2>
                    <p className="font-mono text-[10px] font-semibold text-brand-muted">
                      {role.code}
                    </p>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="rounded-xl border border-[#9FEAB8] bg-[#F3FCF6] p-2.5">
                      <p className="flex items-center gap-1 font-bold text-[#059669]">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Allowed Responsibilities
                      </p>
                      <p className="mt-0.5 text-[11px] text-brand-body">{role.allowed}</p>
                    </div>
                    <div className="rounded-xl border border-[#FFB8AC] bg-[#FFF5F3] p-2.5">
                      <p className="flex items-center gap-1 font-bold text-[#B8321B]">
                        <ShieldAlert className="h-3.5 w-3.5" /> Strictly Blocked
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#7A271A]">{role.blocked}</p>
                    </div>
                  </div>
                </div>

                <Link href={role.loginHref}>
                  <Button variant="primary" size="sm" fullWidth>
                    Sign In as {role.title}
                  </Button>
                </Link>
              </Card>
            );
          })}
        </div>

        <p className="text-center text-[11px] text-brand-muted">
          Internal governance, compliance, finance, support, and engineering roles are invite-only and are not listed on the public partner sign-in page.
        </p>
      </div>
    </AppShell>
  );
}
