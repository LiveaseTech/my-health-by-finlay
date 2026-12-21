export type BodyGender = 'male' | 'female';

export type BodyLayer = 'skin' | 'muscle' | 'organs' | 'skeleton' | 'hologram';

export type BodySide = 'front' | 'back' | 'left' | 'right';

export type PainTypeId =
  | 'sharp'
  | 'throbbing'
  | 'burning'
  | 'cramp'
  | 'tingling'
  | 'swelling'
  | 'rash'
  | 'dizzy';

export interface PainTypeOption {
  id: PainTypeId;
  label: string;
  accentHex: string;
  bgClass: string;
}

export const PAIN_TYPE_OPTIONS: PainTypeOption[] = [
  { id: 'sharp', label: 'Sharp / Stab', accentHex: '#F5654A', bgClass: 'border-[#F5654A] bg-[#FFEBE8] text-[#B8321B]' },
  { id: 'throbbing', label: 'Dull / Throb', accentHex: '#F59E0B', bgClass: 'border-[#F59E0B] bg-[#FFF5D6] text-[#9A5B00]' },
  { id: 'burning', label: 'Burning / Acid', accentHex: '#EA580C', bgClass: 'border-[#EA580C] bg-[#FFEDD5] text-[#9A3412]' },
  { id: 'cramp', label: 'Tight / Cramp', accentHex: '#0D47A1', bgClass: 'border-[#0D47A1] bg-[#E8F3FF] text-[#0D47A1]' },
  { id: 'tingling', label: 'Tingling / Numb', accentHex: '#6366F1', bgClass: 'border-[#6366F1] bg-[#EEF2FF] text-[#4338CA]' },
  { id: 'swelling', label: 'Swelling / Lump', accentHex: '#00A8E8', bgClass: 'border-[#00A8E8] bg-[#E0F7FD] text-[#0077A8]' },
  { id: 'rash', label: 'Itch / Rash', accentHex: '#EC4899', bgClass: 'border-[#EC4899] bg-[#FCE7F3] text-[#9D174D]' },
  { id: 'dizzy', label: 'Breath / Dizzy', accentHex: '#10B981', bgClass: 'border-[#10B981] bg-[#E6FAEE] text-[#0F7A4D]' },
];

export type BodySystemId =
  | 'integumentary'
  | 'muscular'
  | 'skeletal'
  | 'respiratory'
  | 'circulatory'
  | 'digestive'
  | 'nervous'
  | 'urinary';

export const BODY_SYSTEMS_LIST: Array<{ id: BodySystemId; label: string }> = [
  { id: 'integumentary', label: 'Skin' },
  { id: 'muscular', label: 'Muscles' },
  { id: 'skeletal', label: 'Bones' },
  { id: 'respiratory', label: 'Lungs' },
  { id: 'circulatory', label: 'Heart' },
  { id: 'digestive', label: 'Stomach' },
  { id: 'nervous', label: 'Nerves' },
  { id: 'urinary', label: 'Kidney' },
];

export type BodyZoneId =
  | 'head'
  | 'chest'
  | 'abdomen'
  | 'back_spine'
  | 'arms'
  | 'legs'
  | 'skin_general';

export interface BodyZoneConfig {
  id: BodyZoneId;
  label: string;
  shortHint: string;
  xPercent: number;
  yPercent: number;
  layerHints: Record<BodyLayer, string>;
  commonSymptoms: string[];
}

export const BODY_ZONES: BodyZoneConfig[] = [
  {
    id: 'head',
    label: 'Head & Neck',
    shortHint: 'Headache, fever, eyes, throat',
    xPercent: 50,
    yPercent: 12,
    layerHints: {
      skin: 'Face rash, scalp, or eye area',
      muscle: 'Neck stiffness or jaw tension',
      organs: 'Brain, sinus, or throat',
      skeleton: 'Head pressure or neck joint',
      hologram: '3D head & cranial nerve scan',
    },
    commonSymptoms: ['Pain / Ache', 'Fever / Dizzy', 'Throat / Sinus', 'Rash / Swelling'],
  },
  {
    id: 'chest',
    label: 'Chest & Lungs',
    shortHint: 'Breathing, cough, chest tightness',
    xPercent: 50,
    yPercent: 30,
    layerHints: {
      skin: 'Chest skin rash or soreness',
      muscle: 'Chest wall strain',
      organs: 'Heart & Lungs breathing zone',
      skeleton: 'Rib or sternum pain',
      hologram: '3D cardiopulmonary mesh scan',
    },
    commonSymptoms: ['Tightness / Pain', 'Cough / Breathing', 'Fast Heartbeat', 'Strain'],
  },
  {
    id: 'abdomen',
    label: 'Stomach & Core',
    shortHint: 'Digestion, cramps, nausea',
    xPercent: 50,
    yPercent: 45,
    layerHints: {
      skin: 'Abdominal skin sensitivity',
      muscle: 'Core cramp or strain',
      organs: 'Stomach, liver & digestive tract',
      skeleton: 'Pelvic or lower rib area',
      hologram: '3D digestive & core scan',
    },
    commonSymptoms: ['Stomach Pain', 'Nausea / Acidity', 'Cramping', 'Bloating'],
  },
  {
    id: 'back_spine',
    label: 'Back & Spine',
    shortHint: 'Upper/lower back, posture, disc',
    xPercent: 50,
    yPercent: 38,
    layerHints: {
      skin: 'Back rash or surface soreness',
      muscle: 'Back muscle spasm',
      organs: 'Kidneys & spinal nerves',
      skeleton: 'Spine, disc, or vertebra pain',
      hologram: '3D spine & nerve scan',
    },
    commonSymptoms: ['Lower Back Pain', 'Upper Back Tightness', 'Shooting Nerve Pain', 'Stiffness'],
  },
  {
    id: 'arms',
    label: 'Shoulders & Arms',
    shortHint: 'Shoulder, elbow, wrist, hand',
    xPercent: 31,
    yPercent: 34,
    layerHints: {
      skin: 'Arm rash or insect bite',
      muscle: 'Shoulder or arm strain',
      organs: 'Blood flow & nerve tingling',
      skeleton: 'Shoulder, elbow, or wrist joint',
      hologram: '3D upper limb scan',
    },
    commonSymptoms: ['Joint Pain', 'Muscle Strain', 'Numbness / Tingling', 'Swelling'],
  },
  {
    id: 'legs',
    label: 'Hips & Legs',
    shortHint: 'Knee, ankle, calf, foot',
    xPercent: 44,
    yPercent: 72,
    layerHints: {
      skin: 'Leg swelling or foot skin',
      muscle: 'Thigh or calf cramp',
      organs: 'Circulation & leg nerves',
      skeleton: 'Hip, knee, or ankle joint',
      hologram: '3D lower limb & joint scan',
    },
    commonSymptoms: ['Knee / Ankle Pain', 'Muscle Cramp', 'Swelling', 'Difficulty Walking'],
  },
  {
    id: 'skin_general',
    label: 'Full Body / Skin',
    shortHint: 'Allergy, rash, tiredness, fever',
    xPercent: 69,
    yPercent: 44,
    layerHints: {
      skin: 'Widespread rash, hives, or itching',
      muscle: 'Full-body ache or fatigue',
      organs: 'Immune, endocrine & lymph',
      skeleton: 'Multiple joint aches',
      hologram: 'Full-body 3D hologram scan',
    },
    commonSymptoms: ['Itching / Hives', 'Fever & Fatigue', 'Multiple Joint Ache', 'Allergy Reaction'],
  },
];

export type CareCaseStatus =
  | 'SUBMITTED_TO_DOCTOR'
  | 'APPOINTMENT_REQUESTED'
  | 'APPOINTMENT_BOOKED'
  | 'PRESCRIBED_ACTIVE'
  | 'FOLLOW_UP_NEEDED'
  | 'RE_PRESCRIBED'
  | 'RECOVERED';

export interface PainPin {
  id: string;
  xPercent: number;
  yPercent: number;
  side: BodySide;
}

export interface PainStrokePoint {
  xPercent: number;
  yPercent: number;
}

export interface PainStroke {
  id: string;
  side: BodySide;
  kind: 'pain' | 'swelling';
  points: PainStrokePoint[];
}

export function zoneFromPoint(xPercent: number, yPercent: number, side: BodySide): BodyZoneId {
  if (yPercent < 17) {
    return 'head';
  }
  if (yPercent < 55 && Math.abs(xPercent - 50) > 24) {
    return 'arms';
  }
  if (yPercent < 40) {
    return side === 'back' ? 'back_spine' : 'chest';
  }
  if (yPercent < 56) {
    return side === 'back' ? 'back_spine' : 'abdomen';
  }
  return 'legs';
}

export type ProblemPriority = 'High' | 'Medium' | 'Mild';

export interface DoctorLineResponse {
  actionType: 'solution' | 'refer_specialist' | 'tests_needed' | 'follow_up';
  comment: string;
  referredSpecialty?: string;
  updatedAt: string;
}

export interface ProblemLineSnapshot {
  id: string;
  lineNumber: number;
  zoneId: BodyZoneId;
  zoneLabel: string;
  layerLabel: string;
  triggerLabel: string;
  sensationLabels: string[];
  severity: 'Mild' | 'Moderate' | 'Strong';
  duration: 'Today' | '2-3 Days' | '1+ Week';
  humanContextLabels: string[];
  patientOwnNote?: string;
  priorityLevel: ProblemPriority;
  recommendedSpecialty: string;
  doctorResponse?: DoctorLineResponse;
  hasSwellingDrawn?: boolean;
  lineSummary: string;
}

export interface CareAssessmentCase {
  id: string;
  gender: BodyGender;
  pins?: PainPin[];
  strokes?: PainStroke[];
  zoneId: BodyZoneId;
  zoneLabel: string;
  layer: BodyLayer;
  side: BodySide;
  symptomType: string;
  severity: 'Mild' | 'Moderate' | 'Strong';
  duration: 'Today' | '2-3 Days' | '1+ Week';
  pastRecordsAttached: boolean;
  patientNote: string;
  assessmentSummary?: string;
  problemLines?: ProblemLineSnapshot[];
  patientRecordsSummary?: string;
  status: CareCaseStatus;
  doctorNote?: string;
  requestedAppointmentSlot?: string;
  bookedAppointmentSlot?: string;
  prescriptionLabel?: string;
  courseDays?: number;
  patientFeedback?: string;
  updatedAt: string;
}

const STORAGE_KEY = 'finlay_care_loop_cases_v1';

export function loadCareCases(): CareAssessmentCase[] {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CareAssessmentCase[]) : [];
  } catch {
    return [];
  }
}

export function saveCareCases(cases: CareAssessmentCase[]): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cases));
  } catch {
    // Ignore storage quota errors
  }
  if (typeof fetch === 'function') {
    void fetch('/api/local-care-sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: 'cases', value: cases }),
    }).catch(() => undefined);
  }
}

export function getAngleForSide(side: BodySide): number {
  switch (side) {
    case 'front':
      return 0;
    case 'right':
      return 90;
    case 'back':
      return 180;
    case 'left':
      return 270;
  }
}

export function getSideFromAngle(angle: number): BodySide {
  const normalized = ((angle % 360) + 360) % 360;
  if (normalized >= 45 && normalized < 135) {
    return 'right';
  }
  if (normalized >= 135 && normalized < 225) {
    return 'back';
  }
  if (normalized >= 225 && normalized < 315) {
    return 'left';
  }
  return 'front';
}
