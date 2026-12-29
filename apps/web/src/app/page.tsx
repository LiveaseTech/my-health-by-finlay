import Link from 'next/link';
import {
  Accessibility,
  CalendarClock,
  FileHeart,
  Globe2,
  HeartHandshake,
  HeartPulse,
  MapPin,
  Pill,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
  WifiOff,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

const ROLE_SIGNUP_CARDS = [
  {
    title: 'Patient',
    shortDesc: 'Records, symptoms, reminders & bookings',
    href: '/login',
    icon: HeartPulse,
    iconBg: 'bg-[#F5654A] text-white',
    borderBg: 'border-[#FFB8AC] bg-[#FFF8F6]',
    badge: 'Free Forever',
    badgeTone: 'coral' as const,
  },
  {
    title: 'Family Carer',
    shortDesc: 'Consented check-ins, visits & reminders',
    href: '/caregiver',
    icon: Users,
    iconBg: 'bg-[#F59E0B] text-white',
    borderBg: 'border-[#FFE082] bg-[#FFFDF2]',
    badge: 'Consent Only',
    badgeTone: 'amber' as const,
  },
  {
    title: 'Doctor & Clinic',
    shortDesc: 'Consultations, prescriptions & follow-ups',
    href: '/partner/clinician/login',
    icon: Stethoscope,
    iconBg: 'bg-[#0284C7] text-white',
    borderBg: 'border-[#B6E3FB] bg-[#F4FBFF]',
    badge: 'Clinician',
    badgeTone: 'cyan' as const,
  },
  {
    title: 'Pharmacy Partner',
    shortDesc: 'Medicine allergy checks, refills & dispatch',
    href: '/partner/pharmacy/login',
    icon: Pill,
    iconBg: 'bg-[#D97706] text-white',
    borderBg: 'border-[#FDE68A] bg-[#FFFBEB]',
    badge: 'Pharmacy',
    badgeTone: 'amber' as const,
  },
  {
    title: 'Mobility & Helpful Hands',
    shortDesc: 'Wheelchair cars & care escorts (non-clinical)',
    href: '/partner/mobility/login',
    icon: Accessibility,
    iconBg: 'bg-[#0D47A1] text-white',
    borderBg: 'border-[#C9DDF7] bg-[#F4F8FF]',
    badge: 'Non-Clinical',
    badgeTone: 'blue' as const,
  },
  {
    title: 'Wellness Provider',
    shortDesc: 'Referral-scoped holistic wellness support',
    href: '/partner/wellness',
    icon: Sparkles,
    iconBg: 'bg-[#10B981] text-white',
    borderBg: 'border-[#9FEAB8] bg-[#F3FCF6]',
    badge: 'Referral Only',
    badgeTone: 'green' as const,
  },
  {
    title: 'Owner & Admin',
    shortDesc: 'Compliance, verification & platform oversight',
    href: '/owner-console/login',
    icon: ShieldAlert,
    iconBg: 'bg-[#334155] text-white',
    borderBg: 'border-[#CBD5E1] bg-[#F8FAFC]',
    badge: 'Restricted',
    badgeTone: 'indigo' as const,
  },
  {
    title: 'All 18 Canonical Roles',
    shortDesc: 'Complete directory across all 4 role groups',
    href: '/partners#all-18-roles',
    icon: Globe2,
    iconBg: 'bg-[#073B8C] text-white',
    borderBg: 'border-[#B8D4F8] bg-[#F2F7FF]',
    badge: '4 Groups',
    badgeTone: 'blue' as const,
  },
];

const SIGNATURE_FEATURES = [
  {
    title: 'My Lifetime Health Passport',
    shortDesc: 'Longitudinal history, labs, meds & provenance',
    href: '/records',
    icon: FileHeart,
    iconBg: 'bg-[#073B8C] text-white',
    cardBg: 'border-[#C9DDF7] bg-[#F2F7FF]',
  },
  {
    title: 'My Recovery Journey',
    shortDesc: 'Concern → care → follow-up → outcomes',
    href: '/daily-care',
    icon: HeartPulse,
    iconBg: 'bg-[#F5654A] text-white',
    cardBg: 'border-[#FFB8AC] bg-[#FFF5F3]',
  },
  {
    title: 'My Care Circle',
    shortDesc: 'Granular, revocable family & carer access',
    href: '/caregiver',
    icon: HeartHandshake,
    iconBg: 'bg-[#F59E0B] text-white',
    cardBg: 'border-[#FFE082] bg-[#FFFDF2]',
  },
  {
    title: 'My Health Connect',
    shortDesc: 'Patients, doctors, pharmacy & mobility connected',
    href: '/partners',
    icon: Users,
    iconBg: 'bg-[#00A8E8] text-white',
    cardBg: 'border-[#B6E3FB] bg-[#F2FBFF]',
  },
  {
    title: 'My Comfort Intelligence',
    shortDesc: 'Standard, Extra Comfort & voice-friendly modes',
    href: '/more',
    icon: Accessibility,
    iconBg: 'bg-[#4F46E5] text-white',
    cardBg: 'border-[#C7D2FE] bg-[#F5F7FF]',
  },
  {
    title: 'My Prevention & Wellness',
    shortDesc: 'Check-ups, vaccines, hydration & sleep',
    href: '/health-tips',
    icon: Sparkles,
    iconBg: 'bg-[#10B981] text-white',
    cardBg: 'border-[#9FEAB8] bg-[#F3FCF6]',
  },
  {
    title: 'My Health Timeline',
    shortDesc: 'Visits, symptoms, tests & treatments in order',
    href: '/insights',
    icon: CalendarClock,
    iconBg: 'bg-[#0284C7] text-white',
    cardBg: 'border-[#BAE6FD] bg-[#F0F9FF]',
  },
  {
    title: 'Travel & Across Borders',
    shortDesc: 'Portable summaries, units & languages',
    href: '/records',
    icon: MapPin,
    iconBg: 'bg-[#0D47A1] text-white',
    cardBg: 'border-[#C9DDF7] bg-[#F4F8FF]',
  },
  {
    title: 'My Health Anywhere',
    shortDesc: 'Low-bandwidth UX & planned offline sync',
    href: '/more',
    icon: WifiOff,
    iconBg: 'bg-[#334155] text-white',
    cardBg: 'border-[#CBD5E1] bg-[#F8FAFC]',
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-brand-canvas to-brand-light-blue">
      <div className="h-1.5 w-full bg-gradient-to-r from-[#073B8C] via-[#00B8E6] via-[#39D353] to-[#FFB800] animate-gradient-x" />
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <BrandLogo variant="horizontal" className="h-10 w-auto sm:h-11" priority />
        <div className="flex items-center gap-2.5">
          <Badge tone="green" className="animate-soft-glow">Free Worldwide</Badge>
          <Link href="/partners">
            <Button variant="outline" size="sm">
              All 18 Roles
            </Button>
          </Link>
          <Link href="#choose-role">
            <Button variant="coral" size="sm">
              Sign Up / Sign In
            </Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-10 px-4 pb-16 pt-4 sm:px-6 lg:px-8">
        <Card surface="white" padding="lg" className="relative overflow-hidden animate-scale-in">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="indigo">Your Health. Our Priority.</Badge>
                <Badge tone="blue">One Global Core</Badge>
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-brand-deep-blue sm:text-4xl">
                Your Health, Everywhere. Your Journey, Connected.
              </h1>
              <p className="text-sm text-brand-body sm:text-base">
                One global healthcare ecosystem for healthy living, care, recovery, families, doctors, pharmacies, mobility escorts, and wellness partners — configured per country without splitting the app.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="#choose-role">
                  <Button variant="coral" size="md">
                    <Users className="h-4 w-4" />
                    <span>Sign Up / Choose Role</span>
                  </Button>
                </Link>
                <Link href="/dashboard">
                  <Button variant="primary" size="md">
                    Open Patient Dashboard
                  </Button>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:w-80">
              <div className="flex flex-col items-center gap-1.5 rounded-brand bg-[#E8F3FF] p-4 text-center interactive-card animate-float-soft">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#073B8C] text-white">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <span className="text-xs font-bold text-[#073B8C]">Private Vault</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 rounded-brand bg-[#E6FAEE] p-4 text-center interactive-card animate-float-soft" style={{ animationDelay: '0.6s' }}>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#10B981] text-white">
                  <Globe2 className="h-5 w-5" />
                </span>
                <span className="text-xs font-bold text-[#047857]">Country-Ready</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 rounded-brand bg-[#FFEBE8] p-4 text-center interactive-card animate-float-soft" style={{ animationDelay: '1.1s' }}>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F5654A] text-white">
                  <Stethoscope className="h-5 w-5" />
                </span>
                <span className="text-xs font-bold text-[#B8321B]">18 Canonical Roles</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 rounded-brand bg-[#FFF5D6] p-4 text-center interactive-card animate-float-soft" style={{ animationDelay: '1.6s' }}>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F59E0B] text-white">
                  <Sparkles className="h-5 w-5" />
                </span>
                <span className="text-xs font-bold text-[#92400E]">Useful Every Day</span>
              </div>
            </div>
          </div>
        </Card>

        <section id="choose-role" aria-label="Choose Your Role" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-brand-deep-blue">
                Sign Up or Sign In — Choose Your Role
              </h2>
              <p className="text-xs text-brand-body">
                All 18 canonical roles across 4 groups, each with least-privilege access and instant consent revocation.
              </p>
            </div>
            <Link
              href="/partners#all-18-roles"
              className="text-xs font-bold text-brand-deep-blue underline hover:no-underline"
            >
              View Full 18-Role Directory
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4 motion-stagger">
            {ROLE_SIGNUP_CARDS.map((role) => {
              const Icon = role.icon;
              return (
                <Link key={role.title} href={role.href} className="group block">
                  <Card
                    surface="white"
                    padding="md"
                    interactive
                    className={`h-full border-2 ${role.borderBg}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-110 group-hover:rotate-3 ${role.iconBg}`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <Badge tone={role.badgeTone}>{role.badge}</Badge>
                    </div>
                    <h3 className="mt-3 text-sm font-bold text-brand-deep-blue">
                      {role.title}
                    </h3>
                    <p className="mt-1 text-xs text-brand-body">{role.shortDesc}</p>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        <section aria-label="Signature Platform Journeys" className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-brand-deep-blue">
              Signature Health Journeys
            </h2>
            <p className="text-xs text-brand-body">
              Designed around real lives — useful when healthy, supportive when recovering, and connected across borders.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 motion-stagger">
            {SIGNATURE_FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.title} href={item.href} className="group block">
                  <Card
                    surface="white"
                    padding="md"
                    interactive
                    className={`h-full border-2 ${item.cardBg}`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 ${item.iconBg}`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-brand-deep-blue">
                          {item.title}
                        </h3>
                        <p className="text-xs text-brand-body">{item.shortDesc}</p>
                      </div>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        <footer className="rounded-brand-lg border border-brand-border bg-white px-5 py-4 text-xs text-brand-muted">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-brand-deep-blue">
              Essential patient access is free worldwide. Payments are disabled ($0).
            </span>
            <span>
              AI summarises &amp; flags for clinician review only — never diagnoses or prescribes. Mobility is non-clinical and does not dispatch ambulances.
            </span>
          </div>
        </footer>
      </main>
    </div>
  );
}
