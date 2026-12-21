'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Ambulance, Pill, Sparkles, Stethoscope } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { StepGuide } from '@/components/ui/StepGuide';
import { AuthGuard, useAuth } from '@/features/auth';

const PARTNER_WORKSPACES = [
  {
    href: '/partner/clinician',
    title: 'Doctor & Assistant Console',
    subtitle: 'Review 3D multi-problem reports, check allergies, e-prescribe & manage recovery follow-ups.',
    icon: Stethoscope,
    badge: 'Port 3101',
    bg: 'bg-[#E0F7FD] text-[#00A8E8]',
  },
  {
    href: '/partner/pharmacy',
    title: 'Pharmacy Fulfillment Console',
    subtitle: 'Double-check medicine allergies, pack e-prescriptions & coordinate refills.',
    icon: Pill,
    badge: 'Port 3102',
    bg: 'bg-[#FFF5D6] text-[#D97706]',
  },
  {
    href: '/partner/mobility',
    title: 'Mobility & Silent SOS Dispatch',
    subtitle: 'Respond to Priority 1 Silent SOS broadcasts, ambulances & wheelchair escorts.',
    icon: Ambulance,
    badge: 'Port 3103',
    bg: 'bg-[#FFEBE8] text-[#F5654A]',
  },
  {
    href: '/partner/wellness',
    title: 'Psychologist, Yoga & Wellness Clinic',
    subtitle: 'Receive holistic care referrals and escalate clinical red flags safely.',
    icon: Sparkles,
    badge: 'Port 3101',
    bg: 'bg-[#E6FAEE] text-[#10B981]',
  },
];

function PartnerRouterContent() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      return;
    }
    if (user.role === 'PHARMACY_VENDOR') {
      router.replace('/partner/pharmacy');
    } else if (user.role === 'MOBILITY_VENDOR') {
      router.replace('/partner/mobility');
    } else if (user.role === 'WELLNESS_PROVIDER') {
      router.replace('/partner/wellness');
    } else if (
      user.role === 'CLINICIAN' ||
      user.role === 'CLINICAL_ASSISTANT' ||
      user.role === 'HOSPITAL_ADMIN'
    ) {
      router.replace('/partner/clinician');
    }
  }, [router, user]);

  return (
    <div className="space-y-5">
      <StepGuide
        heading="Partner Portal Router (Pick Your Workspace)"
        currentStep={1}
        steps={[
          { title: 'Pick Role Console', helperText: 'Each partner uses an isolated workspace.' },
          { title: 'Verify Patient Safety', helperText: 'Allergies and consent show before actions.' },
          { title: 'Complete Action', helperText: 'Updates sync live across patient & care teams.' },
        ]}
        nextActionTip="Tap your role card below to open your dedicated partner console."
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {PARTNER_WORKSPACES.map((ws) => {
          const Icon = ws.icon;
          return (
            <Link key={ws.href} href={ws.href} className="block">
              <Card
                surface="white"
                padding="lg"
                className="h-full space-y-2 border-2 border-brand-border transition hover:-translate-y-0.5 hover:border-[#00A8E8]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${ws.bg}`}>
                    <Icon className="h-6 w-6" />
                  </span>
                  <Badge tone="blue">{ws.badge}</Badge>
                </div>
                <h2 className="text-base font-bold text-brand-deep-blue">{ws.title}</h2>
                <p className="text-xs text-brand-body">{ws.subtitle}</p>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default function PartnerConsolesPage() {
  return (
    <AppShell pageTitle="Partner Operations Consoles">
      <AuthGuard
        allowedRoles={[
          'CLINICIAN',
          'CLINICAL_ASSISTANT',
          'HOSPITAL_ADMIN',
          'PHARMACY_VENDOR',
          'MOBILITY_VENDOR',
          'WELLNESS_PROVIDER',
          'SUPER_ADMIN',
          'OPS_ADMIN',
        ]}
        sectionLabel="Partner Operations Consoles"
        loginHref="/partner/clinician/login"
      >
        <PartnerRouterContent />
      </AuthGuard>
    </AppShell>
  );
}
