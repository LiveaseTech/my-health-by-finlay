import { AppShell } from '@/components/layout/AppShell';
import { DailyCheckInHub } from '@/components/care/DailyCheckInHub';

export default function DailyCarePage() {
  return (
    <AppShell pageTitle="Daily Health & Food Check-In">
      <DailyCheckInHub />
    </AppShell>
  );
}
