import type { MedicineAllergyRecord } from './daily-checkin';
import type { EmergencyBroadcastEvent } from './patient-safety';

function pushSync(key: string, value: unknown): void {
  if (typeof window === 'undefined' || typeof fetch !== 'function') {
    return;
  }
  void fetch('/api/local-care-sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key, value }),
  }).catch(() => undefined);
}

export type PrescriptionStatus =
  | 'PRESCRIBED'
  | 'ALLERGY_VERIFIED'
  | 'PACKING'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'COURSE_FOLLOWUP_DUE';

export interface PrescriptionOrder {
  id: string;
  patientName: string;
  patientId: string;
  doctorName: string;
  medicineName: string;
  courseDays: number;
  dosageNote: string;
  status: PrescriptionStatus;
  allergyConflictWarning?: string;
  approvedByCaregiverOrPatient: boolean;
  refillDueDate: string;
  createdAtIso: string;
  updatedAtIso: string;
  isRePrescription?: boolean;
}

export type MobilityDispatchStatus =
  | 'SOS_ALERT'
  | 'REQUESTED'
  | 'ASSIGNED'
  | 'EN_ROUTE'
  | 'ARRIVED'
  | 'COMPLETED';

export type MobilityFleetType = 'AMBULANCE' | 'WHEELCHAIR_CAR' | 'HELPFUL_HANDS';

export interface MobilityDispatchOrder {
  id: string;
  patientName: string;
  patientId: string;
  serviceType: MobilityFleetType;
  priority: 'EMERGENCY_SOS' | 'SCHEDULED';
  pickupSummary: string;
  destinationSummary: string;
  emergencyContacts: string;
  status: MobilityDispatchStatus;
  assignedDriver?: string;
  createdAtIso: string;
}

export type WellnessReferralStatus =
  | 'REFERRED'
  | 'SCHEDULED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'ESCALATED_TO_DOCTOR';

export interface WellnessReferral {
  id: string;
  patientName: string;
  patientId: string;
  category: 'Psychologist' | 'Yoga & Gym' | 'Alternative Care' | 'Nutrition & Learning';
  referredBy: string;
  reasonSummary: string;
  status: WellnessReferralStatus;
  providerNote?: string;
  createdAtIso: string;
}

export interface PartnerOnboardingApplication {
  id: string;
  organizationName: string;
  contactEmail: string;
  requestedRole:
    | 'CLINICIAN'
    | 'CLINICAL_ASSISTANT'
    | 'PHARMACY_VENDOR'
    | 'MOBILITY_VENDOR'
    | 'WELLNESS_PROVIDER';
  workspaceId: string;
  countryCode: string;
  licenseNumber: string;
  status: 'PENDING' | 'APPROVED' | 'SUSPENDED';
  updatedAtIso: string;
}

export interface AuditTrailEvent {
  id: string;
  actorRole: string;
  actorLabel: string;
  action: string;
  resourceType: string;
  detail: string;
  createdAtIso: string;
}

const KEYS = {
  prescriptions: 'finlay_rx_orders_v1',
  mobilityDispatches: 'finlay_mobility_dispatches_v1',
  wellnessReferrals: 'finlay_wellness_referrals_v1',
  partnerRegistry: 'finlay_partner_registry_v1',
  auditEvents: 'finlay_audit_events_v1',
} as const;

const DEFAULT_PRESCRIPTIONS: PrescriptionOrder[] = [
  {
    id: 'rx-demo-1',
    patientName: 'Sabarish Nair',
    patientId: 'FIN-PT-1042',
    doctorName: 'Dr. Amina Al-Mansoor',
    medicineName: 'Pantoprazole 40mg + Gentle Probiotic',
    courseDays: 7,
    dosageNote: '1 tablet before breakfast',
    status: 'ALLERGY_VERIFIED',
    approvedByCaregiverOrPatient: true,
    refillDueDate: new Date(Date.now() + 6 * 86400_000).toISOString().slice(0, 10),
    createdAtIso: new Date(Date.now() - 86400_000).toISOString(),
    updatedAtIso: new Date().toISOString(),
  },
];

const DEFAULT_MOBILITY: MobilityDispatchOrder[] = [
  {
    id: 'mob-demo-1',
    patientName: 'Sabarish Nair',
    patientId: 'FIN-PT-1042',
    serviceType: 'WHEELCHAIR_CAR',
    priority: 'SCHEDULED',
    pickupSummary: 'Home Gate 2',
    destinationSummary: 'City Heart & Care Clinic',
    emergencyContacts: 'Anita Nair (+971 50 555 0102)',
    status: 'REQUESTED',
    createdAtIso: new Date(Date.now() - 3600_000).toISOString(),
  },
];

const DEFAULT_WELLNESS: WellnessReferral[] = [
  {
    id: 'wel-demo-1',
    patientName: 'Sabarish Nair',
    patientId: 'FIN-PT-1042',
    category: 'Psychologist',
    referredBy: 'Dr. Amina Al-Mansoor',
    reasonSummary: 'Sleep recovery & stress relief alongside digestion care',
    status: 'REFERRED',
    createdAtIso: new Date(Date.now() - 7200_000).toISOString(),
  },
];

const DEFAULT_PARTNERS: PartnerOnboardingApplication[] = [
  {
    id: 'prt-clinic-1',
    organizationName: 'CareFirst Multispecialty & Assistant Desk',
    contactEmail: 'clinician@finlay-health.local',
    requestedRole: 'CLINICIAN',
    workspaceId: 'clinic-dubai-01',
    countryCode: 'AE',
    licenseNumber: 'DHA-MED-88241',
    status: 'APPROVED',
    updatedAtIso: new Date().toISOString(),
  },
  {
    id: 'prt-pharm-1',
    organizationName: 'Al-Shifa Community Pharmacy',
    contactEmail: 'pharmacy@finlay-health.local',
    requestedRole: 'PHARMACY_VENDOR',
    workspaceId: 'pharm-01',
    countryCode: 'AE',
    licenseNumber: 'PHM-33910',
    status: 'APPROVED',
    updatedAtIso: new Date().toISOString(),
  },
  {
    id: 'prt-mob-1',
    organizationName: 'RapidCare Ambulance & Escorts',
    contactEmail: 'dispatch@finlay-health.local',
    requestedRole: 'MOBILITY_VENDOR',
    workspaceId: 'mobility-01',
    countryCode: 'AE',
    licenseNumber: 'EMS-44108',
    status: 'APPROVED',
    updatedAtIso: new Date().toISOString(),
  },
  {
    id: 'prt-wel-pending',
    organizationName: 'MindBridge Wellbeing & Yoga Centre',
    contactEmail: 'wellness@mindbridge.example',
    requestedRole: 'WELLNESS_PROVIDER',
    workspaceId: 'wellness-02',
    countryCode: 'GB',
    licenseNumber: 'HCPC-WL-9041',
    status: 'PENDING',
    updatedAtIso: new Date().toISOString(),
  },
];

const DEFAULT_AUDIT: AuditTrailEvent[] = [
  {
    id: 'aud-seed-1',
    actorRole: 'CLINICIAN',
    actorLabel: 'Dr. Amina Al-Mansoor',
    action: 'PRESCRIPTION_ISSUED',
    resourceType: 'prescriptions',
    detail: 'Issued 7-day gastro course for FIN-PT-1042 after checking allergy list.',
    createdAtIso: new Date(Date.now() - 86400_000).toISOString(),
  },
  {
    id: 'aud-seed-2',
    actorRole: 'COMPLIANCE_ADMIN',
    actorLabel: 'Owner Governance',
    action: 'SCHEME_VERIFIED_OFFICIAL',
    resourceType: 'governmentSchemes',
    detail: 'Verified NHS Healthy Start HTTPS official endpoint.',
    createdAtIso: new Date(Date.now() - 43200_000).toISOString(),
  },
];

function readArray<T>(key: string, fallback: T[]): T[] {
  if (typeof window === 'undefined') {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return fallback;
    }
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) && parsed.length > 0 ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

function writeArray<T>(
  storageKey: string,
  syncKey:
    | 'prescriptions'
    | 'mobilityDispatches'
    | 'wellnessReferrals'
    | 'partnerRegistry'
    | 'auditEvents',
  items: T[],
): void {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(items));
    } catch {
      // Ignore storage quota issues
    }
  }
  pushSync(syncKey, items);
}

const ALLERGY_CLASSES: Array<{ match: RegExp; conflicts: string[] }> = [
  {
    match: /penicillin|amoxicillin/i,
    conflicts: ['amoxicillin', 'penicillin', 'ampicillin', 'augmentin'],
  },
  {
    match: /nsaid|ibuprofen|diclofenac|painkiller/i,
    conflicts: ['ibuprofen', 'diclofenac', 'naproxen', 'ketorolac', 'advil'],
  },
  { match: /aspirin/i, conflicts: ['aspirin', 'ecosprin'] },
  {
    match: /sulfa/i,
    conflicts: ['sulfa', 'sulfamethoxazole', 'bactrim', 'septran'],
  },
];

export function checkPrescriptionAllergyConflicts(
  medicineName: string,
  medicineAllergies: MedicineAllergyRecord[],
): string | undefined {
  const clean = medicineName.trim().toLowerCase();
  if (clean.length < 2) {
    return undefined;
  }
  const hit = medicineAllergies.find((allergy) => {
    const allergen = allergy.medicineName.toLowerCase();
    if (allergen && (clean.includes(allergen) || allergen.includes(clean))) {
      return true;
    }
    const tokens = allergen.split(/[\s/(),]+/).filter((t) => t.length >= 4);
    if (tokens.some((tok) => clean.includes(tok))) {
      return true;
    }
    return ALLERGY_CLASSES.some(
      (grp) =>
        (grp.match.test(allergy.classId) || grp.match.test(allergy.medicineName)) &&
        grp.conflicts.some((c) => clean.includes(c)),
    );
  });
  return hit
    ? `Matches recorded allergy: ${hit.medicineName} (${hit.reactions.join(', ') || 'Recorded sensitivity'})`
    : undefined;
}

export function loadPrescriptions(): PrescriptionOrder[] {
  return readArray(KEYS.prescriptions, DEFAULT_PRESCRIPTIONS);
}

export function savePrescriptions(items: PrescriptionOrder[]): void {
  writeArray(KEYS.prescriptions, 'prescriptions', items);
}

export function createPrescriptionFromDoctor(input: {
  patientName: string;
  patientId: string;
  doctorName: string;
  medicineName: string;
  courseDays: number;
  dosageNote?: string;
  medicineAllergies?: MedicineAllergyRecord[];
  isRePrescription?: boolean;
}): PrescriptionOrder[] {
  const now = new Date();
  const conflict = input.medicineAllergies
    ? checkPrescriptionAllergyConflicts(input.medicineName, input.medicineAllergies)
    : undefined;
  const order: PrescriptionOrder = {
    id: `rx-${Date.now()}`,
    patientName: input.patientName,
    patientId: input.patientId,
    doctorName: input.doctorName,
    medicineName: input.medicineName.trim(),
    courseDays: input.courseDays,
    dosageNote: input.dosageNote?.trim() || `${input.courseDays}-day course as advised`,
    status: conflict ? 'PRESCRIBED' : 'ALLERGY_VERIFIED',
    allergyConflictWarning: conflict,
    approvedByCaregiverOrPatient: true,
    refillDueDate: new Date(now.getTime() + input.courseDays * 86400_000)
      .toISOString()
      .slice(0, 10),
    createdAtIso: now.toISOString(),
    updatedAtIso: now.toISOString(),
    isRePrescription: input.isRePrescription,
  };
  const next = [order, ...loadPrescriptions()];
  savePrescriptions(next);
  appendAuditEvent({
    actorRole: 'CLINICIAN',
    actorLabel: input.doctorName,
    action: input.isRePrescription ? 'RE_PRESCRIPTION_ISSUED' : 'PRESCRIPTION_ISSUED',
    resourceType: 'prescriptions',
    detail: `${order.medicineName} (${order.courseDays}d) for ${order.patientId}`,
  });
  return next;
}

export function advancePrescriptionStatus(
  items: PrescriptionOrder[],
  rxId: string,
  nextStatus: PrescriptionStatus,
  actorLabel = 'Partner Pharmacy',
): PrescriptionOrder[] {
  const next = items.map((item) =>
    item.id === rxId
      ? { ...item, status: nextStatus, updatedAtIso: new Date().toISOString() }
      : item,
  );
  savePrescriptions(next);
  appendAuditEvent({
    actorRole: 'PHARMACY_VENDOR',
    actorLabel,
    action: `RX_${nextStatus}`,
    resourceType: 'prescriptions',
    detail: `Updated prescription ${rxId} to ${nextStatus}`,
  });
  return next;
}

export function loadMobilityDispatches(): MobilityDispatchOrder[] {
  return readArray(KEYS.mobilityDispatches, DEFAULT_MOBILITY);
}

export function saveMobilityDispatches(items: MobilityDispatchOrder[]): void {
  writeArray(KEYS.mobilityDispatches, 'mobilityDispatches', items);
}

export function dispatchFromEmergencySos(
  broadcast: EmergencyBroadcastEvent,
): MobilityDispatchOrder[] {
  const order: MobilityDispatchOrder = {
    id: `mob-sos-${Date.now()}`,
    patientName: broadcast.patientName,
    patientId: broadcast.healthId || broadcast.patientId,
    serviceType: 'AMBULANCE',
    priority: 'EMERGENCY_SOS',
    pickupSummary: 'Silent SOS GPS / Registered Home',
    destinationSummary: 'Nearest Emergency Hospital & Assigned Doctor',
    emergencyContacts:
      broadcast.notifiedRelatives.join(', ') ||
      `${broadcast.notifiedDoctor} • ${broadcast.notifiedMobility}`,
    status: 'SOS_ALERT',
    createdAtIso: broadcast.triggeredAt || new Date().toISOString(),
  };
  const next = [order, ...loadMobilityDispatches()];
  saveMobilityDispatches(next);
  return next;
}

export function advanceMobilityDispatchStatus(
  items: MobilityDispatchOrder[],
  dispatchId: string,
  nextStatus: MobilityDispatchStatus,
  driverName = 'Ambulance Unit A1',
): MobilityDispatchOrder[] {
  const next = items.map((item) =>
    item.id === dispatchId
      ? { ...item, status: nextStatus, assignedDriver: driverName }
      : item,
  );
  saveMobilityDispatches(next);
  appendAuditEvent({
    actorRole: 'MOBILITY_VENDOR',
    actorLabel: driverName,
    action: `MOBILITY_${nextStatus}`,
    resourceType: 'mobilityDispatches',
    detail: `Dispatch ${dispatchId} moved to ${nextStatus}`,
  });
  return next;
}

export function loadWellnessReferrals(): WellnessReferral[] {
  return readArray(KEYS.wellnessReferrals, DEFAULT_WELLNESS);
}

export function saveWellnessReferrals(items: WellnessReferral[]): void {
  writeArray(KEYS.wellnessReferrals, 'wellnessReferrals', items);
}

export function createWellnessReferral(input: {
  patientName: string;
  patientId: string;
  category: WellnessReferral['category'];
  referredBy: string;
  reasonSummary: string;
}): WellnessReferral[] {
  const entry: WellnessReferral = {
    id: `wel-${Date.now()}`,
    patientName: input.patientName,
    patientId: input.patientId,
    category: input.category,
    referredBy: input.referredBy,
    reasonSummary: input.reasonSummary,
    status: 'REFERRED',
    createdAtIso: new Date().toISOString(),
  };
  const next = [entry, ...loadWellnessReferrals()];
  saveWellnessReferrals(next);
  appendAuditEvent({
    actorRole: 'CLINICIAN',
    actorLabel: input.referredBy,
    action: 'WELLNESS_REFERRAL_CREATED',
    resourceType: 'wellnessReferrals',
    detail: `${input.category} referral for ${input.patientId}`,
  });
  return next;
}

export function advanceWellnessReferralStatus(
  items: WellnessReferral[],
  referralId: string,
  nextStatus: WellnessReferralStatus,
  providerNote?: string,
): WellnessReferral[] {
  const next = items.map((item) =>
    item.id === referralId
      ? { ...item, status: nextStatus, providerNote: providerNote ?? item.providerNote }
      : item,
  );
  saveWellnessReferrals(next);
  appendAuditEvent({
    actorRole: 'WELLNESS_PROVIDER',
    actorLabel: 'Wellness Clinic',
    action: `WELLNESS_${nextStatus}`,
    resourceType: 'wellnessReferrals',
    detail: `Referral ${referralId} marked ${nextStatus}`,
  });
  return next;
}

export function loadPartnerRegistry(): PartnerOnboardingApplication[] {
  return readArray(KEYS.partnerRegistry, DEFAULT_PARTNERS);
}

export function savePartnerRegistry(items: PartnerOnboardingApplication[]): void {
  writeArray(KEYS.partnerRegistry, 'partnerRegistry', items);
}

export function approveOrSuspendPartner(
  items: PartnerOnboardingApplication[],
  partnerId: string,
  status: 'APPROVED' | 'SUSPENDED',
  workspaceId?: string,
): PartnerOnboardingApplication[] {
  const next = items.map((p) =>
    p.id === partnerId
      ? {
          ...p,
          status,
          workspaceId: workspaceId?.trim() || p.workspaceId,
          updatedAtIso: new Date().toISOString(),
        }
      : p,
  );
  savePartnerRegistry(next);
  appendAuditEvent({
    actorRole: 'SUPER_ADMIN',
    actorLabel: 'Platform Owner',
    action: `PARTNER_${status}`,
    resourceType: 'workspaces',
    detail: `Partner ${partnerId} set to ${status}${workspaceId ? ` (${workspaceId})` : ''}`,
  });
  return next;
}

export function loadAuditEvents(): AuditTrailEvent[] {
  return readArray(KEYS.auditEvents, DEFAULT_AUDIT);
}

export function appendAuditEvent(
  event: Omit<AuditTrailEvent, 'id' | 'createdAtIso'>,
): AuditTrailEvent[] {
  const entry: AuditTrailEvent = {
    ...event,
    id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    createdAtIso: new Date().toISOString(),
  };
  const next = [entry, ...loadAuditEvents()].slice(0, 100);
  writeArray(KEYS.auditEvents, 'auditEvents', next);
  return next;
}
