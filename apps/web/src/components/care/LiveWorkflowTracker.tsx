'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import {
  advanceWorkflowStep,
  buildDefaultWorkflows,
  escalateWorkflowNow,
  getActiveStep,
  isWorkflowComplete,
  loadConnectedWorkflows,
  saveConnectedWorkflows,
  sendWorkflowReminder,
  type ConnectedWorkflowItem,
  type WorkflowRole,
  type WorkflowType,
} from '@/lib/connected-workflows';

interface LiveWorkflowTrackerProps {
  heading: string;
  viewerRole: WorkflowRole;
  viewerLabel: string;
  /** Filter which workflow types this role is permitted to see */
  allowedTypes?: WorkflowType[];
  /** Show all stuck/escalated items (for Platform Admin oversight) */
  adminOversightMode?: boolean;
}

export function LiveWorkflowTracker({
  heading,
  viewerRole,
  viewerLabel,
  allowedTypes,
  adminOversightMode = false,
}: LiveWorkflowTrackerProps) {
  const [items, setItems] = useState<ConnectedWorkflowItem[]>([]);
  const [completionToast, setCompletionToast] = useState<string | null>(null);

  useEffect(() => {
    setItems(loadConnectedWorkflows());
  }, []);

  const persist = (next: ConnectedWorkflowItem[], toast: string) => {
    setItems(next);
    saveConnectedWorkflows(next);
    setCompletionToast(toast);
  };

  const visibleItems = useMemo(() => {
    if (adminOversightMode) return items;
    if (!allowedTypes) return items;
    return items.filter((item) => allowedTypes.includes(item.type));
  }, [adminOversightMode, allowedTypes, items]);

  const stuckCount = visibleItems.filter((i) => i.escalated && !isWorkflowComplete(i)).length;
  const completedCount = visibleItems.filter(isWorkflowComplete).length;

  const handleCompleteStep = (id: string) => {
    let message = 'Step updated.';
    const next = items.map((item) => {
      if (item.id !== id) return item;
      const updated = advanceWorkflowStep(item, viewerLabel);
      const done = isWorkflowComplete(updated);
      message = done
        ? `Process completed! Result sent back to ${updated.requesterLabel}.`
        : `Step completed! Automatically handed off to ${getActiveStep(updated)?.responsibleLabel}.`;
      return updated;
    });
    persist(next, message);
  };

  const handleRemind = (id: string) => {
    let message = 'Reminder sent.';
    const next = items.map((item) => {
      if (item.id !== id) return item;
      const updated = sendWorkflowReminder(item);
      message = updated.escalated
        ? `Reminder #${updated.reminderCount} sent — auto-escalated to ${updated.escalatedTo}.`
        : `Reminder #${updated.reminderCount} sent to ${getActiveStep(updated)?.responsibleLabel}.`;
      return updated;
    });
    persist(next, message);
  };

  const handleEscalate = (id: string) => {
    let message = 'Escalated.';
    const next = items.map((item) => {
      if (item.id !== id) return item;
      const updated = escalateWorkflowNow(item);
      message = `Escalated to ${updated.escalatedTo}.`;
      return updated;
    });
    persist(next, message);
  };

  const handleResetDemo = () => {
    const fresh = buildDefaultWorkflows();
    persist(fresh, 'Demo workflows reset so you can test the full chain again.');
  };

  return (
    <Card surface="white" padding="md" className="space-y-4 border-t-4 border-t-[#073B8C] animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-brand-deep-blue">{heading}</h2>
          <p className="text-xs text-brand-muted">
            No disconnected requests — every step routes automatically, reminds pending users, and escalates if stuck.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={stuckCount > 0 ? 'coral' : 'green'}>
            {stuckCount > 0 ? `${stuckCount} Stuck / Escalated` : 'All Moving'}
          </Badge>
          <Badge tone="blue">{completedCount} Completed</Badge>
          <Badge tone="amber">Demo Local Sync</Badge>
          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex items-center gap-1 rounded-full border border-brand-border bg-white px-2.5 py-1 text-[11px] font-bold text-brand-deep-blue hover:bg-brand-light-blue"
          >
            <RefreshCw className="h-3 w-3" /> Reset Demo
          </button>
        </div>
      </div>

      {completionToast ? (
        <div
          role="status"
          className="flex items-center justify-between gap-2 rounded-xl border border-[#9FEAB8] bg-[#F3FCF6] px-3.5 py-2 text-xs font-bold text-[#047857] animate-scale-in"
        >
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {completionToast}
          </span>
          <button
            type="button"
            onClick={() => setCompletionToast(null)}
            className="text-[11px] underline"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      <div className="space-y-4">
        {visibleItems.map((item) => {
          const active = getActiveStep(item);
          const complete = isWorkflowComplete(item);
          const canActHere =
            active &&
            (adminOversightMode ||
              active.responsibleRole === viewerRole ||
              (viewerRole === 'CLINICIAN' && active.responsibleRole === 'CLINICAL_ASSISTANT'));

          return (
            <div
              key={item.id}
              className={`space-y-3 rounded-2xl border-2 p-4 transition-all ${
                complete
                  ? 'border-[#9FEAB8] bg-[#F3FCF6]'
                  : item.escalated
                    ? 'border-[#F5654A] bg-[#FFF5F3]'
                    : 'border-brand-border bg-[#F8FBFF]'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-brand-deep-blue">{item.title}</h3>
                    {complete ? (
                      <Badge tone="green">Completed</Badge>
                    ) : item.escalated ? (
                      <Badge tone="coral">Escalated</Badge>
                    ) : (
                      <Badge tone="cyan">In Progress</Badge>
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] text-brand-muted">
                    Requested by: <strong>{item.requesterLabel}</strong> · Reminders sent: <strong>{item.reminderCount}</strong>
                  </p>
                </div>

                {!complete && active ? (
                  <div className="rounded-xl border border-brand-border bg-white px-2.5 py-1.5 text-[11px] font-bold text-brand-deep-blue">
                    {item.escalated ? (
                      <span className="flex items-center gap-1 text-[#B8321B]">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Stuck at: {active.label} ({active.responsibleLabel})
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[#0284C7]">
                        <Clock className="h-3.5 w-3.5" />
                        Waiting on: {active.responsibleLabel}
                      </span>
                    )}
                  </div>
                ) : null}
              </div>

              {/* Scoped minimum-necessary info */}
              {viewerRole === 'PHARMACY_VENDOR' && item.pharmacyAllergyFlag ? (
                <div className="rounded-xl border border-[#F59E0B] bg-[#FFFBEB] px-3 py-1.5 text-[11px] font-bold text-[#92400E]">
                  {item.pharmacyAllergyFlag}
                </div>
              ) : null}
              {viewerRole === 'MOBILITY_VENDOR' && item.mobilityLogisticsOnly ? (
                <div className="rounded-xl border border-[#C9DDF7] bg-[#E8F3FF] px-3 py-1.5 text-[11px] font-bold text-[#073B8C]">
                  {item.mobilityLogisticsOnly}
                </div>
              ) : null}
              {viewerRole === 'WELLNESS_PROVIDER' && item.wellnessReferralReason ? (
                <div className="rounded-xl border border-[#9FEAB8] bg-[#E6FAEE] px-3 py-1.5 text-[11px] font-bold text-[#047857]">
                  {item.wellnessReferralReason}
                </div>
              ) : null}

              {/* Visual Connected Pipeline */}
              <div className="flex flex-wrap items-center gap-1.5">
                {item.steps.map((step, idx) => (
                  <div key={step.id} className="flex items-center gap-1.5">
                    <div
                      className={`rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                        step.status === 'COMPLETED'
                          ? 'border-[#10B981] bg-[#E6FAEE] text-[#047857]'
                          : step.status === 'ACTIVE'
                            ? item.escalated
                              ? 'border-[#F5654A] bg-[#FFEBE8] text-[#B8321B]'
                              : 'border-[#0284C7] bg-[#E0F7FD] text-[#0369A1]'
                            : 'border-brand-border bg-white text-brand-muted'
                      }`}
                    >
                      <span>{step.status === 'COMPLETED' ? '✓ ' : step.status === 'ACTIVE' ? '● ' : '○ '}</span>
                      <span>{step.label}</span>
                      <span className="ml-1 text-[10px] opacity-80">({step.responsibleLabel})</span>
                    </div>
                    {idx < item.steps.length - 1 ? (
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-brand-muted" />
                    ) : null}
                  </div>
                ))}
              </div>

              {item.escalated && item.escalationReason && !complete ? (
                <div className="flex items-start gap-2 rounded-xl border border-[#FFB8AC] bg-white px-3 py-2 text-[11px] text-[#7A271A]">
                  <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B8321B]" />
                  <span>
                    <strong>Escalated to {item.escalatedTo}:</strong> {item.escalationReason}
                  </span>
                </div>
              ) : null}

              {complete && item.completionResult ? (
                <div className="flex items-center gap-2 rounded-xl border border-[#9FEAB8] bg-white px-3 py-2 text-xs font-bold text-[#047857]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{item.completionResult}</span>
                </div>
              ) : null}

              {/* Role-Scoped Actions */}
              {!complete && active ? (
                <div className="flex flex-wrap gap-2">
                  {canActHere ? (
                    <Button variant="green" size="sm" onClick={() => handleCompleteStep(item.id)}>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {active.actionLabel}
                    </Button>
                  ) : null}
                  <Button variant="amber" size="sm" onClick={() => handleRemind(item.id)}>
                    <BellRing className="h-3.5 w-3.5" />
                    Send Reminder
                  </Button>
                  {!item.escalated ? (
                    <Button variant="coral" size="sm" onClick={() => handleEscalate(item.id)}>
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Escalate Now
                    </Button>
                  ) : null}
                </div>
              ) : null}

              {/* Latest Handoff Event */}
              {item.events.length > 0 ? (
                <p className="text-[11px] text-brand-muted">
                  Latest: <span className="font-semibold text-brand-body">{item.events[0].message}</span>
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
