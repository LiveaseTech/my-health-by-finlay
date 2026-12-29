'use client';

import { AppShell } from '@/components/layout/AppShell';
import { LiveWorkflowTracker } from '@/components/care/LiveWorkflowTracker';
import { PharmacyFulfillmentConsole } from '@/components/care/PharmacyFulfillmentConsole';
import { RoleResponsibilityBanner } from '@/components/ui/RoleResponsibilityBanner';
import { StepGuide } from '@/components/ui/StepGuide';
import { AuthGuard } from '@/features/auth';

export default function PharmacyPartnerPage() {
  return (
    <AppShell pageTitle="Pharmacy Fulfillment Console">
      <AuthGuard
        allowedRoles={['PHARMACY_VENDOR', 'SUPER_ADMIN', 'OPS_ADMIN']}
        sectionLabel="Pharmacy Fulfillment Console"
        loginHref="/partner/pharmacy/login"
      >
        <div className="space-y-5">
          <RoleResponsibilityBanner
            roleLabel="Pharmacy Partner"
            roleBadge="PHARMACY_VENDOR"
            canView="Assigned e-prescriptions and MEDICINE allergy flags only."
            canAct="Place allergy-check hold, prepare orders, and flag unavailable stock."
            canSubmitOrConfirm="Confirm Ready for Pickup, Out for Delivery, Delivered, or Rejected."
            blocked="Food allergies, clinical notes, diagnoses, and full patient charts."
          />
          <StepGuide
            heading="Pharmacy Queue Guide (3 easy steps)"
            currentStep={1}
            steps={[
              {
                title: 'Check Allergy Shield',
                helperText: 'Verify zero allergy conflict before packing medicine.',
              },
              {
                title: 'Pack Prescription',
                helperText: 'Advance approved orders from Allergy Verified to Packing.',
              },
              {
                title: 'Dispatch Delivery',
                helperText: 'Send rider and notify patient & doctor on refill due date.',
              },
            ]}
            nextActionTip="Tap the next action button on any green Allergy-Verified order below."
          />
          <LiveWorkflowTracker
            heading="Pharmacy Connected Refill Pipeline"
            viewerRole="PHARMACY_VENDOR"
            viewerLabel="Pharmacy Partner"
            allowedTypes={['PHARMACY_REFILL']}
          />
          <PharmacyFulfillmentConsole />
        </div>
      </AuthGuard>
    </AppShell>
  );
}
