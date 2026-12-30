import Link from 'next/link';
import {
  Accessibility,
  ArrowRight,
  CalendarClock,
  FileHeart,
  HeartHandshake,
  HeartPulse,
  MapPin,
  Sparkles,
  Users,
  WifiOff,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Button } from '@/components/ui/Button';
import { Hero3DCard } from '@/components/ui/Hero3DCard';
import { ScrollReveal } from '@/components/ui/ScrollReveal';

const KINETIC_ITEMS = [
  'My Lifetime Health Passport',
  'Low-Effort Symptom Checks',
  'Daily Care & Reminders',
  'Consent-First Care Circle',
  'Extra Comfort Mode',
  'One Global Core',
  'Free for Patients Worldwide',
];

const BENTO_JOURNEYS = [
  {
    title: 'My Lifetime Health Passport',
    shortDesc: 'Keep your own records, labs, medications, and sharing history in one private place — with full provenance and instant revocation.',
    href: '/records',
    icon: FileHeart,
    iconBg: 'bg-[#073B8C] text-white',
    tint: 'from-[#E8F3FF]/90 to-white/75 border-[#C9DDF7]',
    span: 'sm:col-span-2 lg:col-span-2',
    badge: 'Core Vault',
    badgeTone: 'blue' as const,
  },
  {
    title: 'My Recovery Journey',
    shortDesc: 'Report symptoms fast, check in daily, and track recovery timelines.',
    href: '/daily-care',
    icon: HeartPulse,
    iconBg: 'bg-[#F5654A] text-white',
    tint: 'from-[#FFEBE8]/90 to-white/75 border-[#FFB8AC]',
    span: 'sm:col-span-1 lg:col-span-1',
    badge: 'Daily Care',
    badgeTone: 'coral' as const,
  },
  {
    title: 'My Care Circle',
    shortDesc: 'Invite trusted family carers with granular, revocable permissions.',
    href: '/caregiver',
    icon: HeartHandshake,
    iconBg: 'bg-[#F59E0B] text-white',
    tint: 'from-[#FFF5D6]/90 to-white/75 border-[#FFE082]',
    span: 'sm:col-span-1 lg:col-span-1',
    badge: 'Consent Only',
    badgeTone: 'amber' as const,
  },
  {
    title: 'My Prevention & Wellness',
    shortDesc: 'Check-ups, vaccines, sleep & hydration reminders.',
    href: '/health-tips',
    icon: Sparkles,
    iconBg: 'bg-[#10B981] text-white',
    tint: 'from-[#E6FAEE]/90 to-white/75 border-[#9FEAB8]',
    span: 'sm:col-span-1 lg:col-span-1',
    badge: 'Every Day',
    badgeTone: 'green' as const,
  },
  {
    title: 'My Health Timeline',
    shortDesc: 'Consultations, symptoms, tests & treatments in order.',
    href: '/insights',
    icon: CalendarClock,
    iconBg: 'bg-[#0284C7] text-white',
    tint: 'from-[#E0F7FD]/90 to-white/75 border-[#BAE6FD]',
    span: 'sm:col-span-1 lg:col-span-1',
    badge: 'Timeline',
    badgeTone: 'cyan' as const,
  },
  {
    title: 'My Comfort Intelligence',
    shortDesc: 'Standard, Extra Comfort & voice-friendly modes designed for low effort and accessibility.',
    href: '/more',
    icon: Accessibility,
    iconBg: 'bg-[#4F46E5] text-white',
    tint: 'from-[#EEF2FF]/90 to-white/75 border-[#C7D2FE]',
    span: 'sm:col-span-2 lg:col-span-2',
    badge: 'Accessible',
    badgeTone: 'indigo' as const,
  },
  {
    title: 'Travel & Across Borders',
    shortDesc: 'Portable summaries, units & languages wherever you go.',
    href: '/records',
    icon: MapPin,
    iconBg: 'bg-[#0D47A1] text-white',
    tint: 'from-[#E8F3FF]/85 to-white/75 border-[#C9DDF7]',
    span: 'sm:col-span-1 lg:col-span-2',
    badge: 'Global',
    badgeTone: 'blue' as const,
  },
  {
    title: 'My Health Anywhere',
    shortDesc: 'Low-bandwidth UX & planned offline-ready sync.',
    href: '/more',
    icon: WifiOff,
    iconBg: 'bg-[#334155] text-white',
    tint: 'from-[#F1F5F9]/90 to-white/75 border-[#CBD5E1]',
    span: 'sm:col-span-1 lg:col-span-2',
    badge: 'Low Bandwidth',
    badgeTone: 'indigo' as const,
  },
];

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-gradient-to-b from-white via-brand-canvas to-brand-light-blue">
      {/* Ambient background orbs for true Glassmorphism depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-24 -left-24 h-80 w-80 rounded-full bg-[#00B8E6]/20 blur-3xl animate-orb-drift"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-48 -right-20 h-96 w-96 rounded-full bg-[#39D353]/15 blur-3xl animate-orb-drift"
        style={{ animationDelay: '2.5s' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-10 left-1/3 h-72 w-72 rounded-full bg-[#F5654A]/12 blur-3xl animate-orb-drift"
        style={{ animationDelay: '4.5s' }}
      />

      <div className="relative z-10 h-1.5 w-full bg-gradient-to-r from-[#073B8C] via-[#00B8E6] via-[#39D353] to-[#FFB800] animate-gradient-x" />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <BrandLogo variant="horizontal" className="h-10 w-auto sm:h-11" priority />
        <div className="flex items-center gap-2.5">
          <Badge tone="green" className="animate-soft-glow">
            Free for Patients
          </Badge>
          <Link href="/login">
            <Button variant="coral" size="sm" className="btn-sheen">
              Patient Sign Up / Sign In
            </Button>
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl space-y-10 px-4 pb-16 pt-4 sm:px-6 lg:px-8">
        {/* Glass + 3D Hero */}
        <section className="glass-card relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10 animate-scale-in">
          <div className="flex flex-col items-center justify-between gap-8 lg:flex-row">
            <div className="max-w-xl space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="indigo">Your Health. Our Priority.</Badge>
                <Badge tone="blue">One Global Core</Badge>
              </div>
              <h1 className="kinetic-headline text-3xl font-bold tracking-tight sm:text-5xl sm:leading-[1.12]">
                Your Health, Everywhere. Your Journey, Connected.
              </h1>
              <p className="text-sm text-brand-body sm:text-base">
                Your private patient space. Track symptoms, manage medications, control who sees your records, and request appointments or assistance — you always stay in control.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/login">
                  <Button variant="coral" size="md" className="btn-sheen">
                    <Users className="h-4 w-4" />
                    <span>Create Patient Account</span>
                  </Button>
                </Link>
                <Link href="/dashboard">
                  <Button variant="primary" size="md" className="btn-sheen">
                    <span>Open Patient Dashboard</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>

            <Hero3DCard />
          </div>
        </section>

        {/* Kinetic Typography Marquee Ticker */}
        <div className="overflow-hidden rounded-full border border-white/80 bg-white/70 py-2.5 shadow-sm backdrop-blur-md">
          <div className="animate-marquee flex items-center gap-8 whitespace-nowrap text-xs font-bold uppercase tracking-wider text-[#073B8C]">
            {[...KINETIC_ITEMS, ...KINETIC_ITEMS].map((text, idx) => (
              <span key={`${text}-${idx}`} className="inline-flex items-center gap-3">
                <span>{text}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#00B8E6]" />
              </span>
            ))}
          </div>
        </div>

        {/* Scroll-Animated Glass Bento Grid */}
        <ScrollReveal>
          <section aria-label="Patient Health Journeys" className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-brand-deep-blue sm:text-2xl">
                Your Patient Journeys
              </h2>
              <p className="text-xs text-brand-body">
                Only patient-owned tools are shown here. Doctors, pharmacies, mobility vendors, and admins sign in through separate isolated portals.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 motion-stagger">
              {BENTO_JOURNEYS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.title}
                    href={item.href}
                    className={`group block ${item.span}`}
                  >
                    <div
                      className={`interactive-card flex h-full flex-col justify-between gap-4 rounded-3xl border-2 bg-gradient-to-br p-5 backdrop-blur-md ${item.tint}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-sm transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 ${item.iconBg}`}
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        <Badge tone={item.badgeTone}>{item.badge}</Badge>
                      </div>
                      <div>
                        <h3 className="flex items-center justify-between text-base font-bold text-brand-deep-blue">
                          <span>{item.title}</span>
                          <ArrowRight className="h-4 w-4 opacity-0 transition-all duration-200 group-hover:translate-x-1 group-hover:opacity-100" />
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-brand-body">
                          {item.shortDesc}
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </ScrollReveal>

        {/* Scroll-Animated Footer */}
        <ScrollReveal delayMs={80}>
          <footer className="glass-card space-y-3 rounded-3xl px-5 py-4 text-xs text-brand-muted">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-brand-deep-blue">
                Essential patient access is free worldwide. Payments are disabled ($0).
              </span>
              <span>
                AI summarises &amp; flags for clinician review only — never diagnoses or prescribes.
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-brand-border/70 pt-3">
              <span>
                Are you a licensed Doctor, Clinic, Pharmacy, Mobility, or Wellness partner?
              </span>
              <Link
                href="/partners"
                className="font-bold text-brand-deep-blue underline hover:no-underline"
              >
                Partner Sign-In (Separate Isolated Portals)
              </Link>
            </div>
          </footer>
        </ScrollReveal>
      </main>
    </div>
  );
}
