import type { CareAssessmentCase } from './care-loop';
import type {
  PrescriptionOrder,
  MobilityDispatchOrder,
  WellnessReferral,
  PartnerOnboardingApplication,
  AuditTrailEvent,
} from './cross-role-workflows';
import type {
  DailyCheckInEntry,
  FoodAllergyRecord,
  MedicineAllergyRecord,
} from './daily-checkin';
import type {
  EmergencyBroadcastEvent,
  RegisteredPatientProfile,
} from './patient-safety';

export interface LocalSyncStoreSnapshot {
  cases?: CareAssessmentCase[];
  dailyCheckIns?: DailyCheckInEntry[];
  foodAllergies?: FoodAllergyRecord[];
  medicineAllergies?: MedicineAllergyRecord[];
  emergencyBroadcasts?: EmergencyBroadcastEvent[];
  registeredPatients?: RegisteredPatientProfile[];
  prescriptions?: PrescriptionOrder[];
  mobilityDispatches?: MobilityDispatchOrder[];
  wellnessReferrals?: WellnessReferral[];
  partnerRegistry?: PartnerOnboardingApplication[];
  auditEvents?: AuditTrailEvent[];
}

export async function fetchLocalSyncState(): Promise<LocalSyncStoreSnapshot> {
  if (typeof window === 'undefined' || typeof fetch !== 'function') {
    return {};
  }
  try {
    const res = await fetch('/api/local-care-sync', { cache: 'no-store' });
    if (!res.ok) {
      return {};
    }
    const parsed = (await res.json()) as LocalSyncStoreSnapshot;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function hydrateLocalStorageKey(storageKey: string, value: unknown): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(value));
  } catch {
    // Ignore storage quota restrictions
  }
}

export function pushLocalSyncKey(key: keyof LocalSyncStoreSnapshot, value: unknown): void {
  if (typeof window === 'undefined' || typeof fetch !== 'function') {
    return;
  }
  void fetch('/api/local-care-sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key, value }),
  }).catch(() => undefined);
}
