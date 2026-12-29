'use client';

import { useState } from 'react';
import { ClipboardCheck, Stethoscope } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { AssistantFollowUpDesk } from '@/components/care/AssistantFollowUpDesk';
import { DoctorFollowUpPanel } from '@/components/care/DoctorFollowUpPanel';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { StepGuide } from '@/components/ui/StepGuide';
import { AuthGuard } from '@/features/auth';

export default function ClinicianPartnerPage() {
  const [activeTab, setActiveTab] = useState<'doctor' | 'assistant'>('doctor');

  return (
    <AppShell pageTitle="Doctor & Clinic Assistant Console">
      <AuthGuard
        allowedRoles={[
          'CLINICIAN',
          'CLINICAL_ASSISTANT',
          'HOSPITAL_ADMIN',
          'INDEPENDENT_PRACTITIONER',
          'SUPER_ADMIN',
          'OPS_ADMIN',
        ]}
        sectionLabel="Doctor & Clinic Assistant Console"
        loginHref="/partner/clinician/login"
      >
        <div className="space-y-5">
          <Card surface="white" padding="lg" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge tone="cyan">Dedicated Clinical Portal</Badge>
                <Badge tone="green">Port 3101</Badge>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('doctor')}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
                    activeTab === 'doctor'
                      ? 'bg-[#0D47A1] text-white'
                      : 'border border-brand-border bg-[#F8FBFF] text-brand-deep-blue'
                  }`}
                >
                  <Stethoscope className="h-4 w-4" />
                  <span>Doctor Review &amp; E-Prescribe</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('assistant')}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
                    activeTab === 'assistant'
                      ? 'bg-[#00A8E8] text-white'
                      : 'border border-brand-border bg-[#F8FBFF] text-brand-deep-blue'
                  }`}
                >
                  <ClipboardCheck className="h-4 w-4" />
                  <span>Assistant Follow-Up Desk</span>
                </button>
              </div>
            </div>
          </Card>

          <StepGuide
            heading="Clinical & Assistant Guide (3 easy steps)"
            currentStep={activeTab === 'doctor' ? 1 : 2}
            steps={[
              {
                title: 'Inspect Problem Lines',
                helperText: 'Review patient 3D reports separated line by line.',
              },
              {
                title: 'Prescribe Safely',
                helperText: 'Allergies warn automatically; E-Rx routes to Pharmacy.',
              },
              {
                title: 'Follow Course Recovery',
                helperText: 'Assistant tracks Cured vs Not Cured for Doctor re-review.',
              },
            ]}
            nextActionTip={
              activeTab === 'doctor'
                ? 'Review each patient report line below, save your advice or referral, or send a safe prescription to Pharmacy.'
                : 'Send check-in reminders to patients completing medicine courses and escalate Not Cured cases back to the Doctor.'
            }
          />

          {activeTab === 'doctor' ? <DoctorFollowUpPanel /> : <AssistantFollowUpDesk />}
        </div>
      </AuthGuard>
    </AppShell>
  );
}
