import { Activity, BarChart3, Calendar, Shield } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export default function InsightsPage() {
  return (
    <AppShell pageTitle="Insights">
      <div className="space-y-6">
        <Card surface="white" padding="lg">
          <Badge tone="cyan">Insights</Badge>
          <h1 className="mt-3 text-2xl font-bold text-brand-deep-blue">
            Personal Health Insights
          </h1>
          <p className="mt-1.5 text-sm text-brand-body">
            Visual trends for appointments, preventive check-ups, and wellness goals
            will appear here once you connect your verified health profile.
          </p>
        </Card>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card surface="tint" padding="md">
            <Activity className="h-6 w-6 text-brand-cyan" />
            <h2 className="mt-3 text-base font-bold text-brand-deep-blue">
              Vital Trends
            </h2>
            <p className="mt-1 text-xs text-brand-muted">
              Ready for authenticated clinical and wearable integrations.
            </p>
          </Card>

          <Card surface="tint" padding="md">
            <Calendar className="h-6 w-6 text-brand-green" />
            <h2 className="mt-3 text-base font-bold text-brand-deep-blue">
              Care Continuity
            </h2>
            <p className="mt-1 text-xs text-brand-muted">
              Track follow-ups and preventive screenings across providers.
            </p>
          </Card>

          <Card surface="tint" padding="md">
            <BarChart3 className="h-6 w-6 text-brand-amber" />
            <h2 className="mt-3 text-base font-bold text-brand-deep-blue">
              Family Overview
            </h2>
            <p className="mt-1 text-xs text-brand-muted">
              Unified care summaries with explicit member consent.
            </p>
          </Card>
        </div>

        <Card surface="light-blue" padding="md">
          <div className="flex items-center gap-3 text-xs font-medium text-brand-deep-blue">
            <Shield className="h-4 w-4 shrink-0 text-brand-cyan" />
            <span>
              No synthetic or real patient health data is displayed in this foundation
              environment.
            </span>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
