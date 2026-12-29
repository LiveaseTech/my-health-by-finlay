'use client';

import Link from 'next/link';
import {
  Accessibility,
  HeartPulse,
  Pill,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Users,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { StepGuide } from '@/components/ui/StepGuide';

const ROLE_WORKSPACES = [
  {
    title: 'Patient & Family',
    subtitle: 'Personal health records, quick symptoms, daily check-ins, appointments & medication reminders.',
    loginHref: '/login',
    consoleHref: '/dashboard',
    icon: HeartPulse,
    badge: 'Free Forever',
    badgeTone: 'coral' as const,
    bg: 'bg-[#FFEBE8] text-[#F5654A]',
  },
  {
    title: 'Family Carer / Relative',
    subtitle: 'View consented reminders, submit permitted check-ins & support loved ones with instant revocation.',
    loginHref: '/login',
    consoleHref: '/caregiver',
    icon: Users,
    badge: 'Consent Only',
    badgeTone: 'amber' as const,
    bg: 'bg-[#FFF5D6] text-[#D97706]',
  },
  {
    title: 'Doctor & Clinical Team',
    subtitle: 'Review symptom reports, check allergies, e-prescribe & manage recovery follow-ups.',
    loginHref: '/partner/clinician/login',
    consoleHref: '/partner/clinician',
    icon: Stethoscope,
    badge: 'Clinician',
    badgeTone: 'cyan' as const,
    bg: 'bg-[#E0F7FD] text-[#0284C7]',
  },
  {
    title: 'Pharmacy Partner',
    subtitle: 'Double-check medicine allergies, prepare approved refills & update pickup or delivery status.',
    loginHref: '/partner/pharmacy/login',
    consoleHref: '/partner/pharmacy',
    icon: Pill,
    badge: 'Pharmacy',
    badgeTone: 'amber' as const,
    bg: 'bg-[#FFF5D6] text-[#D97706]',
  },
  {
    title: 'Mobility & Helpful Hands',
    subtitle: 'Non-clinical wheelchair transport, care escorts & practical assistance. Does not dispatch ambulances.',
    loginHref: '/partner/mobility/login',
    consoleHref: '/partner/mobility',
    icon: Accessibility,
    badge: 'Non-Clinical',
    badgeTone: 'blue' as const,
    bg: 'bg-[#E8F3FF] text-[#0D47A1]',
  },
  {
    title: 'Wellness Provider',
    subtitle: 'Receive explicitly authorised, referral-scoped holistic wellness support context.',
    loginHref: '/partner/clinician/login',
    consoleHref: '/partner/wellness',
    icon: Sparkles,
    badge: 'Wellness',
    badgeTone: 'green' as const,
    bg: 'bg-[#E6FAEE] text-[#10B981]',
  },
  {
    title: 'Platform Owner & Admin',
    subtitle: 'Restricted console for Super Admin, Operations, Compliance, Finance & Support oversight.',
    loginHref: '/owner-console/login',
    consoleHref: '/admin',
    icon: ShieldAlert,
    badge: 'Restricted',
    badgeTone: 'indigo' as const,
    bg: 'bg-[#F1F5F9] text-[#334155]',
  },
];

export default function PartnerConsolesPage() {
  return (
    <AppShell pageTitle="All User Portals & Sign-Up">
      <div className="space-y-5">
        <StepGuide
          heading="Pick Your Role to Sign Up or Sign In"
          currentStep={1}
          steps={[
            { title: 'Pick Your Role', helperText: 'Every user group has its own isolated portal.' },
            { title: 'Sign Up Passwordless', helperText: 'Google, Apple, Facebook, Microsoft, SMS or Email link.' },
            { title: 'Open Workspace', helperText: 'RBAC & consent rules apply automatically.' },
          ]}
          nextActionTip="Tap Sign Up / Sign In on your role card below, or preview its workspace directly."
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {ROLE_WORKSPACES.map((ws) => {
            const Icon = ws.icon;
            return (
              <Card
                key={ws.title}
                surface="white"
                padding="lg"
                className="flex h-full flex-col justify-between gap-4 border-2 border-brand-border"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${ws.bg}`}>
                      <Icon className="h-6 w-6" />
                    </span>
                    <Badge tone={ws.badgeTone}>{ws.badge}</Badge>
                  </div>
                  <h2 className="text-base font-bold text-brand-deep-blue">{ws.title}</h2>
                  <p className="text-xs text-brand-body">{ws.subtitle}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link href={ws.loginHref}>
                    <Button variant="primary" size="sm">
                      Sign Up / Sign In
                    </Button>
                  </Link>
                  <Link href={ws.consoleHref}>
                    <Button variant="outline" size="sm">
                      Open Portal
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
