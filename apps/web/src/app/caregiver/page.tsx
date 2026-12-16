'use client';

import { AppShell } from '@/components/layout/AppShell';
import { CaregiverHub } from '@/components/care/CaregiverHub';
import { StepGuide } from '@/components/ui/StepGuide';
import { AuthGuard } from '@/features/auth';

export default function CaregiverPage() {
  return (
    <AppShell pageTitle="Family Caregiver Hub">
      <AuthGuard
        allowedRoles={['PATIENT', 'FAMILY_CARER', 'SUPER_ADMIN']}
        sectionLabel="Family Caregiver Hub"
        loginHref="/login"
      >
        <div className="space-y-5">
          <StepGuide
            heading="Caregiver Hub (3 easy steps)"
            currentStep={1}
            steps={[
              {
                title: 'Pick Patient',
                helperText: 'Lock onto one family member so records never mix up.',
              },
              {
                title: 'Confirm Consent',
                helperText: 'Verify with Face ID, Fingerprint, or 6-digit SMS OTP.',
              },
              {
                title: 'Log or Alert',
                helperText: 'Log daily check-in, approve refills, or send Silent SOS.',
              },
            ]}
            nextActionTip="Select the family member you are helping right now before updating records."
          />
          <CaregiverHub />
        </div>
      </AuthGuard>
    </AppShell>
  );
}
