import Link from 'next/link';
import {
  Accessibility,
  CalendarClock,
  FileHeart,
  Globe2,
  HeartHandshake,
  HeartPulse,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
  WifiOff,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

const PATIENT_JOURNEYS = [
  {
    title: 'My Lifetime Health Passport',
    shortDesc: 'Your own records, labs, meds & sharing history',
    href: '/records',
    icon: FileHeart,
    iconBg: 'bg-[#073B8C] text-white',
    cardBg: 'border-[#C9DDF7] bg-[#F2F7FF]',
  },
  {
    title: 'My Recovery Journey',
    shortDesc: 'Report symptoms, check in & track recovery',
    href: '/daily-care',
    icon: HeartPulse,
    iconBg: 'bg-[#F5654A] text-white',
    cardBg: 'border-[#FFB8AC] bg-[#FFF5F3]',
  },
  {
    title: 'My Care Circle',
    shortDesc: 'Invite family carers & revoke access anytime',
    href: '/caregiver',
    icon: HeartHandshake,
    iconBg: 'bg-[#F59E0B] text-white',
    cardBg: 'border-[#FFE082] bg-[#FFFDF2]',
  },
  {
    title: 'My Prevention & Wellness',
    shortDesc: 'Check-ups, vaccines, sleep & hydration',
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
    title: 'My Comfort Intelligence',
    shortDesc: 'Standard, Extra Comfort & voice-friendly modes',
    href: '/more',
    icon: Accessibility,
    iconBg: 'bg-[#4F46E5] text-white',
    cardBg: 'border-[#C7D2FE] bg-[#F5F7FF]',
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
          <Badge tone="green" className="animate-soft-glow">Free for Patients</Badge>
          <Link href="/login">
            <Button variant="coral" size="sm">
              Patient Sign Up / Sign In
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
                Your private patient space. Track symptoms, manage medications, control who sees your records, and request appointments or assistance — you always stay in control.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/login">
                  <Button variant="coral" size="md">
                    <Users className="h-4 w-4" />
                    <span>Create Patient Account</span>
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
                <span className="text-xs font-bold text-[#073B8C]">You Own Your Data</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 rounded-brand bg-[#E6FAEE] p-4 text-center interactive-card animate-float-soft" style={{ animationDelay: '0.6s' }}>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#10B981] text-white">
                  <Globe2 className="h-5 w-5" />
                </span>
                <span className="text-xs font-bold text-[#047857]">Country-Ready</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 rounded-brand bg-[#FFEBE8] p-4 text-center interactive-card animate-float-soft" style={{ animationDelay: '1.1s' }}>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F5654A] text-white">
                  <HeartPulse className="h-5 w-5" />
                </span>
                <span className="text-xs font-bold text-[#B8321B]">Low-Effort Care</span>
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

        <section aria-label="Patient Health Journeys" className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-brand-deep-blue">
              Your Patient Journeys
            </h2>
            <p className="text-xs text-brand-body">
              Only patient-owned tools are shown here. Doctors, pharmacies, mobility vendors, and admins sign in through separate isolated portals.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4 motion-stagger">
            {PATIENT_JOURNEYS.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.title} href={item.href} className="group block">
                  <Card
                    surface="white"
                    padding="md"
                    interactive
                    className={`h-full border-2 ${item.cardBg}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 ${item.iconBg}`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                    </div>
                    <h3 className="mt-3 text-sm font-bold text-brand-deep-blue">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-brand-body">{item.shortDesc}</p>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        <footer className="space-y-3 rounded-brand-lg border border-brand-border bg-white px-5 py-4 text-xs text-brand-muted">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-brand-deep-blue">
              Essential patient access is free worldwide. Payments are disabled ($0).
            </span>
            <span>
              AI summarises &amp; flags for clinician review only — never diagnoses or prescribes.
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-brand-border pt-3">
            <span>Are you a licensed Doctor, Clinic, Pharmacy, Mobility, or Wellness partner?</span>
            <Link
              href="/partners"
              className="font-bold text-brand-deep-blue underline hover:no-underline"
            >
              Partner Sign-In (Separate Isolated Portals)
            </Link>
          </div>
        </footer>
      </main>
    </div>
  );
}
