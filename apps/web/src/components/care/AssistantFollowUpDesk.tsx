'use client';

import { useEffect, useState } from 'react';
import {
  AlertCircle,
  BellRing,
  CalendarCheck2,
  CheckCircle2,
  ClipboardCheck,
  RefreshCw,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import {
  appendAuditEvent,
  loadPrescriptions,
  type PrescriptionOrder,
} from '@/lib/cross-role-workflows';
import {
  loadCareCases,
  saveCareCases,
  type CareAssessmentCase,
} from '@/lib/care-loop';
import { fetchLocalSyncState, hydrateLocalStorageKey } from '@/lib/local-care-sync';

export function AssistantFollowUpDesk() {
  const [cases, setCases] = useState<CareAssessmentCase[]>([]);
  const [prescriptions, setPrescriptions] = useState<PrescriptionOrder[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setCases(loadCareCases());
    setPrescriptions(loadPrescriptions());
    void fetchLocalSyncState().then((synced) => {
      if (Array.isArray(synced.cases)) {
        hydrateLocalStorageKey('finlay_care_loop_cases_v1', synced.cases);
        setCases(synced.cases);
      }
      if (Array.isArray(synced.prescriptions)) {
        hydrateLocalStorageKey('finlay_rx_orders_v1', synced.prescriptions);
        setPrescriptions(synced.prescriptions);
      }
    });
  }, []);

  function handleSendReminder(item: CareAssessmentCase) {
    const next = cases.map((c) =>
      c.id === item.id
        ? {
            ...c,
            status: 'FOLLOW_UP_NEEDED' as const,
            doctorNote:
              'Doctor Assistant sent post-course check-in: please tap Recovered or Follow-Up Needed.',
            updatedAt: new Date().toLocaleTimeString(),
          }
        : c,
    );
    setCases(next);
    saveCareCases(next);
    appendAuditEvent({
      actorRole: 'CLINICAL_ASSISTANT',
      actorLabel: 'Clinic Assistant Desk',
      action: 'ASSISTANT_COURSE_CHECK_SENT',
      resourceType: 'careCases',
      detail: `Sent recovery check prompt for ${item.zoneLabel} (${item.id})`,
    });
    setNotice(`Sent caring post-course check-in reminder for ${item.zoneLabel}.`);
  }

  function handleRecordOutcome(
    item: CareAssessmentCase,
    outcome: 'RECOVERED' | 'FOLLOW_UP_NEEDED',
  ) {
    const next = cases.map((c) =>
      c.id === item.id
        ? {
            ...c,
            status: outcome,
            patientFeedback:
              outcome === 'RECOVERED'
                ? 'Confirmed recovered by Assistant follow-up call.'
                : 'Not fully recovered — escalated to Doctor for re-prescription.',
            updatedAt: new Date().toLocaleTimeString(),
          }
        : c,
    );
    setCases(next);
    saveCareCases(next);
    appendAuditEvent({
      actorRole: 'CLINICAL_ASSISTANT',
      actorLabel: 'Clinic Assistant Desk',
      action: `ASSISTANT_LOGGED_${outcome}`,
      resourceType: 'careCases',
      detail: `${item.zoneLabel} (${item.id}) marked ${outcome}`,
    });
    setNotice(
      outcome === 'RECOVERED'
        ? `Recorded ${item.zoneLabel} case as Recovered. Great outcome!`
        : `Escalated ${item.zoneLabel} case back to Doctor Review & Re-Prescribe queue.`,
    );
  }

  return (
    <Card surface="white" padding="lg" className="space-y-4 border-t-4 border-t-[#00A8E8]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#E0F7FD] text-[#00A8E8]">
            <ClipboardCheck className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-brand-deep-blue">
              Doctor&apos;s Assistant Recovery Follow-Up Desk
            </h2>
            <p className="text-xs text-brand-muted">
              Check if medicines cured the patient—never leave a patient guessing or visiting another clinic needlessly.
            </p>
          </div>
        </div>
        <Badge tone="cyan">{prescriptions.length} Active Courses</Badge>
      </div>

      {notice ? (
        <div className="flex items-center gap-2 rounded-xl bg-[#E6FAEE] px-3.5 py-2.5 text-xs font-bold text-[#047857]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      ) : null}

      <div className="space-y-3">
        {cases.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-brand-border bg-[#F8FBFF] p-4 sm:flex-row sm:items-center"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-brand-deep-blue">
                  {item.zoneLabel} ({item.symptomType})
                </span>
                <Badge
                  tone={
                    item.status === 'RECOVERED'
                      ? 'green'
                      : item.status === 'FOLLOW_UP_NEEDED'
                        ? 'coral'
                        : 'blue'
                  }
                >
                  {item.status}
                </Badge>
              </div>
              <p className="text-xs text-brand-body">
                {item.prescriptionLabel
                  ? `Rx: ${item.prescriptionLabel} (${item.courseDays ?? 7}d)`
                  : item.doctorNote || item.symptomType}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="cyan"
                size="sm"
                onClick={() => handleSendReminder(item)}
              >
                <BellRing className="h-3.5 w-3.5" />
                <span>Send Check-In</span>
              </Button>
              <Button
                variant="green"
                size="sm"
                onClick={() => handleRecordOutcome(item, 'RECOVERED')}
              >
                <CalendarCheck2 className="h-3.5 w-3.5" />
                <span>Cured</span>
              </Button>
              <Button
                variant="coral"
                size="sm"
                onClick={() => handleRecordOutcome(item, 'FOLLOW_UP_NEEDED')}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Needs Doctor Re-Check</span>
              </Button>
            </div>
          </div>
        ))}

        {cases.length === 0 ? (
          <div className="flex items-center gap-2 rounded-xl bg-brand-card-tint p-4 text-xs text-brand-muted">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>No follow-up courses queued yet. Doctor prescriptions appear here automatically.</span>
          </div>
        ) : null}
      </div>
    </Card>
  );
}
