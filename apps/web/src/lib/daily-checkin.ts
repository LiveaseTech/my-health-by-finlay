export type ResponderRole = 'patient' | 'caregiver';

export type CheckInWindowId =
  | 'wake_up'
  | 'midday'
  | 'evening'
  | 'while_sleeping';

export type SymptomCategory =
  | 'pain'
  | 'sleep_energy'
  | 'digestion'
  | 'breathing_heart'
  | 'mind_mood'
  | 'warning_signs';

export type SymptomResolutionId =
  | 'none'
  | 'went_away_alone'
  | 'eased_by_practice'
  | 'eased_by_home_remedy'
  | 'still_present';

export type CarePreferenceId =
  | 'medical_doctor'
  | 'psychologist'
  | 'ayurveda_traditional'
  | 'homeopathy_naturopathy'
  | 'physio_chiro'
  | 'nutritionist'
  | 'gym_exercise'
  | 'health_learning';

export type MedicalNeedLevel = 'not_required' | 'medical_needed';
export type OutcomeStatus = 'ongoing' | 'improving' | 'cured';

export interface CheckInWindowOption {
  id: CheckInWindowId;
  label: string;
  shortHint: string;
}

export const CHECKIN_WINDOWS: CheckInWindowOption[] = [
  { id: 'wake_up', label: 'After Wake-Up', shortHint: 'Morning check' },
  { id: 'midday', label: 'Midday', shortHint: 'After meals / work' },
  { id: 'evening', label: 'Before Sleep', shortHint: 'Night check' },
  { id: 'while_sleeping', label: 'While Sleeping', shortHint: 'Woke up at night' },
];

export interface KnownSymptomOption {
  id: string;
  label: string;
  category: SymptomCategory;
  redFlag?: boolean;
}

export const SYMPTOM_CATEGORY_LABELS: Record<SymptomCategory, string> = {
  pain: 'Pain & Discomfort',
  sleep_energy: 'Sleep & Energy',
  digestion: 'Stomach & Digestion',
  breathing_heart: 'Breathing & Heart',
  mind_mood: 'Mind, Stress & Mood',
  warning_signs: 'Important Early Warning Signs',
};

export const KNOWN_SYMPTOMS: KnownSymptomOption[] = [
  { id: 'stomach_pain', label: 'Stomach / Abdominal Pain', category: 'pain' },
  { id: 'chest_tightness', label: 'Chest Tightness', category: 'pain', redFlag: true },
  { id: 'headache', label: 'Headache / Migraine', category: 'pain' },
  { id: 'back_joint_pain', label: 'Back or Joint Pain', category: 'pain' },
  { id: 'acid_reflux', label: 'Acid Reflux / Heartburn', category: 'pain' },

  { id: 'poor_sleep', label: 'Woke Up in Pain / Poor Sleep', category: 'sleep_energy' },
  { id: 'night_sweats', label: 'Night Sweats', category: 'sleep_energy' },
  { id: 'fatigue', label: 'Unusual Fatigue / Weakness', category: 'sleep_energy' },
  { id: 'dizziness', label: 'Dizziness / Lightheaded', category: 'sleep_energy' },

  { id: 'nausea_bloating', label: 'Nausea / Bloating', category: 'digestion' },
  { id: 'weight_loss', label: 'Unexplained Weight Loss', category: 'digestion', redFlag: true },
  { id: 'appetite_change', label: 'Loss of Appetite', category: 'digestion' },
  { id: 'bowel_change', label: 'Bowel Habit Change', category: 'digestion' },

  { id: 'persistent_cough', label: 'Persistent Cough', category: 'breathing_heart' },
  { id: 'short_breath', label: 'Shortness of Breath', category: 'breathing_heart', redFlag: true },
  { id: 'fast_heartbeat', label: 'Fast / Irregular Heartbeat', category: 'breathing_heart', redFlag: true },

  { id: 'stress', label: 'High Stress / Overthinking', category: 'mind_mood' },
  { id: 'anxiety', label: 'Anxiety / Restlessness', category: 'mind_mood' },
  { id: 'low_mood', label: 'Low Mood / Sadness', category: 'mind_mood' },

  { id: 'new_lump', label: 'New Lump or Swelling', category: 'warning_signs', redFlag: true },
  { id: 'unusual_bleeding', label: 'Unusual Bleeding / Bruising', category: 'warning_signs', redFlag: true },
  { id: 'skin_change', label: 'Skin Rash or Mole Change', category: 'warning_signs' },
  { id: 'fever', label: 'Fever / Chills', category: 'warning_signs' },
];

export const RESOLUTION_OPTIONS: Array<{
  id: Exclude<SymptomResolutionId, 'none'>;
  label: string;
}> = [
  { id: 'went_away_alone', label: 'Went away on its own' },
  { id: 'eased_by_practice', label: 'Eased by walking / stretching / rest' },
  { id: 'eased_by_home_remedy', label: 'Eased by water / home remedy' },
  { id: 'still_present', label: 'Still present now' },
];

export interface FoodOption {
  id: string;
  label: string;
}

export const FOOD_OPTIONS: FoodOption[] = [
  { id: 'home_cooked', label: 'Home-Cooked Balanced' },
  { id: 'fruits_veggies', label: 'Fruits & Vegetables' },
  { id: 'high_protein', label: 'High-Protein Meal' },
  { id: 'whole_grains', label: 'Whole Grains & Fiber' },
  { id: 'spicy_fried', label: 'Spicy / Oily / Fried' },
  { id: 'sugary_sweets', label: 'Sugary / Sweets' },
  { id: 'fast_food', label: 'Fast Food / Processed' },
  { id: 'caffeine', label: 'Coffee / Tea / Caffeine' },
  { id: 'late_night_meal', label: 'Late-Night Heavy Meal' },
  { id: 'skipped_meal', label: 'Skipped Meal' },
  { id: 'plenty_water', label: 'Plenty of Water' },
  { id: 'low_water', label: 'Low Water Intake' },
];

export interface AllergyOption {
  id: string;
  label: string;
}

export const FOOD_ALLERGY_TRIGGERS: AllergyOption[] = [
  { id: 'dairy', label: 'Milk / Dairy' },
  { id: 'gluten', label: 'Wheat / Gluten' },
  { id: 'nuts', label: 'Peanuts / Tree Nuts' },
  { id: 'shellfish', label: 'Seafood / Shellfish' },
  { id: 'eggs', label: 'Eggs' },
  { id: 'soy', label: 'Soy / Legumes' },
  { id: 'spicy_acidic', label: 'Spicy / Citrus / Tomato' },
  { id: 'caffeine', label: 'Coffee / Tea / Caffeine' },
  { id: 'sugar', label: 'Refined Sugar / Sweets' },
  { id: 'fried_oily', label: 'Oily / Fried Food' },
];

export const ALLERGY_REACTIONS: AllergyOption[] = [
  { id: 'stomach_pain', label: 'Stomach Pain / Bloating' },
  { id: 'skin_rash', label: 'Skin Rash / Hives / Itch' },
  { id: 'acid_reflux', label: 'Acidity / Nausea' },
  { id: 'swelling_breathing', label: 'Swelling / Breathing Tight' },
  { id: 'headache_fatigue', label: 'Headache / Heavy Drowsiness' },
];

export const MEDICINE_ALLERGY_CLASSES: AllergyOption[] = [
  { id: 'penicillin_antibiotics', label: 'Antibiotics (Penicillin / Amoxicillin)' },
  { id: 'painkillers_nsaid', label: 'Painkillers / NSAIDs (Ibuprofen / Diclofenac)' },
  { id: 'aspirin', label: 'Aspirin / Blood Thinners' },
  { id: 'sulfa_drugs', label: 'Sulfa Medicines' },
  { id: 'bp_heart', label: 'BP / Cholesterol Pills' },
  { id: 'cold_allergy', label: 'Cough / Allergy Syrups' },
  { id: 'herbal_supplements', label: 'Herbal / Traditional Mixtures' },
];

export interface FoodAllergyRecord {
  id: string;
  triggerId: string;
  label: string;
  reactions: string[];
  status: 'avoiding' | 'continuing';
  notedDate: string;
}

export interface MedicineAllergyRecord {
  id: string;
  classId: string;
  medicineName: string;
  reactions: string[];
  status: 'avoid_forever' | 'still_taking';
  notedDate: string;
}

export interface CareDirectoryOption {
  id: CarePreferenceId;
  title: string;
  shortDesc: string;
  href: string;
  tone: 'blue' | 'cyan' | 'green' | 'amber' | 'coral' | 'indigo';
}

export const CARE_DIRECTORY_OPTIONS: CareDirectoryOption[] = [
  {
    id: 'medical_doctor',
    title: 'Clinics & Medical Doctors',
    shortDesc: 'Primary GP, specialist evaluation, tests & early diagnosis.',
    href: '/dashboard#nearby-doctors',
    tone: 'blue',
  },
  {
    id: 'psychologist',
    title: 'Psychologists & Mental Wellbeing',
    shortDesc: 'Confidential stress, sleep, anxiety & emotional counseling.',
    href: '/dashboard#nearby-doctors',
    tone: 'indigo',
  },
  {
    id: 'ayurveda_traditional',
    title: 'Ayurveda & Traditional Care',
    shortDesc: 'Licensed traditional & holistic lifestyle consultations.',
    href: '/dashboard#nearby-doctors',
    tone: 'green',
  },
  {
    id: 'homeopathy_naturopathy',
    title: 'Homeopathy & Naturopathy',
    shortDesc: 'Gentle integrative supportive consultations.',
    href: '/dashboard#nearby-doctors',
    tone: 'cyan',
  },
  {
    id: 'physio_chiro',
    title: 'Physiotherapy & Mobility Rehab',
    shortDesc: 'Back, neck, joint, posture & recovery therapy.',
    href: '/dashboard#nearby-doctors',
    tone: 'amber',
  },
  {
    id: 'nutritionist',
    title: 'Nutrition & Gut Dietitians',
    shortDesc: 'Match daily meals, allergies & digestive comfort.',
    href: '/health-tips',
    tone: 'green',
  },
  {
    id: 'gym_exercise',
    title: 'Gym, Yoga & Guided Exercise',
    shortDesc: 'Daily movement, breathing practices & strength routines.',
    href: '/health-tips',
    tone: 'coral',
  },
  {
    id: 'health_learning',
    title: 'Health Learning & Prevention',
    shortDesc: 'Simple everyday guides on early warning signs.',
    href: '/health-tips',
    tone: 'indigo',
  },
];

export interface DailyCheckInEntry {
  id: string;
  timestamp: string;
  dateKey: string;
  createdAtMs?: number;
  patientId?: string;
  caregiverVerifiedBy?: 'otp' | 'fingerprint' | 'face_id';
  responder: ResponderRole;
  windowId: CheckInWindowId;
  symptomIds: string[];
  feelingGood: boolean;
  resolution: SymptomResolutionId;
  medicalCareRequired?: MedicalNeedLevel;
  outcomeStatus?: OutcomeStatus;
  curedDateKey?: string;
  foodIds: string[];
  carePreference: CarePreferenceId;
  optionalNote: string;
  painTypes?: string[];
  painSeverity?: 'Mild' | 'Moderate' | 'Strong';
  painDuration?: 'Today' | '2-3 Days' | '1+ Week';
  bodyGender?: 'male' | 'female';
  bodyPins?: Array<{
    id: string;
    xPercent: number;
    yPercent: number;
    side: 'front' | 'back' | 'left' | 'right';
  }>;
  bodyZones?: string[];
}

export interface BodyZoneRecommendation {
  zoneId: string;
  zoneLabel: string;
  selfCareSteps: string[];
  visitDoctorRecommended: boolean;
  doctorReason: string;
}

const ZONE_GUIDANCE: Record<
  string,
  { zoneLabel: string; selfCareSteps: string[] }
> = {
  head: {
    zoneLabel: 'Head & Neck',
    selfCareSteps: [
      'Drink a glass of water and rest in a calm, dim room for 20 minutes.',
      'Reduce bright screen glare and gently relax neck & jaw shoulders.',
      'Track if headache returns at the same time tomorrow.',
    ],
  },
  chest: {
    zoneLabel: 'Chest & Lungs',
    selfCareSteps: [
      'Sit upright in a comfortable position and take slow, steady breaths.',
      'Avoid heavy exertion or lying flat right after meals if reflux is suspected.',
      'Chest symptoms should be evaluated by a Doctor promptly.',
    ],
  },
  abdomen: {
    zoneLabel: 'Stomach & Core',
    selfCareSteps: [
      'Sip warm water slowly and choose light, plain meals instead of spicy/fried food.',
      'Avoid lying down within 2 hours after eating.',
      'Log which foods trigger discomfort in the Food Allergies section below.',
    ],
  },
  back_spine: {
    zoneLabel: 'Back & Spine',
    selfCareSteps: [
      'Keep gentle posture support behind your lower back and avoid heavy lifting.',
      'Use a warm compress for 15 minutes and take brief gentle walks.',
      'See physiotherapy or a Doctor if numbness shoots down the leg.',
    ],
  },
  arms: {
    zoneLabel: 'Shoulders & Arms',
    selfCareSteps: [
      'Rest the sore arm and avoid repetitive straining for today.',
      'Apply a cool or warm pack gently for 10–15 minutes.',
      'Consult a Doctor if swelling spreads or grip weakens.',
    ],
  },
  legs: {
    zoneLabel: 'Hips & Legs',
    selfCareSteps: [
      'Elevate the leg slightly while sitting and hydrate with plenty of water.',
      'Avoid standing still for long periods; gentle ankle circles help circulation.',
      'Visit a Doctor promptly if swelling or redness appears in one calf.',
    ],
  },
  skin_general: {
    zoneLabel: 'Full Body / Skin',
    selfCareSteps: [
      'Check if a new food, soap, or medicine was started within 24 hours.',
      'Keep the skin cool, clean, and avoid scratching.',
      'Seek medical review immediately if hives come with lip or breathing swelling.',
    ],
  },
};

export function getBodyZoneRecommendations(
  zoneId: string,
  severity: 'Mild' | 'Moderate' | 'Strong',
): BodyZoneRecommendation {
  const base = ZONE_GUIDANCE[zoneId] ?? ZONE_GUIDANCE.skin_general;
  const visitDoctorRecommended = severity === 'Strong' || zoneId === 'chest';
  const doctorReason =
    severity === 'Strong'
      ? 'Pain marked Severe — visit or book a nearby Doctor right away.'
      : zoneId === 'chest'
        ? 'Chest & breathing zone — Doctor review is strongly recommended.'
        : 'Saved for daily tracking (Doctor send is optional unless it becomes severe or lasts 3+ days).';

  return {
    zoneId: zoneId || 'skin_general',
    zoneLabel: base.zoneLabel,
    selfCareSteps: base.selfCareSteps,
    visitDoctorRecommended,
    doctorReason,
  };
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function canModifySymptomRecord(
  entry: DailyCheckInEntry,
  nowMs: number = Date.now(),
): { editable: boolean; daysLeft: number } {
  const createdMs =
    typeof entry.createdAtMs === 'number' && Number.isFinite(entry.createdAtMs)
      ? entry.createdAtMs
      : Date.parse(`${entry.dateKey}T12:00:00Z`);
  if (!Number.isFinite(createdMs)) {
    return { editable: false, daysLeft: 0 };
  }
  const ageMs = nowMs - createdMs;
  if (ageMs < 0 || ageMs > SEVEN_DAYS_MS) {
    return { editable: false, daysLeft: 0 };
  }
  const msRemaining = SEVEN_DAYS_MS - ageMs;
  const daysLeft = Math.max(1, Math.ceil(msRemaining / (24 * 60 * 60 * 1000)));
  return { editable: true, daysLeft };
}

export function applySymptomRecordEdit(
  entries: DailyCheckInEntry[],
  entryId: string,
  patch: Partial<Pick<DailyCheckInEntry, 'outcomeStatus' | 'curedDateKey' | 'medicalCareRequired'>>,
  nowMs: number = Date.now(),
): DailyCheckInEntry[] {
  return entries.map((entry) => {
    if (entry.id !== entryId) {
      return entry;
    }
    if (!canModifySymptomRecord(entry, nowMs).editable) {
      return entry;
    }
    return { ...entry, ...patch };
  });
}

export function deleteSymptomRecord(
  entries: DailyCheckInEntry[],
  entryId: string,
  nowMs: number = Date.now(),
): DailyCheckInEntry[] {
  return entries.filter((entry) => {
    if (entry.id !== entryId) {
      return true;
    }
    return !canModifySymptomRecord(entry, nowMs).editable;
  });
}

const ZONE_SYMPTOM_MAP: Record<string, string[]> = {
  head: ['headache', 'dizziness', 'fever', 'poor_sleep', 'stress', 'anxiety'],
  chest: ['chest_tightness', 'short_breath', 'fast_heartbeat', 'persistent_cough', 'acid_reflux'],
  abdomen: ['stomach_pain', 'acid_reflux', 'nausea_bloating', 'appetite_change', 'bowel_change', 'weight_loss'],
  back_spine: ['back_joint_pain', 'poor_sleep', 'fatigue', 'fever'],
  arms: ['back_joint_pain', 'new_lump', 'unusual_bleeding', 'skin_change'],
  legs: ['back_joint_pain', 'new_lump', 'dizziness', 'fatigue'],
  skin_general: ['skin_change', 'fever', 'fatigue', 'night_sweats', 'unusual_bleeding'],
};

const DEFAULT_COMMON_SYMPTOM_IDS = [
  'stomach_pain',
  'headache',
  'back_joint_pain',
  'chest_tightness',
  'fever',
  'fatigue',
];

export function getSymptomsForBodyZone(zoneId: string): KnownSymptomOption[] {
  const targetIds = ZONE_SYMPTOM_MAP[zoneId] ?? DEFAULT_COMMON_SYMPTOM_IDS;
  const byId = new Map(KNOWN_SYMPTOMS.map((item) => [item.id, item]));
  return targetIds
    .map((id) => byId.get(id))
    .filter((item): item is KnownSymptomOption => Boolean(item));
}

export function detectDefaultWindow(
  hour: number = new Date().getHours(),
): CheckInWindowId {
  if (hour >= 5 && hour <= 10) {
    return 'wake_up';
  }
  if (hour >= 11 && hour <= 16) {
    return 'midday';
  }
  if (hour >= 17 && hour <= 21) {
    return 'evening';
  }
  return 'while_sleeping';
}

export interface SymptomPersistenceSummary {
  symptomId: string;
  label: string;
  redFlag: boolean;
  firstDate: string;
  latestDate: string;
  daysPersisted: number;
  occurrences: number;
  status: 'ongoing' | 'improving' | 'cured' | 'returned';
  curedDate: string | null;
  medicalNeededCount: number;
  nonMedicalCount: number;
  needsAttention: boolean;
}

export interface DailyPatternGuidance {
  urgency: 'urgent' | 'early_check' | 'routine';
  headline: string;
  explanation: string;
  recommendedCareIds: CarePreferenceId[];
  recurringSelfResolvedSymptoms: string[];
  redFlagSymptoms: string[];
  persistingSymptoms: SymptomPersistenceSummary[];
}

const STORAGE_KEY = 'finlay_daily_checkins_v1';
const FOOD_ALLERGY_STORAGE_KEY = 'finlay_food_allergies_v1';
const MEDICINE_ALLERGY_STORAGE_KEY = 'finlay_medicine_allergies_v1';

export function loadDailyCheckIns(): DailyCheckInEntry[] {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DailyCheckInEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveDailyCheckIns(entries: DailyCheckInEntry[]): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota restrictions
  }
  if (typeof fetch === 'function') {
    void fetch('/api/local-care-sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: 'dailyCheckIns', value: entries }),
    }).catch(() => undefined);
  }
}

export function loadFoodAllergies(): FoodAllergyRecord[] {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(FOOD_ALLERGY_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as FoodAllergyRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveFoodAllergies(items: FoodAllergyRecord[]): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(FOOD_ALLERGY_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore
  }
  if (typeof fetch === 'function') {
    void fetch('/api/local-care-sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: 'foodAllergies', value: items }),
    }).catch(() => undefined);
  }
}

export function loadMedicineAllergies(): MedicineAllergyRecord[] {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(MEDICINE_ALLERGY_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MedicineAllergyRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveMedicineAllergies(items: MedicineAllergyRecord[]): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(MEDICINE_ALLERGY_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore
  }
  if (typeof fetch === 'function') {
    void fetch('/api/local-care-sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: 'medicineAllergies', value: items }),
    }).catch(() => undefined);
  }
}

function addUniqueCare(
  list: CarePreferenceId[],
  item: CarePreferenceId,
): void {
  if (!list.includes(item)) {
    list.push(item);
  }
}

function inclusiveDayDiff(startIso: string, endIso: string): number {
  const startMs = Date.parse(`${startIso}T00:00:00Z`);
  const endMs = Date.parse(`${endIso}T00:00:00Z`);
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) {
    return 1;
  }
  const diffDays = Math.floor((endMs - startMs) / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(1, diffDays);
}

export function analyzeSymptomPersistence(
  entries: DailyCheckInEntry[],
  todayDateKey: string = new Date().toISOString().slice(0, 10),
): SymptomPersistenceSummary[] {
  const symptomById = new Map(KNOWN_SYMPTOMS.map((item) => [item.id, item]));
  const grouped = new Map<string, DailyCheckInEntry[]>();

  for (const entry of entries) {
    if (entry.feelingGood) {
      continue;
    }
    for (const symId of entry.symptomIds) {
      const arr = grouped.get(symId) ?? [];
      arr.push(entry);
      grouped.set(symId, arr);
    }
  }

  const summaries: SymptomPersistenceSummary[] = [];

  for (const [symId, list] of grouped.entries()) {
    const sorted = [...list].sort((a, b) => a.dateKey.localeCompare(b.dateKey));
    const meta = symptomById.get(symId);
    const firstDate = sorted[0].dateKey;
    const latestEntry = sorted[sorted.length - 1];
    const latestDate = latestEntry.dateKey;

    const hadPriorCure = sorted.slice(0, -1).some((e) => e.outcomeStatus === 'cured');
    let status: SymptomPersistenceSummary['status'] = 'ongoing';
    let curedDate: string | null = null;

    if (latestEntry.outcomeStatus === 'cured') {
      status = 'cured';
      curedDate = latestEntry.curedDateKey || latestDate;
    } else if (hadPriorCure) {
      status = 'returned';
    } else if (latestEntry.outcomeStatus === 'improving') {
      status = 'improving';
    } else {
      status = 'ongoing';
    }

    const spanEnd =
      status === 'cured' && curedDate
        ? curedDate
        : todayDateKey > latestDate
          ? todayDateKey
          : latestDate;
    const daysPersisted = inclusiveDayDiff(firstDate, spanEnd);

    let medicalNeededCount = 0;
    let nonMedicalCount = 0;
    for (const item of sorted) {
      if (item.medicalCareRequired === 'medical_needed') {
        medicalNeededCount += 1;
      } else {
        nonMedicalCount += 1;
      }
    }

    const redFlag = Boolean(meta?.redFlag);
    const needsAttention =
      status !== 'cured' &&
      (redFlag ||
        status === 'returned' ||
        daysPersisted >= 3 ||
        sorted.length >= 2);

    summaries.push({
      symptomId: symId,
      label: meta?.label ?? symId,
      redFlag,
      firstDate,
      latestDate,
      daysPersisted,
      occurrences: sorted.length,
      status,
      curedDate,
      medicalNeededCount,
      nonMedicalCount,
      needsAttention,
    });
  }

  return summaries.sort((a, b) => {
    if (a.needsAttention !== b.needsAttention) {
      return a.needsAttention ? -1 : 1;
    }
    if (a.daysPersisted !== b.daysPersisted) {
      return b.daysPersisted - a.daysPersisted;
    }
    return b.latestDate.localeCompare(a.latestDate);
  });
}

export function evaluateDailyPatterns(
  entries: DailyCheckInEntry[],
  preferredCare: CarePreferenceId,
  foodAllergies: FoodAllergyRecord[] = [],
  medicineAllergies: MedicineAllergyRecord[] = [],
): DailyPatternGuidance {
  const symptomById = new Map(KNOWN_SYMPTOMS.map((item) => [item.id, item]));
  const counts = new Map<string, number>();
  const selfResolvedSet = new Set<string>();
  const redFlagsSet = new Set<string>();
  const allFoods = new Set<string>();
  const persistingSymptoms = analyzeSymptomPersistence(entries);

  for (const entry of entries) {
    for (const foodId of entry.foodIds) {
      allFoods.add(foodId);
    }
    if (entry.feelingGood) {
      continue;
    }
    for (const symId of entry.symptomIds) {
      counts.set(symId, (counts.get(symId) ?? 0) + 1);
      const meta = symptomById.get(symId);
      if (!meta) {
        continue;
      }
      if (meta.redFlag) {
        redFlagsSet.add(meta.label);
      }
      if (
        entry.resolution === 'went_away_alone' ||
        entry.resolution === 'eased_by_practice' ||
        entry.resolution === 'eased_by_home_remedy'
      ) {
        selfResolvedSet.add(symId);
      }
    }
  }

  const recurringSelfResolvedSymptoms: string[] = [];
  for (const [symId, count] of counts.entries()) {
    if (count >= 2 && selfResolvedSet.has(symId)) {
      const label = symptomById.get(symId)?.label ?? symId;
      recurringSelfResolvedSymptoms.push(label);
    } else if (count >= 2) {
      const label = symptomById.get(symId)?.label ?? symId;
      recurringSelfResolvedSymptoms.push(label);
    }
  }

  const continuingFoodAllergies = foodAllergies.filter(
    (item) => item.status === 'continuing',
  );
  const unsafeContinuingMedicines = medicineAllergies.filter(
    (item) => item.status === 'still_taking',
  );
  const longPersistingUnresolved = persistingSymptoms.filter(
    (item) => item.status !== 'cured' && item.daysPersisted >= 3,
  );
  const returnedSymptoms = persistingSymptoms.filter(
    (item) => item.status === 'returned',
  );

  const redFlagSymptoms = Array.from(redFlagsSet);
  const recommendedCareIds: CarePreferenceId[] = [];

  const hasMindOrSleep =
    (counts.get('stress') ?? 0) > 0 ||
    (counts.get('anxiety') ?? 0) > 0 ||
    (counts.get('low_mood') ?? 0) > 0 ||
    (counts.get('poor_sleep') ?? 0) > 0;

  const hasDigestion =
    (counts.get('stomach_pain') ?? 0) > 0 ||
    (counts.get('acid_reflux') ?? 0) > 0 ||
    (counts.get('nausea_bloating') ?? 0) > 0 ||
    (counts.get('bowel_change') ?? 0) > 0;

  const hasFoodTriggers =
    allFoods.has('spicy_fried') ||
    allFoods.has('late_night_meal') ||
    allFoods.has('fast_food') ||
    continuingFoodAllergies.length > 0;

  if (unsafeContinuingMedicines.length > 0 || redFlagSymptoms.length > 0) {
    addUniqueCare(recommendedCareIds, 'medical_doctor');
    if (hasMindOrSleep) {
      addUniqueCare(recommendedCareIds, 'psychologist');
    }
    if (continuingFoodAllergies.length > 0) {
      addUniqueCare(recommendedCareIds, 'nutritionist');
    }
    addUniqueCare(recommendedCareIds, preferredCare);
    addUniqueCare(recommendedCareIds, 'health_learning');

    const medNames = unsafeContinuingMedicines
      .map((m) => m.medicineName)
      .join(', ');
    const headline =
      unsafeContinuingMedicines.length > 0
        ? 'Stop & review medicine causing side-effects with a Doctor now'
        : 'Please consult a qualified Medical Doctor promptly';
    const explanation =
      unsafeContinuingMedicines.length > 0
        ? `You flagged an adverse reaction to ${medNames} while marked "Still Taking". Contact a doctor promptly before taking the next dose.`
        : `You logged an important warning symptom (${redFlagSymptoms.join(', ')}). Early medical assessment is much safer than waiting.`;

    return {
      urgency: 'urgent',
      headline,
      explanation,
      recommendedCareIds,
      recurringSelfResolvedSymptoms,
      redFlagSymptoms,
      persistingSymptoms,
    };
  }

  if (
    longPersistingUnresolved.length > 0 ||
    returnedSymptoms.length > 0 ||
    recurringSelfResolvedSymptoms.length > 0 ||
    continuingFoodAllergies.length > 0
  ) {
    addUniqueCare(recommendedCareIds, 'medical_doctor');
    if (hasDigestion && hasFoodTriggers) {
      addUniqueCare(recommendedCareIds, 'nutritionist');
    } else if (continuingFoodAllergies.length > 0) {
      addUniqueCare(recommendedCareIds, 'nutritionist');
    }
    if (hasMindOrSleep) {
      addUniqueCare(recommendedCareIds, 'psychologist');
      addUniqueCare(recommendedCareIds, 'gym_exercise');
    }
    addUniqueCare(recommendedCareIds, preferredCare);
    addUniqueCare(recommendedCareIds, 'health_learning');

    const summaryPieces: string[] = [];
    if (longPersistingUnresolved.length > 0) {
      summaryPieces.push(
        longPersistingUnresolved
          .map((s) => `${s.label} (${s.daysPersisted} days, not cured)`)
          .join(', '),
      );
    }
    if (returnedSymptoms.length > 0) {
      summaryPieces.push(
        `Returned: ${returnedSymptoms.map((s) => s.label).join(', ')}`,
      );
    }
    if (continuingFoodAllergies.length > 0) {
      summaryPieces.push(
        `Still continuing trigger food: ${continuingFoodAllergies.map((f) => f.label).join(', ')}`,
      );
    }
    if (
      summaryPieces.length === 0 &&
      recurringSelfResolvedSymptoms.length > 0
    ) {
      summaryPieces.push(recurringSelfResolvedSymptoms.join(', '));
    }

    return {
      urgency: 'early_check',
      headline:
        longPersistingUnresolved.length > 0
          ? 'Problem persisting — early Doctor review advised'
          : 'Early check-up recommended for returning clues',
      explanation: `System analysis: ${summaryPieces.join(' • ')}. Even non-medical daily issues that persist or return should be checked early.`,
      recommendedCareIds,
      recurringSelfResolvedSymptoms,
      redFlagSymptoms,
      persistingSymptoms,
    };
  }

  if (hasMindOrSleep) {
    addUniqueCare(recommendedCareIds, 'psychologist');
    addUniqueCare(recommendedCareIds, 'gym_exercise');
  }
  if (hasDigestion && hasFoodTriggers) {
    addUniqueCare(recommendedCareIds, 'nutritionist');
    addUniqueCare(recommendedCareIds, 'medical_doctor');
  }
  addUniqueCare(recommendedCareIds, preferredCare);
  addUniqueCare(recommendedCareIds, 'gym_exercise');
  addUniqueCare(recommendedCareIds, 'health_learning');

  if (entries.length === 0) {
    return {
      urgency: 'routine',
      headline: 'Log your first daily record today',
      explanation:
        'Record symptoms (medical or not), recovery status, and food or medicine allergies. The system tracks duration and cure progress automatically.',
      recommendedCareIds,
      recurringSelfResolvedSymptoms: [],
      redFlagSymptoms: [],
      persistingSymptoms,
    };
  }

  return {
    urgency: 'routine',
    headline: 'Daily records active — tracking recovery & habits',
    explanation:
      'Consistent calendar logs show how long any symptom lasts, when it cures, and which foods or medicines affect you.',
    recommendedCareIds,
    recurringSelfResolvedSymptoms: [],
    redFlagSymptoms: [],
    persistingSymptoms,
  };
}
