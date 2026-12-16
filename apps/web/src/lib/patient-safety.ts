import type { DailyCheckInEntry } from './daily-checkin';

export type ContactRelation =
  | 'Parent'
  | 'Spouse'
  | 'Sibling'
  | 'Child'
  | 'Relative'
  | 'Doctor'
  | 'Mobility';

export interface EmergencyContact {
  id: string;
  name: string;
  relation: ContactRelation;
  phone: string;
}

export interface RegisteredPatientProfile {
  id: string;
  healthId: string;
  fullName: string;
  age: number;
  gender: 'male' | 'female';
  bloodGroup: string;
  avatarColor: string;
  emergencyContacts: EmergencyContact[];
  assignedDoctorName: string;
  mobilitySupportName: string;
  voluntaryPauseLogs: boolean;
  lastWellbeingAckDate?: string;
}

export type ConsentMethodId = 'otp' | 'fingerprint' | 'face_id';

export interface CaregiverConsentRecord {
  patientId: string;
  method: ConsentMethodId;
  verifiedAt: string;
  otpCode?: string;
}

export interface EmergencyBroadcastEvent {
  id: string;
  patientId: string;
  patientName: string;
  healthId: string;
  triggeredAt: string;
  reason: 'unresponsive_unconscious' | 'urgent_sos';
  notifiedRelatives: string[];
  notifiedDoctor: string;
  notifiedMobility: string;
  silentNoCall: true;
}

export interface WellbeingCheckInEvaluation {
  daysSinceLastRecord: number;
  notifyRelativesFor7DayGap: boolean;
  voluntaryPaused: boolean;
  companionRole: 'Brother' | 'Sister' | 'Parent';
  companionMessage: string;
}

const PATIENTS_STORAGE_KEY = 'finlay_registered_patients_v1';
const ACTIVE_PATIENT_KEY = 'finlay_active_patient_id_v1';
const EMERGENCY_LOG_KEY = 'finlay_emergency_broadcasts_v1';

export const DEFAULT_REGISTERED_PATIENTS: RegisteredPatientProfile[] = [
  {
    id: 'pat-1',
    healthId: 'FIN-PT-1042',
    fullName: 'Aarav Menon',
    age: 42,
    gender: 'male',
    bloodGroup: 'O+',
    avatarColor: '#0D47A1',
    assignedDoctorName: 'Dr. Priya Nair (Finlay Clinic)',
    mobilitySupportName: 'Finlay Mobility & Ambulance Dispatch',
    voluntaryPauseLogs: false,
    emergencyContacts: [
      { id: 'ec-1', name: 'Lakshmi Menon', relation: 'Spouse', phone: '+971-50-410-2211' },
      { id: 'ec-2', name: 'Raghavan Menon', relation: 'Parent', phone: '+91-98470-11223' },
      { id: 'ec-3', name: 'Dr. Priya Nair', relation: 'Doctor', phone: '+971-4-320-8890' },
    ],
  },
  {
    id: 'pat-2',
    healthId: 'FIN-PT-2089',
    fullName: 'Meera Menon',
    age: 68,
    gender: 'female',
    bloodGroup: 'A+',
    avatarColor: '#F5654A',
    assignedDoctorName: 'Dr. Omar Al-Mansoor (Gastro & GP)',
    mobilitySupportName: 'Wheelchair Medical Transport Unit',
    voluntaryPauseLogs: false,
    emergencyContacts: [
      { id: 'ec-4', name: 'Aarav Menon', relation: 'Child', phone: '+971-50-882-9901' },
      { id: 'ec-5', name: 'Kavya Nair', relation: 'Sibling', phone: '+91-98471-44556' },
      { id: 'ec-6', name: 'Finlay Rapid Dispatch', relation: 'Mobility', phone: '998 / Local SOS' },
    ],
  },
];

export function loadRegisteredPatients(): RegisteredPatientProfile[] {
  if (typeof window === 'undefined') {
    return DEFAULT_REGISTERED_PATIENTS;
  }
  try {
    const raw = window.localStorage.getItem(PATIENTS_STORAGE_KEY);
    if (!raw) {
      return DEFAULT_REGISTERED_PATIENTS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? (parsed as RegisteredPatientProfile[])
      : DEFAULT_REGISTERED_PATIENTS;
  } catch {
    return DEFAULT_REGISTERED_PATIENTS;
  }
}

export function saveRegisteredPatients(list: RegisteredPatientProfile[]): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(PATIENTS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota restrictions
  }
  if (typeof fetch === 'function') {
    void fetch('/api/local-care-sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: 'registeredPatients', value: list }),
    }).catch(() => undefined);
  }
}

export function loadActivePatientId(
  patients: RegisteredPatientProfile[],
): string {
  if (typeof window === 'undefined') {
    return patients[0]?.id ?? 'pat-1';
  }
  try {
    const saved = window.localStorage.getItem(ACTIVE_PATIENT_KEY);
    if (saved && patients.some((p) => p.id === saved)) {
      return saved;
    }
  } catch {
    // Ignore
  }
  return patients[0]?.id ?? 'pat-1';
}

export function saveActivePatientId(patientId: string): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(ACTIVE_PATIENT_KEY, patientId);
  } catch {
    // Ignore
  }
}

export function loadEmergencyBroadcasts(): EmergencyBroadcastEvent[] {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(EMERGENCY_LOG_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as EmergencyBroadcastEvent[]) : [];
  } catch {
    return [];
  }
}

export function saveEmergencyBroadcasts(list: EmergencyBroadcastEvent[]): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(EMERGENCY_LOG_KEY, JSON.stringify(list));
  } catch {
    // Ignore
  }
  if (typeof fetch === 'function') {
    void fetch('/api/local-care-sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: 'emergencyBroadcasts', value: list }),
    }).catch(() => undefined);
  }
}

export function generateSixDigitOtp(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return String(num);
}

export function registerNewPatient(
  existing: RegisteredPatientProfile[],
  input: {
    fullName: string;
    age: number;
    gender: 'male' | 'female';
    bloodGroup: string;
    emergencyContacts: Array<{
      name: string;
      relation: ContactRelation;
      phone: string;
    }>;
  },
): { profile: RegisteredPatientProfile; list: RegisteredPatientProfile[] } {
  const nameClean = input.fullName.trim();
  if (!nameClean) {
    throw new Error('Patient full name is required.');
  }
  const validContacts = input.emergencyContacts
    .filter((c) => c.name.trim() && c.phone.trim())
    .map((c, idx) => ({
      id: `ec-${Date.now()}-${idx}`,
      name: c.name.trim(),
      relation: c.relation,
      phone: c.phone.trim(),
    }));
  if (validContacts.length === 0) {
    throw new Error('Add at least 1 emergency relative or contact.');
  }

  const palette = ['#0D47A1', '#10B981', '#6366F1', '#F5654A', '#00A8E8'];
  const idNum = 3000 + existing.length * 17 + Math.floor(Math.random() * 90);
  const profile: RegisteredPatientProfile = {
    id: `pat-${Date.now()}`,
    healthId: `FIN-PT-${idNum}`,
    fullName: nameClean,
    age: Math.max(1, Math.min(120, Math.round(input.age || 30))),
    gender: input.gender,
    bloodGroup: input.bloodGroup.trim() || 'O+',
    avatarColor: palette[existing.length % palette.length],
    emergencyContacts: validContacts,
    assignedDoctorName: 'Assigned Family Doctor / Nearby On-Call GP',
    mobilitySupportName: 'Finlay Mobility & Ambulance Dispatch',
    voluntaryPauseLogs: false,
  };
  return {
    profile,
    list: [profile, ...existing],
  };
}

export function addEmergencyContactToPatient(
  list: RegisteredPatientProfile[],
  patientId: string,
  contact: { name: string; relation: ContactRelation; phone: string },
): RegisteredPatientProfile[] {
  const nameClean = contact.name.trim();
  const phoneClean = contact.phone.trim();
  if (!nameClean || !phoneClean) {
    throw new Error('Contact name and phone number are required.');
  }
  return list.map((p) =>
    p.id === patientId
      ? {
          ...p,
          emergencyContacts: [
            ...p.emergencyContacts,
            {
              id: `ec-${Date.now()}`,
              name: nameClean,
              relation: contact.relation,
              phone: phoneClean,
            },
          ],
        }
      : p,
  );
}

export function removeEmergencyContactFromPatient(
  list: RegisteredPatientProfile[],
  patientId: string,
  contactId: string,
): RegisteredPatientProfile[] {
  const target = list.find((p) => p.id === patientId);
  if (!target) {
    return list;
  }
  if (target.emergencyContacts.length <= 1) {
    throw new Error('At least 1 emergency contact must remain active for safety.');
  }
  return list.map((p) =>
    p.id === patientId
      ? {
          ...p,
          emergencyContacts: p.emergencyContacts.filter((c) => c.id !== contactId),
        }
      : p,
  );
}

export function buildSilentEmergencyBroadcast(
  patient: RegisteredPatientProfile,
  reason: 'unresponsive_unconscious' | 'urgent_sos' = 'unresponsive_unconscious',
): EmergencyBroadcastEvent {
  const relatives = patient.emergencyContacts.map(
    (c) => `${c.name} (${c.relation}: ${c.phone})`,
  );
  return {
    id: `emg-${Date.now()}`,
    patientId: patient.id,
    patientName: patient.fullName,
    healthId: patient.healthId,
    triggeredAt: new Date().toLocaleTimeString(),
    reason,
    notifiedRelatives:
      relatives.length > 0 ? relatives : ['Primary Emergency Relative'],
    notifiedDoctor: patient.assignedDoctorName,
    notifiedMobility: patient.mobilitySupportName,
    silentNoCall: true,
  };
}

export function evaluateWellbeingCheckInStatus(
  entries: DailyCheckInEntry[],
  patient: RegisteredPatientProfile,
  todayDateKey: string = new Date().toISOString().slice(0, 10),
): WellbeingCheckInEvaluation {
  const patientEntries = entries.filter(
    (e) => !e.patientId || e.patientId === patient.id,
  );
  let daysSinceLastRecord = 0;

  if (patientEntries.length > 0) {
    const latestIso = [...patientEntries]
      .map((e) => e.dateKey)
      .sort((a, b) => b.localeCompare(a))[0];
    const lastMs = Date.parse(`${latestIso}T00:00:00Z`);
    const todayMs = Date.parse(`${todayDateKey}T00:00:00Z`);
    if (Number.isFinite(lastMs) && Number.isFinite(todayMs)) {
      daysSinceLastRecord = Math.max(
        0,
        Math.floor((todayMs - lastMs) / (24 * 60 * 60 * 1000)),
      );
    }
  } else {
    daysSinceLastRecord = 0;
  }

  const notifyRelativesFor7DayGap =
    !patient.voluntaryPauseLogs && daysSinceLastRecord >= 7;

  const roles: Array<'Sister' | 'Brother' | 'Parent'> = [
    'Sister',
    'Brother',
    'Parent',
  ];
  const dayIndex = new Date(todayDateKey).getDate() || 1;
  const companionRole = roles[dayIndex % roles.length];

  const companionMessage = patient.voluntaryPauseLogs
    ? `Hey ${patient.fullName.split(' ')[0]} — checking in like a caring ${companionRole.toLowerCase()}. No need to log daily forms if you paused them, just tell us: are you feeling okay and safe today?`
    : notifyRelativesFor7DayGap
      ? `We missed you for ${daysSinceLastRecord} days and sent a gentle check-in ping to your emergency relatives so someone looks in on you.`
      : `Good day ${patient.fullName.split(' ')[0]} — checking in like family (${companionRole}). Even a 1-tap "Feeling Good" keeps your relatives at ease.`;

  return {
    daysSinceLastRecord,
    notifyRelativesFor7DayGap,
    voluntaryPaused: patient.voluntaryPauseLogs,
    companionRole,
    companionMessage,
  };
}
