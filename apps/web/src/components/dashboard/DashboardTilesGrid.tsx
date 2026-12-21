'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  BellRing,
  CalendarCheck2,
  ChevronRight,
  FileHeart,
  Hospital,
  Sparkles,
  Users,
} from 'lucide-react';
import { ErrorGuidanceModal } from '@/components/ui/ErrorGuidanceModal';
import type { ErrorSolutionGuide } from '@/lib/error-solutions';
import {
  DASHBOARD_FEATURES,
  type DashboardFeature,
  type FeatureTileId,
} from '@/lib/global-config';

const TILE_ICONS: Record<FeatureTileId, typeof FileHeart> = {
  records: FileHeart,
  appointments: CalendarCheck2,
  family: Users,
  'find-care': Hospital,
  reminders: BellRing,
  wellness: Sparkles,
};

const FEATURE_NEXT_STEPS: Record<FeatureTileId, ErrorSolutionGuide> = {
  records: {
    title: 'How to use My Health Records',
    whatHappened:
      'Your encrypted medical records vault lets you store prescriptions, lab reports, and summaries safely.',
    whyItHappened:
      'Personal record uploads run in the My Health mobile app and sync with your Patient account once signed in.',
    steps: [
      'Open Records & Share right here on the web or in the mobile app.',
      'Pick a Lab Report, Prescription, Scan, or Visit History.',
      'Tap Share Safely Now to assign a Doctor or Family Carer.',
    ],
    secondaryLink: { label: 'Open Records & Share', href: '/records' },
  },
  appointments: {
    title: 'How to Book Appointments',
    whatHappened:
      'Patients book clinic or video visits in the mobile app, and Doctors manage incoming requests in Partner Consoles.',
    whyItHappened:
      'Choosing your account portal ensures requests reach the right clinic workspace.',
    steps: [
      'If you are a Patient, sign in on the Patient Portal or book from the mobile app.',
      'If you are a Doctor or Clinic, sign in on the Doctor Portal (port 3001 / 3101) to open Partner Consoles.',
      'Confirm or reschedule requests inside your assigned workspace.',
    ],
    secondaryLink: { label: 'Open Partner Consoles', href: '/partners' },
  },
  family: {
    title: 'How to set up Family Health',
    whatHappened:
      'Link parents, children, or trusted carers so they can help approve refills and coordinate visits.',
    whyItHappened:
      'Family member permissions require your Patient or Family Carer sign-in.',
    steps: [
      'Sign in via the Patient & Family Portal with your Google account.',
      'Open Family Health in the mobile app to add a family member and set refill approval.',
      'Review care updates anytime from Insights and Reminders.',
    ],
    secondaryLink: { label: 'Open Insights', href: '/insights' },
  },
  'find-care': {
    title: 'How to Find a Doctor or Hospital',
    whatHappened:
      'Search verified clinicians, pharmacies, and mobility dispatch partners for your selected country.',
    whyItHappened:
      'Verification options and clinics depend on the country you choose in Region Setup.',
    steps: [
      'Pick your country in More -> Global Region & Account Architecture.',
      'Open Partner Consoles or the mobile Find Care directory to view verified partners.',
      'Assign a dedicated Family Doctor in the mobile app for emergency SOS support.',
    ],
    secondaryLink: { label: 'Open Region Setup', href: '/more' },
  },
  reminders: {
    title: 'How to use Medication Reminders & Refills',
    whatHappened:
      'Smart refill alerts remind you before medicine runs out and notify your pharmacy and doctor together.',
    whyItHappened:
      'Pharmacy teams review refill requests in Partner Consoles after you approve them.',
    steps: [
      'Patients approve a refill in the My Health mobile app -> Pharmacy & Smart Refills.',
      'Pharmacy Partners open Partner Consoles (Pharmacy tab) to dispatch refills.',
      'All core patient alerts are 100% free during global launch.',
    ],
    secondaryLink: { label: 'Open Partner Consoles', href: '/partners' },
  },
  wellness: {
    title: 'How to explore Wellness & Health Tips',
    whatHappened:
      'Read daily preventive care tips, hydration goals, and government welfare eligibility guides.',
    whyItHappened:
      'Wellness guides are ready right now without requiring payment or subscription.',
    steps: [
      'Open the Health Tips page from the menu.',
      'Review daily sleep, hydration, and check-up checklists.',
      'Visit More -> Region Setup to check verified country health programs.',
    ],
    secondaryLink: { label: 'Open Health Tips', href: '/health-tips' },
  },
};

export function DashboardTilesGrid() {
  const router = useRouter();
  const [selectedFeature, setSelectedFeature] =
    useState<DashboardFeature | null>(null);

  function handleTileClick(feature: DashboardFeature) {
    if (feature.id === 'records' || feature.id === 'family') {
      router.push('/records');
      return;
    }
    if (feature.id === 'wellness') {
      router.push('/health-tips');
      return;
    }
    if (feature.id === 'appointments') {
      router.push('/dashboard#active-care-loop');
      return;
    }
    if (feature.id === 'find-care') {
      router.push('/dashboard#nearby-doctors');
      return;
    }
    if (feature.id === 'reminders') {
      router.push('/records#reminders');
      return;
    }
    setSelectedFeature(feature);
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {DASHBOARD_FEATURES.map((feature) => {
          const Icon = TILE_ICONS[feature.id];
          return (
            <button
              key={feature.id}
              type="button"
              onClick={() => handleTileClick(feature)}
              className={`group relative flex min-h-[168px] flex-col justify-between overflow-hidden rounded-brand-lg bg-gradient-to-br ${feature.gradientClass} p-5 text-left text-white shadow-brand-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-brand-card-hover`}
            >
              <div className="flex items-start justify-between gap-3">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
                  <Icon className="h-6 w-6 text-white" />
                </span>
                <span className="rounded-full bg-white/20 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                  {feature.badgeText}
                </span>
              </div>

              <div className="mt-5 flex items-end justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold leading-snug text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-white/90">
                    {feature.subtitle}
                  </p>
                </div>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/25 text-white transition group-hover:bg-white group-hover:text-brand-deep-blue">
                  <ChevronRight className="h-4 w-4" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <ErrorGuidanceModal
        open={selectedFeature !== null}
        guide={selectedFeature ? FEATURE_NEXT_STEPS[selectedFeature.id] : null}
        onClose={() => setSelectedFeature(null)}
      />
    </>
  );
}
