// My Health by Finlay — Connected End-to-End Workflow & Auto-Escalation Engine (Demo Sync Layer)
// Ensures every request travels across every responsible role, tracks where it is stuck,
// triggers reminders, escalates automatically past SLA, and returns a clear completion message.

export type WorkflowType =
  | 'APPOINTMENT'
  | 'PHARMACY_REFILL'
  | 'MOBILITY_ESCORT'
  | 'WELLNESS_REFERRAL';

export type WorkflowRole =
  | 'PATIENT'
  | 'FAMILY_CARER'
  | 'CLINICIAN'
  | 'CLINICAL_ASSISTANT'
  | 'PHARMACY_VENDOR'
  | 'MOBILITY_VENDOR'
  | 'WELLNESS_PROVIDER'
  | 'OPS_ADMIN';

export interface WorkflowStep {
  id: string;
  label: string;
  responsibleRole: WorkflowRole;
  responsibleLabel: string;
  actionLabel: string;
  completedMessage: string;
  slaMinutes: number;
  status: 'COMPLETED' | 'ACTIVE' | 'PENDING';
  completedAt?: string;
}

export interface ConnectedWorkflowItem {
  id: string;
  type: WorkflowType;
  title: string;
  requesterLabel: string;
  createdAt: string;
  updatedAt: string;
  // Minimum-necessary scoped context (zero unnecessary PHI)
  pharmacyAllergyFlag?: string;
  mobilityLogisticsOnly?: string;
  wellnessReferralReason?: string;
  reminderCount: number;
  lastReminderAt?: string;
  escalated: boolean;
  escalatedTo?: string;
  escalationReason?: string;
  completionResult?: string;
  steps: WorkflowStep[];
  events: { at: string; message: string; tone: 'info' | 'success' | 'warn' | 'alert' }[];
}

export const CONNECTED_WORKFLOWS_STORAGE_KEY = 'finlay_connected_workflows_v1';

export function buildDefaultWorkflows(): ConnectedWorkflowItem[] {
  const now = new Date();
  const minsAgo = (m: number) => new Date(now.getTime() - m * 60_000).toISOString();

  return [
    {
      id: 'wf-appt-101',
      type: 'APPOINTMENT',
      title: 'Follow-Up Consultation — Demo Patient A',
      requesterLabel: 'Patient (Self-Requested)',
      createdAt: minsAgo(45),
      updatedAt: minsAgo(38),
      reminderCount: 1,
      lastReminderAt: minsAgo(8),
      escalated: false,
      steps: [
        {
          id: 's1',
          label: 'Request Submitted',
          responsibleRole: 'PATIENT',
          responsibleLabel: 'Patient',
          actionLabel: 'Submit Request',
          completedMessage: 'Appointment request submitted and routed to Clinic.',
          slaMinutes: 5,
          status: 'COMPLETED',
          completedAt: minsAgo(45),
        },
        {
          id: 's2',
          label: 'Confirm Slot',
          responsibleRole: 'CLINICAL_ASSISTANT',
          responsibleLabel: 'Clinic / Assistant',
          actionLabel: 'Confirm Slot',
          completedMessage: 'Slot confirmed. Doctor notified for consultation.',
          slaMinutes: 30,
          status: 'ACTIVE',
        },
        {
          id: 's3',
          label: 'Complete Visit & Summary',
          responsibleRole: 'CLINICIAN',
          responsibleLabel: 'Doctor / Clinician',
          actionLabel: 'Complete & Send Summary',
          completedMessage: 'Visit completed. Summary delivered to patient timeline.',
          slaMinutes: 60,
          status: 'PENDING',
        },
      ],
      events: [
        { at: minsAgo(45), message: 'Patient submitted appointment request.', tone: 'info' },
        { at: minsAgo(8), message: 'Automatic reminder #1 sent to Clinic / Assistant (slot pending > 30m).', tone: 'warn' },
      ],
    },
    {
      id: 'wf-rx-202',
      type: 'PHARMACY_REFILL',
      title: 'Prescription Refill — Demo Medicine Order',
      requesterLabel: 'Doctor / Clinician',
      createdAt: minsAgo(90),
      updatedAt: minsAgo(12),
      pharmacyAllergyFlag: 'MEDICINE allergy flag: Penicillin (SEVERE) — Food allergies hidden',
      reminderCount: 2,
      lastReminderAt: minsAgo(12),
      escalated: true,
      escalatedTo: 'Platform Ops & Backup Pharmacy',
      escalationReason: 'Pending allergy check & packing beyond 60m SLA.',
      steps: [
        {
          id: 'r1',
          label: 'e-Rx Issued',
          responsibleRole: 'CLINICIAN',
          responsibleLabel: 'Doctor / Clinician',
          actionLabel: 'Issue e-Rx',
          completedMessage: 'Signed e-Rx sent to assigned Pharmacy.',
          slaMinutes: 5,
          status: 'COMPLETED',
          completedAt: minsAgo(90),
        },
        {
          id: 'r2',
          label: 'Medicine Allergy Check',
          responsibleRole: 'PHARMACY_VENDOR',
          responsibleLabel: 'Pharmacy Partner',
          actionLabel: 'Verify Medicine Allergy',
          completedMessage: 'MEDICINE allergy check passed safely.',
          slaMinutes: 30,
          status: 'ACTIVE',
        },
        {
          id: 'r3',
          label: 'Prepare & Pack',
          responsibleRole: 'PHARMACY_VENDOR',
          responsibleLabel: 'Pharmacy Partner',
          actionLabel: 'Mark Packed & Ready',
          completedMessage: 'Order packed and ready for delivery / pickup.',
          slaMinutes: 45,
          status: 'PENDING',
        },
        {
          id: 'r4',
          label: 'Confirm Received',
          responsibleRole: 'PATIENT',
          responsibleLabel: 'Patient',
          actionLabel: 'Confirm Received',
          completedMessage: 'Refill received. Process completed and archived.',
          slaMinutes: 120,
          status: 'PENDING',
        },
      ],
      events: [
        { at: minsAgo(90), message: 'Doctor issued e-Rx and routed to Pharmacy Partner.', tone: 'info' },
        { at: minsAgo(45), message: 'Automatic reminder #1 sent to Pharmacy Partner.', tone: 'warn' },
        { at: minsAgo(12), message: 'Auto-escalated to Platform Ops & Backup Pharmacy after SLA timeout.', tone: 'alert' },
      ],
    },
    {
      id: 'wf-mob-303',
      type: 'MOBILITY_ESCORT',
      title: 'Wheelchair Car — Non-Clinical Clinic Transfer',
      requesterLabel: 'Patient / Family Carer',
      createdAt: minsAgo(25),
      updatedAt: minsAgo(10),
      mobilityLogisticsOnly: 'Pickup: Main Gate B → Drop: Outpatient Wing (Wheelchair ramp needed · ZERO medical PHI)',
      reminderCount: 0,
      escalated: false,
      steps: [
        {
          id: 'm1',
          label: 'Request Created',
          responsibleRole: 'PATIENT',
          responsibleLabel: 'Patient / Carer',
          actionLabel: 'Request Transport',
          completedMessage: 'Non-clinical mobility request routed to fleet.',
          slaMinutes: 5,
          status: 'COMPLETED',
          completedAt: minsAgo(25),
        },
        {
          id: 'm2',
          label: 'Accept Trip',
          responsibleRole: 'MOBILITY_VENDOR',
          responsibleLabel: 'Mobility Partner',
          actionLabel: 'Accept Trip',
          completedMessage: 'Trip accepted. Vehicle/escort assigned.',
          slaMinutes: 15,
          status: 'ACTIVE',
        },
        {
          id: 'm3',
          label: 'En Route',
          responsibleRole: 'MOBILITY_VENDOR',
          responsibleLabel: 'Mobility Partner',
          actionLabel: 'Mark En Route',
          completedMessage: 'Driver/escort is en route to pickup.',
          slaMinutes: 20,
          status: 'PENDING',
        },
        {
          id: 'm4',
          label: 'Arrived & Completed',
          responsibleRole: 'MOBILITY_VENDOR',
          responsibleLabel: 'Mobility Partner',
          actionLabel: 'Confirm Arrived & Complete',
          completedMessage: 'Patient arrived safely. Non-clinical trip completed.',
          slaMinutes: 45,
          status: 'PENDING',
        },
      ],
      events: [
        { at: minsAgo(25), message: 'Non-clinical wheelchair car request sent to Mobility Partner (zero PHI shared).', tone: 'info' },
      ],
    },
    {
      id: 'wf-well-404',
      type: 'WELLNESS_REFERRAL',
      title: 'Gentle Mobility & Breathing Referral',
      requesterLabel: 'Doctor / Clinician',
      createdAt: minsAgo(30),
      updatedAt: minsAgo(15),
      wellnessReferralReason: 'Authorised referral: gentle breathing & posture recovery (no full chart shared)',
      reminderCount: 0,
      escalated: false,
      steps: [
        {
          id: 'w1',
          label: 'Referral Sent',
          responsibleRole: 'CLINICIAN',
          responsibleLabel: 'Doctor / Clinician',
          actionLabel: 'Send Referral',
          completedMessage: 'Scoped referral sent to Wellness Provider.',
          slaMinutes: 5,
          status: 'COMPLETED',
          completedAt: minsAgo(30),
        },
        {
          id: 'w2',
          label: 'Book Session',
          responsibleRole: 'WELLNESS_PROVIDER',
          responsibleLabel: 'Wellness Provider',
          actionLabel: 'Book Session',
          completedMessage: 'Session scheduled. Patient notified automatically.',
          slaMinutes: 60,
          status: 'ACTIVE',
        },
        {
          id: 'w3',
          label: 'Submit Progress Note',
          responsibleRole: 'WELLNESS_PROVIDER',
          responsibleLabel: 'Wellness Provider',
          actionLabel: 'Complete & Return Summary',
          completedMessage: 'Progress summary returned to patient & referring doctor.',
          slaMinutes: 120,
          status: 'PENDING',
        },
      ],
      events: [
        { at: minsAgo(30), message: 'Authorised referral routed to Wellness Provider.', tone: 'info' },
      ],
    },
  ];
}

export function loadConnectedWorkflows(): ConnectedWorkflowItem[] {
  if (typeof window === 'undefined') return buildDefaultWorkflows();
  try {
    const raw = window.localStorage.getItem(CONNECTED_WORKFLOWS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ConnectedWorkflowItem[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // fallback to defaults
  }
  return buildDefaultWorkflows();
}

export function saveConnectedWorkflows(items: ConnectedWorkflowItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CONNECTED_WORKFLOWS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // storage optional
  }
}

export function getActiveStep(item: ConnectedWorkflowItem): WorkflowStep | undefined {
  return item.steps.find((s) => s.status === 'ACTIVE');
}

export function isWorkflowComplete(item: ConnectedWorkflowItem): boolean {
  return item.steps.every((s) => s.status === 'COMPLETED');
}

export function advanceWorkflowStep(
  item: ConnectedWorkflowItem,
  actingRoleLabel: string,
): ConnectedWorkflowItem {
  const activeIdx = item.steps.findIndex((s) => s.status === 'ACTIVE');
  if (activeIdx === -1) return item;

  const nowIso = new Date().toISOString();
  const nextSteps: WorkflowStep[] = item.steps.map((s, idx) => {
    if (idx === activeIdx) {
      return { ...s, status: 'COMPLETED', completedAt: nowIso };
    }
    if (idx === activeIdx + 1) {
      return { ...s, status: 'ACTIVE' };
    }
    return s;
  });

  const completedStep = item.steps[activeIdx];
  const nextActive = nextSteps[activeIdx + 1];
  const allDone = !nextActive;

  return {
    ...item,
    updatedAt: nowIso,
    escalated: allDone ? false : item.escalated,
    completionResult: allDone
      ? `Completed! ${completedStep.completedMessage} Requester (${item.requesterLabel}) notified with final result.`
      : undefined,
    steps: nextSteps,
    events: [
      {
        at: nowIso,
        message: allDone
          ? `${actingRoleLabel} completed "${completedStep.label}". Entire request finished & requester notified.`
          : `${actingRoleLabel} completed "${completedStep.label}". Automatically handed off to ${nextActive.responsibleLabel} for "${nextActive.label}".`,
        tone: 'success',
      },
      ...item.events,
    ],
  };
}

export function sendWorkflowReminder(item: ConnectedWorkflowItem): ConnectedWorkflowItem {
  const active = getActiveStep(item);
  if (!active) return item;
  const nowIso = new Date().toISOString();
  const nextCount = item.reminderCount + 1;
  const shouldEscalate = nextCount >= 2;

  return {
    ...item,
    updatedAt: nowIso,
    reminderCount: nextCount,
    lastReminderAt: nowIso,
    escalated: item.escalated || shouldEscalate,
    escalatedTo: shouldEscalate ? item.escalatedTo ?? 'Platform Ops & Backup Partner' : item.escalatedTo,
    escalationReason: shouldEscalate
      ? `Still waiting on ${active.responsibleLabel} (${active.label}) after ${nextCount} reminders.`
      : item.escalationReason,
    events: [
      {
        at: nowIso,
        message: shouldEscalate
          ? `Reminder #${nextCount} sent to ${active.responsibleLabel} — auto-escalated to Platform Ops & Backup Partner so this request never stalls.`
          : `Reminder #${nextCount} sent to ${active.responsibleLabel} to complete "${active.label}".`,
        tone: shouldEscalate ? 'alert' : 'warn',
      },
      ...item.events,
    ],
  };
}

export function escalateWorkflowNow(
  item: ConnectedWorkflowItem,
  target = 'Platform Ops & Backup Partner',
): ConnectedWorkflowItem {
  const active = getActiveStep(item);
  if (!active) return item;
  const nowIso = new Date().toISOString();

  return {
    ...item,
    updatedAt: nowIso,
    escalated: true,
    escalatedTo: target,
    escalationReason: `Manual/SLA escalation triggered while stuck at "${active.label}" (${active.responsibleLabel}).`,
    events: [
      {
        at: nowIso,
        message: `Escalated to ${target}. Request stuck at "${active.label}" waiting on ${active.responsibleLabel}.`,
        tone: 'alert',
      },
      ...item.events,
    ],
  };
}
