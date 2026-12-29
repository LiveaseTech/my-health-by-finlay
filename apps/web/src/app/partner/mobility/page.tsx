'use client';

import { AppShell } from '@/components/layout/AppShell';
import { LiveWorkflowTracker } from '@/components/care/LiveWorkflowTracker';
import { MobilityDispatchConsole } from '@/components/care/MobilityDispatchConsole';
import { RoleResponsibilityBanner } from '@/components/ui/RoleResponsibilityBanner';
import { StepGuide } from '@/components/ui/StepGuide';
import { AuthGuard } from '@/features/auth';

export default function MobilityPartnerPage() {
  return (
    <AppShell pageTitle="Mobility & Helpful Hands Console">
      <AuthGuard
        allowedRoles={['MOBILITY_VENDOR', 'SUPER_ADMIN', 'OPS_ADMIN']}
        sectionLabel="Mobility & Helpful Hands Console"
        loginHref="/partner/mobility/login"
      >
        <div className="space-y-5">
          <RoleResponsibilityBanner
            roleLabel="Mobility & Helpful Hands"
            roleBadge="MOBILITY_VENDOR · Non-Clinical"
            canView="Pickup/destination logistics and neutral accessibility tags only."
            canAct="Accept requests or mark Partner Unavailable for wheelchair/escort trips."
            canSubmitOrConfirm="Confirm En Route, Arrived, and Completed trip status."
            blocked="Zero medical PHI. Does not dispatch ambulances or emergency services."
          />
          <StepGuide
            heading="Mobility Dispatch Guide (3 easy steps)"
            currentStep={1}
            steps={[
              {
                title: 'Review Logistics',
                helperText: 'Check pickup, destination, and wheelchair/escort requirement.',
              },
              {
                title: 'Assign Fleet / Escort',
                helperText: 'Accept a wheelchair car or Helpful Hands escort request.',
              },
              {
                title: 'Update Live Arrival',
                helperText: 'Tap En Route, Arrived, and Completed to update the patient.',
              },
            ]}
            nextActionTip="Non-clinical support only. For medical emergencies, patients contact local emergency services directly."
          />
          <LiveWorkflowTracker
            heading="Mobility & Helpful Hands Live Dispatch Pipeline"
            viewerRole="MOBILITY_VENDOR"
            viewerLabel="Mobility Partner"
            allowedTypes={['MOBILITY_ESCORT']}
          />
          <MobilityDispatchConsole />
        </div>
      </AuthGuard>
    </AppShell>
  );
}
