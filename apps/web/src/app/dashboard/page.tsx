import Link from 'next/link';
import { Calendar, HeartPulse, MapPin, ShieldCheck } from 'lucide-react';
import { NearbyDoctorsFinder } from '@/components/care/NearbyDoctorsFinder';
import { PatientCareLoop } from '@/components/care/PatientCareLoop';
import { DashboardTilesGrid } from '@/components/dashboard/DashboardTilesGrid';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export default function DashboardPage() {
  return (
    <AppShell pageTitle="Daily Health & 3D Care">
      <div className="space-y-4">
        {/* Compact Single-Row #1 Daily Record Header Strip */}
        <Card
          surface="white"
          padding="sm"
          className="border-t-4 border-t-[#10B981] bg-gradient-to-r from-[#E6FAEE] via-white to-[#E8F3FF] px-4 py-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#10B981] text-white">
                <HeartPulse className="h-4 w-4" />
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-sm font-bold text-brand-deep-blue sm:text-base">
                  Daily Symptom Record &amp; 3D Care
                </h1>
                <Badge tone="green">Medical or Not</Badge>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link href="/daily-care">
                <Button variant="green" size="sm">
                  <HeartPulse className="h-3.5 w-3.5" />
                  <span>Daily Records</span>
                </Button>
              </Link>
              <a href="#nearby-doctors">
                <Button variant="cyan" size="sm">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>Nearby Doctors</span>
                </Button>
              </a>
              <Link href="/records">
                <Button variant="outline" size="sm">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Past Records</span>
                </Button>
              </Link>
            </div>
          </div>
        </Card>

        {/* 3D Body Check (Zoom + 360 Turn + Instant Self-Care + Optional Doctor Send) */}
        <PatientCareLoop />

        {/* Nearby Available Doctors & Clinics Search */}
        <NearbyDoctorsFinder />

        {/* 6 Colourful Service Cards */}
        <section aria-labelledby="dashboard-features-heading">
          <div className="mb-4 flex items-center justify-between">
            <h2
              id="dashboard-features-heading"
              className="text-lg font-bold text-brand-deep-blue sm:text-xl"
            >
              Quick Health Tools
            </h2>
            <span className="text-xs font-semibold text-brand-muted">
              6 Services
            </span>
          </div>

          <DashboardTilesGrid />
        </section>

        {/* Privacy Strip */}
        <Card surface="light-blue" padding="md">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-brand-deep-blue shadow-sm">
                <ShieldCheck className="h-5 w-5 text-brand-green" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-brand-deep-blue">
                  Your Medical History Stays Private
                </h3>
                <p className="mt-0.5 text-xs text-brand-body">
                  Records and symptoms are shared only when you approve. Free worldwide at launch.
                </p>
              </div>
            </div>
            <Badge tone="amber" className="self-start sm:self-center">
              $0 Free Launch
            </Badge>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
