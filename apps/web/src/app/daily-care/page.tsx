import { AppShell } from '@/components/layout/AppShell';
import { DailyCheckInHub } from '@/components/care/DailyCheckInHub';
import { LiveWorkflowTracker } from '@/components/care/LiveWorkflowTracker';

export default function DailyCarePage() {
  return (
    <AppShell pageTitle="Daily Health & Food Check-In">
      <div className="space-y-5">
        <LiveWorkflowTracker
          heading="My Connected Requests & Progress Tracker"
          viewerRole="PATIENT"
          viewerLabel="Patient"
          allowedTypes={['APPOINTMENT', 'PHARMACY_REFILL', 'MOBILITY_ESCORT', 'WELLNESS_REFERRAL']}
        />
        <DailyCheckInHub />
      </div>
    </AppShell>
  );
}
