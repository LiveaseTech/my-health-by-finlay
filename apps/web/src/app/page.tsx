import Link from 'next/link';
import {
  Accessibility,
  FileHeart,
  HeartPulse,
  Pill,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

const VISUAL_QUICK_ACTIONS = [
  {
    title: 'My Records & Share',
    shortDesc: 'Upload labs & share with doctors',
    href: '/records',
    icon: FileHeart,
    cardBg: 'border-[#C9DDF7] bg-[#E8F3FF]',
    iconBg: 'bg-[#0D47A1] text-white',
    badge: 'Easy Share',
    badgeTone: 'blue' as const,
  },
  {
    title: 'Health Dashboard',
    shortDesc: 'Medicines, doctors & reminders',
    href: '/dashboard',
    icon: HeartPulse,
    cardBg: 'border-[#FFB8AC] bg-[#FFEBE8]',
    iconBg: 'bg-[#F5654A] text-white',
    badge: '6 Services',
    badgeTone: 'coral' as const,
  },
  {
    title: 'Family Care',
    shortDesc: 'Parents, children & carers',
    href: '/caregiver',
    icon: Users,
    cardBg: 'border-[#FFE082] bg-[#FFF5D6]',
    iconBg: 'bg-[#F59E0B] text-white',
    badge: 'Together',
    badgeTone: 'amber' as const,
  },
  {
    title: 'Daily Health Tips',
    shortDesc: 'Free wellness & check-ups',
    href: '/health-tips',
    icon: Sparkles,
    cardBg: 'border-[#9FEAB8] bg-[#E6FAEE]',
    iconBg: 'bg-[#10B981] text-white',
    badge: 'Free',
    badgeTone: 'green' as const,
  },
];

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
    shortDesc: 'Allergy checks, refills & order dispatch',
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
    badge: 'Wellness',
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
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-brand-canvas to-brand-light-blue">
      <div className="h-1.5 w-full bg-gradient-to-r from-[#0D47A1] via-[#00A8E8] via-[#10B981] to-[#F5654A]" />
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <BrandLogo variant="horizontal" className="h-10 w-auto sm:h-11" priority />
        <div className="flex items-center gap-2.5">
          <Badge tone="green">Free Worldwide</Badge>
          <Link href="/partners">
            <Button variant="outline" size="sm">
              All Portals
            </Button>
          </Link>
          <Link href="#choose-role">
            <Button variant="coral" size="sm">
              Sign Up / Sign In
            </Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 pb-16 pt-4 sm:px-6 lg:px-8">
        <Card surface="white" padding="lg" className="relative overflow-hidden">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <Badge tone="indigo" className="mb-3">
                Your Health. Our Priority.
              </Badge>
              <h1 className="text-3xl font-bold tracking-tight text-brand-deep-blue sm:text-4xl">
                Simple, Safe Care for You &amp; Your Family
              </h1>
              <p className="mt-2 text-sm text-brand-body sm:text-base">
                One connected platform for patients, caregivers, doctors, pharmacies, mobility escorts, and wellness partners.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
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
              <div className="flex flex-col items-center gap-1.5 rounded-brand bg-[#E8F3FF] p-4 text-center">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#0D47A1] text-white">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <span className="text-xs font-bold text-[#0D47A1]">Private Vault</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 rounded-brand bg-[#FFEBE8] p-4 text-center">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F5654A] text-white">
                  <Stethoscope className="h-5 w-5" />
                </span>
                <span className="text-xs font-bold text-[#B8321B]">All 18 Roles</span>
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
                Every user group has its own dedicated sign-in and workspace with least-privilege access.
              </p>
            </div>
            <Link
              href="/partners"
              className="text-xs font-bold text-brand-deep-blue underline hover:no-underline"
            >
              Open Full Partner Directory
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {ROLE_SIGNUP_CARDS.map((role) => {
              const Icon = role.icon;
              return (
                <Link key={role.title} href={role.href} className="block">
                  <Card
                    surface="white"
                    padding="md"
                    className={`h-full border-2 transition hover:-translate-y-0.5 hover:shadow-brand-card-hover ${role.borderBg}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${role.iconBg}`}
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

        <section aria-label="Quick Health Actions" className="space-y-4">
          <h2 className="text-lg font-bold text-brand-deep-blue">
            Patient Quick Actions
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VISUAL_QUICK_ACTIONS.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.title} href={item.href}>
                  <Card
                    surface="white"
                    padding="md"
                    className={`h-full border-2 transition hover:-translate-y-0.5 hover:shadow-brand-card-hover ${item.cardBg}`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${item.iconBg}`}
                      >
                        <Icon className="h-6 w-6" />
                      </span>
                      <Badge tone={item.badgeTone}>{item.badge}</Badge>
                    </div>
                    <h3 className="mt-4 text-base font-bold text-brand-deep-blue">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-brand-body">
                      {item.shortDesc}
                    </p>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
