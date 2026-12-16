'use client';

import { AppShell } from '@/components/layout/AppShell';
import { PharmacyFulfillmentConsole } from '@/components/care/PharmacyFulfillmentConsole';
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
          <PharmacyFulfillmentConsole />
        </div>
      </AuthGuard>
    </AppShell>
  );
}
