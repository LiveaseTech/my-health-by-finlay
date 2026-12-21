import Link from 'next/link';
import {
  FileHeart,
  HeartPulse,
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
    href: '/records',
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

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-brand-canvas to-brand-light-blue">
      <div className="h-1.5 w-full bg-gradient-to-r from-[#0D47A1] via-[#00A8E8] via-[#10B981] to-[#F5654A]" />
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <BrandLogo variant="horizontal" className="h-10 w-auto sm:h-11" priority />
        <div className="flex items-center gap-2.5">
          <Badge tone="green">Free Worldwide</Badge>
          <Link href="/login">
            <Button variant="coral" size="sm">
              Sign In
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
                Keep medical records in one place, assign your doctor, and share history safely in 3 taps.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/records">
                  <Button variant="coral" size="md">
                    <FileHeart className="h-4 w-4" />
                    <span>Records &amp; Share Care</span>
                  </Button>
                </Link>
                <Link href="/dashboard">
                  <Button variant="primary" size="md">
                    Open Health Dashboard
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
                <span className="text-xs font-bold text-[#B8321B]">1-Tap Doctor</span>
              </div>
            </div>
          </div>
        </Card>

        <section aria-label="Quick Health Actions">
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
                    <h2 className="mt-4 text-base font-bold text-brand-deep-blue">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-xs text-brand-body">
                      {item.shortDesc}
                    </p>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-brand-lg border border-brand-border bg-white px-5 py-4 text-xs text-brand-muted">
          <span>Are you a Doctor, Pharmacy, or Mobility Partner?</span>
          <Link
            href="/partner/clinician/login"
            className="font-bold text-brand-deep-blue underline hover:no-underline"
          >
            Go to Partner Sign-In
          </Link>
        </div>
      </main>
    </div>
  );
}
