'use client';

import { AppShell } from '@/components/layout/AppShell';
import { CaregiverHub } from '@/components/care/CaregiverHub';
import { LiveWorkflowTracker } from '@/components/care/LiveWorkflowTracker';
import { RoleResponsibilityBanner } from '@/components/ui/RoleResponsibilityBanner';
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
          <RoleResponsibilityBanner
            roleLabel="Family Carer / Relative"
            roleBadge="FAMILY_CARER · Consent Scoped"
            canView="Only the specific patient info and med reminders explicitly shared."
            canAct="Request authorised non-clinical transport or manage shared appointments."
            canSubmitOrConfirm="Submit permitted check-in responses or manual SOS where authorised."
            blocked="Unconsented records, prescribing, changing doses, or overriding revocation."
          />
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
                title: 'Log or Request',
                helperText: 'Submit permitted check-in, view reminders, or send manual SOS request.',
              },
            ]}
            nextActionTip="Select the family member you are helping right now before updating records."
          />
          <LiveWorkflowTracker
            heading="Family Connected Requests & Reminders"
            viewerRole="PATIENT"
            viewerLabel="Patient / Family Carer"
            allowedTypes={['APPOINTMENT', 'PHARMACY_REFILL', 'MOBILITY_ESCORT', 'WELLNESS_REFERRAL']}
          />
          <CaregiverHub />
        </div>
      </AuthGuard>
    </AppShell>
  );
}
