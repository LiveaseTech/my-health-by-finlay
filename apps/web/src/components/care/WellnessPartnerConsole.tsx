'use client';

import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CalendarPlus,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import {
  advanceWellnessReferralStatus,
  loadWellnessReferrals,
  type WellnessReferral,
} from '@/lib/cross-role-workflows';
import { fetchLocalSyncState, hydrateLocalStorageKey } from '@/lib/local-care-sync';

export function WellnessPartnerConsole() {
  const [referrals, setReferrals] = useState<WellnessReferral[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setReferrals(loadWellnessReferrals());
    void fetchLocalSyncState().then((synced) => {
      if (Array.isArray(synced.wellnessReferrals)) {
        hydrateLocalStorageKey('finlay_wellness_referrals_v1', synced.wellnessReferrals);
        setReferrals(synced.wellnessReferrals);
      }
    });
  }, []);

  function updateStatus(
    referral: WellnessReferral,
    status: WellnessReferral['status'],
    note: string,
  ) {
    const next = advanceWellnessReferralStatus(referrals, referral.id, status, note);
    setReferrals(next);
    setNotice(`${referral.patientName} (${referral.category}) updated to ${status}.`);
  }

  return (
    <Card surface="white" padding="lg" className="space-y-4 border-t-4 border-t-[#10B981]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E6FAEE] text-[#10B981]">
            <Sparkles className="h-6 w-6" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-brand-deep-blue">
              Psychologist, Yoga / Gym &amp; Alternative Care Console
            </h2>
            <p className="text-xs text-brand-muted">
              Supports holistic healing alongside medical care—with 1-tap safe escalation back to a Medical Doctor if symptoms worsen.
            </p>
          </div>
        </div>
        <Badge tone="green">{referrals.length} Referrals</Badge>
      </div>

      {notice ? (
        <div className="flex items-center gap-2 rounded-xl bg-[#E6FAEE] px-3.5 py-2.5 text-xs font-bold text-[#047857]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      ) : null}

      <div className="space-y-3">
        {referrals.map((ref) => (
          <div
            key={ref.id}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-brand-border bg-[#F4FBF7] p-4 sm:flex-row sm:items-center"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-brand-deep-blue">
                  {ref.category} — {ref.patientName} ({ref.patientId})
                </span>
                <Badge
                  tone={
                    ref.status === 'COMPLETED'
                      ? 'green'
                      : ref.status === 'ESCALATED_TO_DOCTOR'
                        ? 'coral'
                        : 'cyan'
                  }
                >
                  {ref.status}
                </Badge>
              </div>
              <p className="text-xs text-brand-body">
                {ref.reasonSummary} • Referred by: {ref.referredBy}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="cyan"
                size="sm"
                onClick={() =>
                  updateStatus(ref, 'SCHEDULED', 'Guided session booked with specialist.')
                }
              >
                <CalendarPlus className="h-3.5 w-3.5" />
                <span>Book Session</span>
              </Button>
              <Button
                variant="green"
                size="sm"
                onClick={() =>
                  updateStatus(ref, 'COMPLETED', 'Care session completed well.')
                }
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Complete</span>
              </Button>
              <Button
                variant="coral"
                size="sm"
                onClick={() =>
                  updateStatus(
                    ref,
                    'ESCALATED_TO_DOCTOR',
                    'Wellness provider flagged red-flag symptom for urgent Doctor evaluation.',
                  )
                }
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>Escalate to Doctor</span>
              </Button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
