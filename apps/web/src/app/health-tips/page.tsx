import Link from 'next/link';
import {
  Activity,
  AlertTriangle,
  Apple,
  Brain,
  Dumbbell,
  HeartHandshake,
  HeartPulse,
  Leaf,
  MapPin,
  Moon,
  ShieldAlert,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

const CARE_PILLARS = [
  {
    title: 'Early Warning Clues',
    hint: 'Catch small recurring pains early',
    icon: AlertTriangle,
    badgeBg: 'bg-[#F5654A] text-white',
    cardBg: 'border-[#FFD2C9] bg-[#FFF7F5]',
    href: '/daily-care',
  },
  {
    title: 'Gut & Food Balance',
    hint: 'Track trigger foods & water daily',
    icon: Apple,
    badgeBg: 'bg-[#10B981] text-white',
    cardBg: 'border-[#A7F3D0] bg-[#ECFDF5]',
    href: '/daily-care',
  },
  {
    title: 'Restorative Sleep',
    hint: 'Log wake-up & night pain clues',
    icon: Moon,
    badgeBg: 'bg-[#6366F1] text-white',
    cardBg: 'border-[#C7D2FE] bg-[#EEF2FF]',
    href: '/daily-care',
  },
  {
    title: 'Gym, Yoga & Exercise',
    hint: 'Daily movement & posture care',
    icon: Dumbbell,
    badgeBg: 'bg-[#00A8E8] text-white',
    cardBg: 'border-[#A7E6FB] bg-[#E8F8FE]',
    href: '/dashboard',
  },
  {
    title: 'Mental Wellbeing',
    hint: 'Stress, mood & psychologist care',
    icon: Brain,
    badgeBg: 'bg-[#8B5CF6] text-white',
    cardBg: 'border-[#DDD6FE] bg-[#F5F3FF]',
    href: '/dashboard#nearby-doctors',
  },
  {
    title: 'Ayurveda & Holistic',
    hint: 'Traditional & integrative options',
    icon: Leaf,
    badgeBg: 'bg-[#059669] text-white',
    cardBg: 'border-[#A7F3D0] bg-[#ECFDF5]',
    href: '/dashboard#nearby-doctors',
  },
  {
    title: 'Physio & Posture',
    hint: 'Back, neck & joint mobility care',
    icon: Activity,
    badgeBg: 'bg-[#F59E0B] text-white',
    cardBg: 'border-[#FDE68A] bg-[#FFFBEB]',
    href: '/dashboard',
  },
  {
    title: 'Emergency Readiness',
    hint: 'Emergency contacts & silent SOS',
    icon: ShieldAlert,
    badgeBg: 'bg-[#DC2626] text-white',
    cardBg: 'border-[#FECACA] bg-[#FFF1EE]',
    href: '/more',
  },
];

export default function HealthTipsPage() {
  return (
    <AppShell pageTitle="Complete Care & Prevention">
      <div className="space-y-5">
        <Card
          surface="white"
          padding="md"
          className="border-t-4 border-t-[#10B981] bg-gradient-to-r from-[#E6FAEE] via-white to-[#E8F3FF]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#10B981] text-white">
                <HeartHandshake className="h-6 w-6" />
              </span>
              <div>
                <Badge tone="green">Free Preventive Guidance</Badge>
                <h1 className="mt-1 text-lg font-bold text-brand-deep-blue sm:text-xl">
                  Complete Care &amp; Daily Prevention
                </h1>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/daily-care">
                <Button variant="green" size="sm">
                  <HeartPulse className="h-4 w-4" />
                  <span>Daily Records</span>
                </Button>
              </Link>
              <Link href="/dashboard#nearby-doctors">
                <Button variant="cyan" size="sm">
                  <MapPin className="h-4 w-4" />
                  <span>Nearby Doctors</span>
                </Button>
              </Link>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CARE_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Link key={pillar.title} href={pillar.href}>
                <Card
                  surface="white"
                  padding="md"
                  className={`h-full border-2 transition hover:-translate-y-0.5 hover:shadow-sm ${pillar.cardBg}`}
                >
                  <div className="flex flex-col items-center gap-2.5 text-center">
                    <span
                      className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl shadow-sm ${pillar.badgeBg}`}
                    >
                      <Icon className="h-6 w-6" />
                    </span>
                    <h2 className="text-sm font-bold text-brand-deep-blue">
                      {pillar.title}
                    </h2>
                    <p className="text-xs font-medium text-brand-muted">
                      {pillar.hint}
                    </p>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
