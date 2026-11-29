import Link from 'next/link';
import {
  Activity,
  Building2,
  ShieldCheck,
  Smartphone,
  Stethoscope,
  UserCog,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

const PORTAL_ROLES = [
  {
    title: 'Platform Administrators',
    description:
      'Manage global country verification registries, audit logs, and system health.',
    icon: UserCog,
    tone: 'bg-brand-light-blue text-brand-deep-blue',
  },
  {
    title: 'Hospitals & Clinics',
    description:
      'Coordinate facility availability, appointment slots, and regional care directories.',
    icon: Building2,
    tone: 'bg-[#E0F7FD] text-[#007A99]',
  },
  {
    title: 'Doctors & Clinicians',
    description:
      'Review consented patient summaries and manage consultation schedules.',
    icon: Stethoscope,
    tone: 'bg-[#E6FAEA] text-[#177A28]',
  },
  {
    title: 'Operational Management',
    description:
      'Monitor service reliability, compliance readiness, and global launch metrics.',
    icon: Activity,
    tone: 'bg-[#FFF6DB] text-[#8F6500]',
  },
];

export default function ProviderPortalHomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-brand-canvas to-brand-light-blue">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <BrandLogo variant="horizontal" className="h-10 w-auto sm:h-11" priority />
        <div className="flex items-center gap-3">
          <Badge tone="blue">Secondary Web Portal</Badge>
          <Badge tone="green">Shared /api/v1</Badge>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
        <Card surface="white" padding="lg" className="relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-brand-deep-blue via-brand-cyan to-brand-green" />

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <Badge tone="cyan" className="mb-3">
                Provider &amp; Operations Portal
              </Badge>
              <h1 className="text-3xl font-bold tracking-tight text-brand-deep-blue sm:text-4xl">
                My Health by Finlay
                <span className="block text-xl font-semibold text-brand-cyan sm:text-2xl">
                  Your Health. Our Priority.
                </span>
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-brand-body sm:text-base">
                This Next.js web portal is the secondary operational interface for
                platform administrators, hospitals, clinics, doctors, and healthcare
                organisations. Patient and family experiences live in the primary
                React Native + Expo mobile app.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/dashboard">
                  <Button variant="primary" size="md">
                    Open Operations Overview
                  </Button>
                </Link>
                <Link href="/more">
                  <Button variant="outline" size="md">
                    View Region &amp; Safeguards
                  </Button>
                </Link>
              </div>
            </div>

            <Card surface="light-blue" padding="md" className="lg:w-80">
              <div className="flex items-center gap-2 text-brand-deep-blue">
                <Smartphone className="h-5 w-5 text-brand-cyan" />
                <h2 className="text-sm font-bold">Mobile-First Patient App</h2>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-brand-body">
                Patients use the shared Android &amp; iOS Expo app in{' '}
                <code className="rounded bg-white px-1.5 py-0.5 font-semibold text-brand-deep-blue">
                  apps/mobile
                </code>
                . Both apps share the NestJS + PostgreSQL API.
              </p>
            </Card>
          </div>
        </Card>

        <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {PORTAL_ROLES.map((role) => {
            const Icon = role.icon;
            return (
              <Card key={role.title} surface="white" padding="md">
                <div className="flex items-start gap-4">
                  <span
                    className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${role.tone}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-brand-deep-blue">
                      {role.title}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-brand-body">
                      {role.description}
                    </p>
                  </div>
                </div>
              </Card>
            );
          })}
        </section>

        <Card surface="light-blue" padding="md" className="mt-6">
          <div className="flex items-center gap-3 text-xs font-medium text-brand-deep-blue">
            <ShieldCheck className="h-4 w-4 shrink-0 text-brand-green" />
            <span>
              Authenticated provider sign-in and role-based access control will
              connect to the shared NestJS /api/v1 identity infrastructure.
            </span>
          </div>
        </Card>
      </main>
    </div>
  );
}
