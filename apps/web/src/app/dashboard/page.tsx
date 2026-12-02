import Link from 'next/link';
import {
  BellRing,
  CalendarCheck2,
  ChevronRight,
  FileHeart,
  Globe,
  Hospital,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DASHBOARD_FEATURES, type FeatureTileId } from '@/lib/global-config';

const TILE_ICONS: Record<FeatureTileId, typeof FileHeart> = {
  records: FileHeart,
  appointments: CalendarCheck2,
  family: Users,
  'find-care': Hospital,
  reminders: BellRing,
  wellness: Sparkles,
};

export default function DashboardPage() {
  return (
    <AppShell pageTitle="Health Dashboard">
      <div className="space-y-6">
        {/* Welcome Banner */}
        <Card
          surface="white"
          padding="lg"
          className="relative overflow-hidden bg-gradient-to-r from-white via-brand-card-tint to-brand-light-blue"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="blue">Your Health. Our Priority.</Badge>
                <Badge tone="green">Free Global Access</Badge>
              </div>
              <h1 className="mt-3 text-2xl font-bold text-brand-deep-blue sm:text-3xl">
                Welcome to My Health by Finlay
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm text-brand-body">
                Your global health hub for encrypted records, appointments, family care,
                and everyday wellness.
              </p>
            </div>
            <Link href="/more" className="shrink-0">
              <Button variant="cyan" size="md">
                <Globe className="h-4 w-4" />
                <span>Region &amp; ID Setup</span>
              </Button>
            </Link>
          </div>
        </Card>

        {/* 6 Colourful Feature Cards */}
        <section aria-labelledby="dashboard-features-heading">
          <div className="mb-4 flex items-center justify-between">
            <h2
              id="dashboard-features-heading"
              className="text-lg font-bold text-brand-deep-blue sm:text-xl"
            >
              Health Dashboard
            </h2>
            <span className="text-xs font-semibold text-brand-muted">
              6 Core Services
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {DASHBOARD_FEATURES.map((feature) => {
              const Icon = TILE_ICONS[feature.id];
              return (
                <button
                  key={feature.id}
                  type="button"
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
        </section>

        {/* Security & Launch Readiness Strip */}
        <Card surface="light-blue" padding="md">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-brand-deep-blue shadow-sm">
                <ShieldCheck className="h-5 w-5 text-brand-green" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-brand-deep-blue">
                  Privacy-First &amp; Auditable Architecture
                </h3>
                <p className="mt-0.5 text-xs text-brand-body">
                  No patient records or identity documents are exposed in this foundation
                  build. Verification requires an accredited regional identity provider.
                </p>
              </div>
            </div>
            <Badge tone="amber" className="self-start sm:self-center">
              Payments Disabled at Launch
            </Badge>
          </div>
        </Card>

        {/* Secondary Admin & Partner Workspaces */}
        <section aria-label="Operations and Partner Workspaces">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Card surface="white" padding="md">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-brand-deep-blue">
                  Admin &amp; 15-Role RBAC Console
                </h3>
                <Badge tone="blue">Super Admin</Badge>
              </div>
              <p className="mt-1.5 text-xs text-brand-body">
                Manage RBAC permissions, verify Government Health &amp; Welfare
                Schemes, and audit company-owned retention policies.
              </p>
              <Link href="/admin" className="mt-3 inline-block">
                <Button variant="primary" size="sm">
                  Open Admin Console
                </Button>
              </Link>
            </Card>

            <Card surface="white" padding="md">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-brand-deep-blue">
                  Doctor, Pharmacy &amp; Mobility Portals
                </h3>
                <Badge tone="cyan">Partners</Badge>
              </div>
              <p className="mt-1.5 text-xs text-brand-body">
                Inspect simultaneous refill notifications, Family Doctor SOS links,
                pharmacy fulfillment, and ambulance/mobility dispatches.
              </p>
              <Link href="/partners" className="mt-3 inline-block">
                <Button variant="cyan" size="sm">
                  Open Partner Consoles
                </Button>
              </Link>
            </Card>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
