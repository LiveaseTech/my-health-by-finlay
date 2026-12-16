'use client';

import { AppShell } from '@/components/layout/AppShell';
import { MobilityDispatchConsole } from '@/components/care/MobilityDispatchConsole';
import { StepGuide } from '@/components/ui/StepGuide';
import { AuthGuard } from '@/features/auth';

export default function MobilityPartnerPage() {
  return (
    <AppShell pageTitle="Mobility & SOS Dispatch Console">
      <AuthGuard
        allowedRoles={['MOBILITY_VENDOR', 'SUPER_ADMIN', 'OPS_ADMIN']}
        sectionLabel="Mobility & SOS Dispatch Console"
        loginHref="/partner/mobility/login"
      >
        <div className="space-y-5">
          <StepGuide
            heading="Mobility Dispatch Guide (3 easy steps)"
            currentStep={1}
            steps={[
              {
                title: 'Handle Silent SOS First',
                helperText: 'Red SOS cards show unresponsive patients & emergency contacts.',
              },
              {
                title: 'Assign Fleet / Escort',
                helperText: 'Dispatch an ambulance, wheelchair car, or Helpful Hands escort.',
              },
              {
                title: 'Update Live Arrival',
                helperText: 'Tap En Route and Arrived to keep family & doctors informed.',
              },
            ]}
            nextActionTip="Check the top Priority 1 Silent SOS section first before scheduled wheelchair rides."
          />
          <MobilityDispatchConsole />
        </div>
      </AuthGuard>
    </AppShell>
  );
}
