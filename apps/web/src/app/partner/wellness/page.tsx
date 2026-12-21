'use client';

import { AppShell } from '@/components/layout/AppShell';
import { WellnessPartnerConsole } from '@/components/care/WellnessPartnerConsole';
import { StepGuide } from '@/components/ui/StepGuide';
import { AuthGuard } from '@/features/auth';

export default function WellnessPartnerPage() {
  return (
    <AppShell pageTitle="Wellness, Psychologist & Alternative Clinic">
      <AuthGuard
        allowedRoles={[
          'WELLNESS_PROVIDER',
          'CLINICIAN',
          'CLINICAL_ASSISTANT',
          'SUPER_ADMIN',
          'OPS_ADMIN',
        ]}
        sectionLabel="Wellness & Therapy Clinic Console"
        loginHref="/partner/clinician/login"
      >
        <div className="space-y-5">
          <StepGuide
            heading="Wellness & Holistic Care Guide (3 easy steps)"
            currentStep={1}
            steps={[
              {
                title: 'Review Referral',
                helperText: 'See why a patient or doctor requested counseling, yoga, or therapy.',
              },
              {
                title: 'Schedule & Track',
                helperText: 'Tap Book Session and Complete once finished.',
              },
              {
                title: 'Escalate Warning Signs',
                helperText: 'Tap Escalate to Doctor immediately if red-flag pain appears.',
              },
            ]}
            nextActionTip="Tap Book Session or Complete on any patient wellness referral below."
          />
          <WellnessPartnerConsole />
        </div>
      </AuthGuard>
    </AppShell>
  );
}
