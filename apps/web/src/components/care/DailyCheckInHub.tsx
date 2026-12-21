'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Apple,
  Ban,
  BookOpen,
  Brain,
  Calendar,
  Coffee,
  Cookie,
  Droplet,
  Dumbbell,
  Flame,
  GlassWater,
  HeartHandshake,
  HeartPulse,
  History,
  Leaf,
  Lock,
  MapPin,
  Moon,
  Pill,
  Pizza,
  RefreshCw,
  Salad,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Sun,
  Sunrise,
  Sunset,
  Trash2,
  UserCheck,
  Users,
  Utensils,
  Wheat,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import {
  getSideFromAngle,
  loadCareCases,
  saveCareCases,
  zoneFromPoint,
  type BodyGender,
  type CareAssessmentCase,
  type PainPin,
  type PainStroke,
} from '@/lib/care-loop';
import {
  ALLERGY_REACTIONS,
  CARE_DIRECTORY_OPTIONS,
  FOOD_ALLERGY_TRIGGERS,
  FOOD_OPTIONS,
  KNOWN_SYMPTOMS,
  MEDICINE_ALLERGY_CLASSES,
  applySymptomRecordEdit,
  canModifySymptomRecord,
  deleteSymptomRecord,
  detectDefaultWindow,
  evaluateDailyPatterns,
  loadDailyCheckIns,
  loadFoodAllergies,
  loadMedicineAllergies,
  saveDailyCheckIns,
  saveFoodAllergies,
  saveMedicineAllergies,
  type CarePreferenceId,
  type CheckInWindowId,
  type DailyCheckInEntry,
  type FoodAllergyRecord,
  type MedicineAllergyRecord,
  type OutcomeStatus,
  type ResponderRole,
} from '@/lib/daily-checkin';
import type {
  ProblemReportLine,
  StructuredCommunicationReport,
} from '@/lib/guided-assessment';
import {
  fetchLocalSyncState,
  hydrateLocalStorageKey,
} from '@/lib/local-care-sync';
import type {
  CaregiverConsentRecord,
  RegisteredPatientProfile,
} from '@/lib/patient-safety';
import { BodyExplorer3D } from './BodyExplorer3D';
import { GuidedDoctorInterview } from './GuidedDoctorInterview';
import { PatientIdentitySafetyBar } from './PatientIdentitySafetyBar';
import { PriorityProblemListCard } from './PriorityProblemListCard';

type DailyHubTab = 'guided' | 'foods_allergies' | 'history';

const CARE_ICONS: Record<CarePreferenceId, typeof Stethoscope> = {
  medical_doctor: Stethoscope,
  psychologist: Brain,
  ayurveda_traditional: Leaf,
  homeopathy_naturopathy: Sparkles,
  physio_chiro: HeartPulse,
  nutritionist: Utensils,
  gym_exercise: Dumbbell,
  health_learning: BookOpen,
};

const TONE_BADGES: Record<
  'blue' | 'cyan' | 'green' | 'amber' | 'coral' | 'indigo',
  string
> = {
  blue: 'bg-[#0D47A1] text-white',
  cyan: 'bg-[#00A8E8] text-white',
  green: 'bg-[#10B981] text-white',
  amber: 'bg-[#F59E0B] text-white',
  coral: 'bg-[#F5654A] text-white',
  indigo: 'bg-[#6366F1] text-white',
};

const FOOD_VISUALS: Record<
  string,
  { icon: typeof Utensils; badgeClass: string }
> = {
  home_cooked: { icon: Utensils, badgeClass: 'bg-[#10B981] text-white' },
  fruits_veggies: { icon: Apple, badgeClass: 'bg-[#10B981] text-white' },
  high_protein: { icon: Salad, badgeClass: 'bg-[#0D47A1] text-white' },
  whole_grains: { icon: Wheat, badgeClass: 'bg-[#F59E0B] text-white' },
  spicy_fried: { icon: Flame, badgeClass: 'bg-[#F5654A] text-white' },
  sugary_sweets: { icon: Cookie, badgeClass: 'bg-[#EC4899] text-white' },
  fast_food: { icon: Pizza, badgeClass: 'bg-[#F5654A] text-white' },
  caffeine: { icon: Coffee, badgeClass: 'bg-[#8B5CF6] text-white' },
  late_night_meal: { icon: Moon, badgeClass: 'bg-[#6366F1] text-white' },
  skipped_meal: { icon: Ban, badgeClass: 'bg-[#F59E0B] text-white' },
  plenty_water: { icon: GlassWater, badgeClass: 'bg-[#00A8E8] text-white' },
  low_water: { icon: Droplet, badgeClass: 'bg-[#DC2626] text-white' },
};

function isoDateDaysAgo(daysAgo: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().slice(0, 10);
}

function strokeCentroid(stroke: PainStroke): { xPercent: number; yPercent: number } {
  if (stroke.points.length === 0) {
    return { xPercent: 50, yPercent: 45 };
  }
  const sum = stroke.points.reduce(
    (acc, p) => ({ x: acc.x + p.xPercent, y: acc.y + p.yPercent }),
    { x: 0, y: 0 },
  );
  return {
    xPercent: sum.x / stroke.points.length,
    yPercent: sum.y / stroke.points.length,
  };
}

export function DailyCheckInHub() {
  const todayIso = isoDateDaysAgo(0);
  const [activeTab, setActiveTab] = useState<DailyHubTab>('guided');
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayIso);
  const [responder, setResponder] = useState<ResponderRole>('patient');
  const [selectedWindowId, setSelectedWindowId] = useState<CheckInWindowId>(() =>
    detectDefaultWindow(),
  );
  const [draftLines, setDraftLines] = useState<ProblemReportLine[]>([]);

  const [activePatient, setActivePatient] =
    useState<RegisteredPatientProfile | null>(null);
  const [caregiverConsent, setCaregiverConsent] =
    useState<CaregiverConsentRecord | null>(null);
  const [consentError, setConsentError] = useState<string>('');
  const [savedMsg, setSavedMsg] = useState<string>('');

  // 3D Body Pins & Freehand Drawing Strokes
  const [bodyGender, setBodyGender] = useState<BodyGender>('male');
  const [bodyAngle, setBodyAngle] = useState<number>(0);
  const [bodyPins, setBodyPins] = useState<PainPin[]>([]);
  const [bodyStrokes, setBodyStrokes] = useState<PainStroke[]>([]);
  const [markOrder, setMarkOrder] = useState<Array<{ kind: 'pin' | 'stroke'; id: string }>>([]);

  // Foods, Preferences & Allergies
  const [selectedFoods, setSelectedFoods] = useState<string[]>([]);
  const [carePreference, setCarePreference] =
    useState<CarePreferenceId>('medical_doctor');
  const [entries, setEntries] = useState<DailyCheckInEntry[]>([]);
  const [foodAllergies, setFoodAllergies] = useState<FoodAllergyRecord[]>([]);
  const [medicineAllergies, setMedicineAllergies] = useState<
    MedicineAllergyRecord[]
  >([]);

  const [selectedFoodTrigger, setSelectedFoodTrigger] = useState<string>('dairy');
  const [foodReactions, setFoodReactions] = useState<string[]>(['stomach_pain']);
  const [foodActionStatus, setFoodActionStatus] = useState<'avoiding' | 'continuing'>(
    'avoiding',
  );
  const [selectedMedClass, setSelectedMedClass] = useState<string>(
    'penicillin_antibiotics',
  );
  const [medicineName, setMedicineName] = useState<string>('');
  const [medReactions] = useState<string[]>(['skin_rash']);
  const [medActionStatus, setMedActionStatus] = useState<'avoid_forever' | 'still_taking'>(
    'avoid_forever',
  );

  useEffect(() => {
    setEntries(loadDailyCheckIns());
    setFoodAllergies(loadFoodAllergies());
    setMedicineAllergies(loadMedicineAllergies());
    void fetchLocalSyncState().then((synced) => {
      if (Array.isArray(synced.dailyCheckIns)) {
        hydrateLocalStorageKey('finlay_daily_checkins_v1', synced.dailyCheckIns);
        setEntries(synced.dailyCheckIns);
      }
      if (Array.isArray(synced.foodAllergies)) {
        hydrateLocalStorageKey('finlay_food_allergies_v1', synced.foodAllergies);
        setFoodAllergies(synced.foodAllergies);
      }
      if (Array.isArray(synced.medicineAllergies)) {
        hydrateLocalStorageKey('finlay_medicine_allergies_v1', synced.medicineAllergies);
        setMedicineAllergies(synced.medicineAllergies);
      }
    });
  }, []);

  const patientEntries = useMemo(() => {
    if (!activePatient) {
      return entries;
    }
    return entries.filter(
      (e) => !e.patientId || e.patientId === activePatient.id,
    );
  }, [entries, activePatient]);

  const patternGuidance = useMemo(
    () =>
      evaluateDailyPatterns(
        patientEntries,
        carePreference,
        foodAllergies,
        medicineAllergies,
      ),
    [patientEntries, carePreference, foodAllergies, medicineAllergies],
  );

  const activeZoneId = useMemo(() => {
    const last = markOrder[markOrder.length - 1];
    if (!last) {
      return null;
    }
    if (last.kind === 'pin') {
      const p = bodyPins.find((item) => item.id === last.id) ?? bodyPins[bodyPins.length - 1];
      return p ? zoneFromPoint(p.xPercent, p.yPercent, p.side) : null;
    }
    const s = bodyStrokes.find((item) => item.id === last.id) ?? bodyStrokes[bodyStrokes.length - 1];
    if (!s) {
      return null;
    }
    const c = strokeCentroid(s);
    return zoneFromPoint(c.xPercent, c.yPercent, s.side);
  }, [markOrder, bodyPins, bodyStrokes]);

  const hasSwellingDrawn = useMemo(
    () => bodyStrokes.some((s) => s.kind === 'swelling'),
    [bodyStrokes],
  );

  function handleSelectPatient(patient: RegisteredPatientProfile) {
    setActivePatient(patient);
    setBodyGender(patient.gender);
    setConsentError('');
  }

  function handleAddBodyPin(pin: Omit<PainPin, 'id'>) {
    const id = `dc-pin-${Date.now()}-${bodyPins.length}`;
    setSavedMsg('');
    setBodyPins((prev) => [...prev, { ...pin, id }]);
    setMarkOrder((prev) => [...prev, { kind: 'pin', id }]);
  }

  function handleAddBodyStroke(stroke: Omit<PainStroke, 'id'>) {
    const id = `dc-stroke-${Date.now()}-${bodyStrokes.length}`;
    setSavedMsg('');
    setBodyStrokes((prev) => [...prev, { ...stroke, id }]);
    setMarkOrder((prev) => [...prev, { kind: 'stroke', id }]);
  }

  function handleUndoMark() {
    const last = markOrder[markOrder.length - 1];
    if (!last) {
      return;
    }
    setMarkOrder((prev) => prev.slice(0, -1));
    if (last.kind === 'pin') {
      setBodyPins((prev) => prev.filter((p) => p.id !== last.id));
    } else {
      setBodyStrokes((prev) => prev.filter((s) => s.id !== last.id));
    }
  }

  function handleClearMarks() {
    setBodyPins([]);
    setBodyStrokes([]);
    setMarkOrder([]);
  }

  function verifyCaregiverConsent(): boolean {
    setConsentError('');
    if (
      responder === 'caregiver' &&
      activePatient &&
      caregiverConsent?.patientId !== activePatient.id
    ) {
      setConsentError(
        `Caregiver update requires ${activePatient.fullName}'s OTP, Fingerprint, or Face confirmation above (or use Unresponsive Emergency if unconscious).`,
      );
      return false;
    }
    return true;
  }

  function handleSaveGuidedReport(report: StructuredCommunicationReport) {
    if (!verifyCaregiverConsent()) {
      return;
    }
    const cleanDate = selectedDateKey || isoDateDaysAgo(0);
    const nowMs = Date.now();
    const allSensations = Array.from(
      new Set(report.lines.flatMap((l) => l.sensationLabels)),
    );
    const allZones = Array.from(new Set(report.lines.map((l) => l.zoneLabel)));
    const nextEntry: DailyCheckInEntry = {
      id: `dci-${nowMs}`,
      timestamp: new Date().toLocaleTimeString(),
      dateKey: cleanDate,
      createdAtMs: nowMs,
      patientId: activePatient?.id,
      caregiverVerifiedBy:
        responder === 'caregiver' ? caregiverConsent?.method : undefined,
      responder,
      windowId: selectedWindowId,
      symptomIds: report.matchedSymptomIds,
      feelingGood: false,
      resolution: 'still_present',
      medicalCareRequired: report.doctorOptional ? 'not_required' : 'medical_needed',
      outcomeStatus: 'ongoing',
      foodIds: selectedFoods,
      carePreference,
      optionalNote: report.combinedSummary,
      painTypes: allSensations,
      painSeverity: report.highestSeverity,
      painDuration: report.longestDuration,
      bodyGender,
      bodyPins: bodyPins.length > 0 ? bodyPins : undefined,
      bodyZones: allZones,
    };
    const nextList = [nextEntry, ...entries];
    setEntries(nextList);
    saveDailyCheckIns(nextList);
    handleClearMarks();
    setSavedMsg(
      `Saved ${report.lines.length}-line assessment report for ${cleanDate} (editable 7 days).`,
    );
  }

  function handleSendReportToDoctor(report: StructuredCommunicationReport) {
    if (!verifyCaregiverConsent()) {
      return;
    }
    const primaryLine = report.lines[0];
    const cases = loadCareCases();
    const nextCase: CareAssessmentCase = {
      id: `case-${Date.now()}`,
      gender: bodyGender,
      pins: bodyPins,
      strokes: bodyStrokes,
      zoneId: primaryLine?.zoneId ?? 'back_spine',
      zoneLabel: report.lines.map((l) => l.zoneLabel).join(' + '),
      layer: primaryLine?.layerLabel.toLowerCase().includes('bone')
        ? 'skeleton'
        : primaryLine?.layerLabel.toLowerCase().includes('muscle')
          ? 'muscle'
          : primaryLine?.layerLabel.toLowerCase().includes('internal')
            ? 'organs'
            : 'skin',
      side: getSideFromAngle(bodyAngle),
      symptomType: report.combinedSummary,
      severity: report.highestSeverity,
      duration: report.longestDuration,
      pastRecordsAttached: true,
      patientNote: `${report.lines.length} clearly separated concern line(s) for Doctor review.`,
      assessmentSummary: report.combinedSummary,
      problemLines: report.lines,
      patientRecordsSummary: `${entries.length} daily log(s), ${foodAllergies.length} food allergy note(s), ${medicineAllergies.length} medicine allergy alert(s)`,
      status: 'SUBMITTED_TO_DOCTOR',
      updatedAt: new Date().toLocaleTimeString(),
    };
    saveCareCases([nextCase, ...cases]);
    handleClearMarks();
    setSavedMsg(
      `Shared clear ${report.lines.length}-line report with your Doctor.`,
    );
  }

  function handleQuickWellbeingOkay() {
    const nowMs = Date.now();
    const cleanDate = isoDateDaysAgo(0);
    const nextEntry: DailyCheckInEntry = {
      id: `dci-ok-${nowMs}`,
      timestamp: new Date().toLocaleTimeString(),
      dateKey: cleanDate,
      createdAtMs: nowMs,
      patientId: activePatient?.id,
      responder,
      windowId: selectedWindowId,
      symptomIds: [],
      feelingGood: true,
      resolution: 'none',
      medicalCareRequired: 'not_required',
      outcomeStatus: 'cured',
      curedDateKey: cleanDate,
      foodIds: selectedFoods,
      carePreference,
      optionalNote: 'Feeling good check-in',
    };
    const nextList = [nextEntry, ...entries];
    setEntries(nextList);
    saveDailyCheckIns(nextList);
    setSavedMsg('Saved "No Pain — Feeling Good" for today.');
  }

  function toggleFood(id: string) {
    setSelectedFoods((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function handleSaveFoodsOnly() {
    if (!verifyCaregiverConsent()) {
      return;
    }
    const nowMs = Date.now();
    const nextEntry: DailyCheckInEntry = {
      id: `dci-food-${nowMs}`,
      timestamp: new Date().toLocaleTimeString(),
      dateKey: selectedDateKey || isoDateDaysAgo(0),
      createdAtMs: nowMs,
      patientId: activePatient?.id,
      responder,
      windowId: selectedWindowId,
      symptomIds: [],
      feelingGood: true,
      resolution: 'none',
      medicalCareRequired: 'not_required',
      outcomeStatus: 'cured',
      foodIds: selectedFoods,
      carePreference,
      optionalNote: 'Daily food log',
    };
    const nextList = [nextEntry, ...entries];
    setEntries(nextList);
    saveDailyCheckIns(nextList);
    setSavedMsg('Daily foods saved to timeline.');
  }

  function toggleReaction(
    current: string[],
    setFn: (next: string[]) => void,
    reactionId: string,
  ) {
    setFn(
      current.includes(reactionId)
        ? current.filter((item) => item !== reactionId)
        : [...current, reactionId],
    );
  }

  function handleEditEntryOutcome(entryId: string, nextOutcome: OutcomeStatus) {
    const dateNow = isoDateDaysAgo(0);
    const nextList = applySymptomRecordEdit(entries, entryId, {
      outcomeStatus: nextOutcome,
      curedDateKey: nextOutcome === 'cured' ? dateNow : undefined,
    });
    setEntries(nextList);
    saveDailyCheckIns(nextList);
  }

  function handleDeleteEntry(entryId: string) {
    const nextList = deleteSymptomRecord(entries, entryId);
    setEntries(nextList);
    saveDailyCheckIns(nextList);
  }

  function handleMarkSymptomStatus(symptomId: string, nextOutcome: OutcomeStatus) {
    const nowMs = Date.now();
    const dateNow = isoDateDaysAgo(0);
    const syntheticEntry: DailyCheckInEntry = {
      id: `dci-upd-${nowMs}`,
      timestamp: new Date().toLocaleTimeString(),
      dateKey: dateNow,
      createdAtMs: nowMs,
      patientId: activePatient?.id,
      responder,
      windowId: detectDefaultWindow(),
      symptomIds: [symptomId],
      feelingGood: false,
      resolution:
        nextOutcome === 'cured' ? 'went_away_alone' : 'still_present',
      medicalCareRequired: 'not_required',
      outcomeStatus: nextOutcome,
      curedDateKey: nextOutcome === 'cured' ? dateNow : undefined,
      foodIds: [],
      carePreference,
      optionalNote: 'Status updated in Duration Analyzer',
    };
    const nextList = [syntheticEntry, ...entries];
    setEntries(nextList);
    saveDailyCheckIns(nextList);
  }

  function handleAddFoodAllergy() {
    const triggerMeta = FOOD_ALLERGY_TRIGGERS.find(
      (f) => f.id === selectedFoodTrigger,
    );
    if (!triggerMeta) {
      return;
    }
    const next: FoodAllergyRecord = {
      id: `fa-${Date.now()}`,
      triggerId: triggerMeta.id,
      label: triggerMeta.label,
      reactions: foodReactions.length > 0 ? foodReactions : ['stomach_pain'],
      status: foodActionStatus,
      notedDate: selectedDateKey || isoDateDaysAgo(0),
    };
    const nextList = [next, ...foodAllergies];
    setFoodAllergies(nextList);
    saveFoodAllergies(nextList);
  }

  function handleToggleFoodAllergyStatus(id: string) {
    const nextList: FoodAllergyRecord[] = foodAllergies.map((item) =>
      item.id === id
        ? { ...item, status: item.status === 'avoiding' ? 'continuing' : 'avoiding' }
        : item,
    );
    setFoodAllergies(nextList);
    saveFoodAllergies(nextList);
  }

  function handleDeleteFoodAllergy(id: string) {
    const nextList = foodAllergies.filter((item) => item.id !== id);
    setFoodAllergies(nextList);
    saveFoodAllergies(nextList);
  }

  function handleAddMedicineAllergy() {
    const medClass = MEDICINE_ALLERGY_CLASSES.find(
      (m) => m.id === selectedMedClass,
    );
    if (!medClass) {
      return;
    }
    const cleanName = medicineName.trim() || medClass.label;
    const next: MedicineAllergyRecord = {
      id: `ma-${Date.now()}`,
      classId: medClass.id,
      medicineName: cleanName,
      reactions: medReactions.length > 0 ? medReactions : ['skin_rash'],
      status: medActionStatus,
      notedDate: selectedDateKey || isoDateDaysAgo(0),
    };
    const nextList = [next, ...medicineAllergies];
    setMedicineAllergies(nextList);
    saveMedicineAllergies(nextList);
    setMedicineName('');
  }

  function handleToggleMedicineAllergyStatus(id: string) {
    const nextList: MedicineAllergyRecord[] = medicineAllergies.map((item) =>
      item.id === id
        ? {
            ...item,
            status:
              item.status === 'avoid_forever' ? 'still_taking' : 'avoid_forever',
          }
        : item,
    );
    setMedicineAllergies(nextList);
    saveMedicineAllergies(nextList);
  }

  function handleDeleteMedicineAllergy(id: string) {
    const nextList = medicineAllergies.filter((item) => item.id !== id);
    setMedicineAllergies(nextList);
    saveMedicineAllergies(nextList);
  }

  return (
    <div className="space-y-4">
      {/* Slim Header + Clean 3-Tab Switcher (Eliminates Overcrowding) */}
      <Card
        surface="white"
        padding="sm"
        className="border-t-4 border-t-[#10B981] bg-gradient-to-r from-[#E6FAEE] via-white to-[#E8F3FF] px-4 py-2.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#10B981] text-white">
              <HeartHandshake className="h-4 w-4" />
            </span>
            <h1 className="text-sm font-bold text-brand-deep-blue sm:text-base">
              Daily Symptoms, Body Check &amp; Allergies
            </h1>
            <Badge tone="green">Step-by-Step • Editable 7d</Badge>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/dashboard#nearby-doctors">
              <Button variant="cyan" size="sm">
                <MapPin className="h-3.5 w-3.5" />
                <span>Nearby Doctors</span>
              </Button>
            </Link>
            <Link href="/records">
              <Button variant="outline" size="sm">
                <Calendar className="h-3.5 w-3.5" />
                <span>Past Records</span>
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      <PatientIdentitySafetyBar
        responder={responder}
        entries={entries}
        activePatient={activePatient ?? undefined}
        onSelectPatient={handleSelectPatient}
        caregiverConsent={caregiverConsent}
        onVerifyCaregiverConsent={setCaregiverConsent}
        onQuickWellbeingPing={(st) => {
          if (st === 'okay') {
            handleQuickWellbeingOkay();
          }
        }}
      />

      {/* Clean Calm 3-Tab Navigation */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {(
          [
            {
              id: 'guided',
              label: '1. Body Check & Symptoms',
              icon: Activity,
              badge: `${bodyPins.length + bodyStrokes.length} marks`,
            },
            {
              id: 'foods_allergies',
              label: '2. Foods & Allergies',
              icon: Apple,
              badge: `${foodAllergies.length + medicineAllergies.length} alerts`,
            },
            {
              id: 'history',
              label: '3. Duration & History',
              icon: History,
              badge: `${patientEntries.length} logs`,
            },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center justify-between gap-2 rounded-2xl border-2 px-4 py-2.5 text-left transition ${
                active
                  ? 'border-[#0D47A1] bg-[#0D47A1] text-white shadow-sm'
                  : 'border-brand-border bg-white text-brand-deep-blue hover:bg-brand-light-blue'
              }`}
            >
              <span className="flex items-center gap-2 text-xs font-bold sm:text-sm">
                <Icon className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  active
                    ? 'bg-white/20 text-white'
                    : 'bg-[#EEF5FF] text-[#0D47A1]'
                }`}
              >
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Uncluttered 3D Body + Step-by-Step Guided Doctor Interview */}
      {activeTab === 'guided' ? (
        <div className="space-y-4">
          <Card surface="white" padding="lg" className="space-y-4 border-t-4 border-t-[#0D47A1]">
            {/* Compact Daily Check-In Moment Strip (Wake-Up / Midday / Sleep) */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-border pb-3">
              <span className="text-xs font-bold text-brand-deep-blue">
                Today&apos;s Routine Moment:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'wake_up', label: 'After Wake-Up', icon: Sunrise },
                    { id: 'midday', label: 'Midday', icon: Sun },
                    { id: 'evening', label: 'Before Sleep', icon: Sunset },
                    { id: 'while_sleeping', label: 'While Sleeping', icon: Moon },
                  ] as const
                ).map((moment) => {
                  const Icon = moment.icon;
                  const active = selectedWindowId === moment.id;
                  const doneToday = patientEntries.some(
                    (e) => e.dateKey === todayIso && e.windowId === moment.id,
                  );
                  return (
                    <button
                      key={moment.id}
                      type="button"
                      onClick={() => setSelectedWindowId(moment.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition ${
                        active
                          ? 'border-[#0D47A1] bg-[#0D47A1] text-white'
                          : doneToday
                            ? 'border-[#10B981] bg-[#E6FAEE] text-[#0F7A4D]'
                            : 'border-brand-border bg-white text-brand-deep-blue hover:bg-brand-light-blue'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{moment.label}</span>
                      {doneToday ? <span>✓</span> : null}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <BodyExplorer3D
                  gender={bodyGender}
                  onChangeGender={setBodyGender}
                  angle={bodyAngle}
                  onChangeAngle={setBodyAngle}
                  pins={bodyPins}
                  onAddPin={handleAddBodyPin}
                  onUndoPin={handleUndoMark}
                  onClearPins={handleClearMarks}
                  strokes={bodyStrokes}
                  onAddStroke={handleAddBodyStroke}
                  onUndoMark={handleUndoMark}
                  onClearMarks={handleClearMarks}
                />
              </div>

              <div className="lg:col-span-7">
                <GuidedDoctorInterview
                  activeZoneId={activeZoneId}
                  markCount={bodyPins.length + bodyStrokes.length}
                  hasSwellingDrawn={hasSwellingDrawn}
                  onSaveReport={handleSaveGuidedReport}
                  onSendToDoctor={handleSendReportToDoctor}
                  onResetMarks={handleClearMarks}
                  onLinesChange={setDraftLines}
                  externalLines={draftLines}
                  onFeelingGoodToday={handleQuickWellbeingOkay}
                  statusMessage={savedMsg}
                  errorMessage={consentError}
                />
              </div>
            </div>
          </Card>

          <PriorityProblemListCard
            lines={draftLines}
            onRemoveLine={(lineId) =>
              setDraftLines((prev) => prev.filter((l) => l.id !== lineId))
            }
          />

          {/* Compact 1-Row Date & Caregiver Switcher */}
          <Card surface="white" padding="sm" className="px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Calendar className="h-4 w-4 text-[#0D47A1]" />
                <input
                  id="daily-record-date"
                  type="date"
                  max={todayIso}
                  value={selectedDateKey}
                  onChange={(e) => setSelectedDateKey(e.target.value || todayIso)}
                  className="rounded-lg border border-brand-border bg-white px-2.5 py-1 text-xs font-bold text-[#0D47A1]"
                />
                {[
                  { label: 'Today', daysAgo: 0 },
                  { label: 'Yesterday', daysAgo: 1 },
                  { label: '2 Days Ago', daysAgo: 2 },
                ].map((chip) => {
                  const target = isoDateDaysAgo(chip.daysAgo);
                  const active = selectedDateKey === target;
                  return (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => setSelectedDateKey(target)}
                      className={`rounded-full border px-3 py-1 text-xs font-bold ${
                        active
                          ? 'border-[#0D47A1] bg-[#0D47A1] text-white'
                          : 'border-brand-border bg-white text-brand-deep-blue'
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setResponder('patient');
                    setConsentError('');
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                    responder === 'patient'
                      ? 'bg-[#0D47A1] text-white'
                      : 'border border-brand-border bg-white text-brand-deep-blue'
                  }`}
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  <span>Patient</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setResponder('caregiver');
                    setConsentError('');
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                    responder === 'caregiver'
                      ? 'bg-[#F5654A] text-white'
                      : 'border border-brand-border bg-white text-brand-deep-blue'
                  }`}
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>Caregiver</span>
                </button>
              </div>
            </div>
          </Card>
        </div>
      ) : null}

      {/* TAB 2: Foods & Allergies */}
      {activeTab === 'foods_allergies' ? (
        <div className="space-y-5">
          <Card surface="white" padding="lg" className="space-y-4 border-t-4 border-t-[#F59E0B]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#F59E0B] text-white">
                  <Utensils className="h-4 w-4" />
                </span>
                <h2 className="text-base font-bold text-brand-deep-blue">
                  Today&apos;s Foods &amp; Drinks
                </h2>
              </div>
              <Button variant="primary" size="sm" onClick={handleSaveFoodsOnly}>
                Save Daily Foods ({selectedFoods.length})
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
              {FOOD_OPTIONS.map((food) => {
                const active = selectedFoods.includes(food.id);
                const visual = FOOD_VISUALS[food.id] ?? {
                  icon: Utensils,
                  badgeClass: 'bg-[#F59E0B] text-white',
                };
                const Icon = visual.icon;
                return (
                  <button
                    key={food.id}
                    type="button"
                    onClick={() => toggleFood(food.id)}
                    className={`flex items-center gap-2.5 rounded-2xl border-2 p-2.5 text-left transition ${
                      active
                        ? 'border-[#F59E0B] bg-[#FFFBEB] shadow-sm'
                        : 'border-brand-border bg-white'
                    }`}
                  >
                    <span
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${visual.badgeClass}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-xs font-bold text-brand-deep-blue">
                      {food.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card surface="white" padding="lg" className="space-y-4 border-t-4 border-t-[#EC4899]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-brand-deep-blue">
                Specific Food Allergies &amp; Side-Effects
              </h2>
              <Badge tone="coral">{foodAllergies.length} Food Triggers</Badge>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {FOOD_ALLERGY_TRIGGERS.map((trigger) => (
                <button
                  key={trigger.id}
                  type="button"
                  onClick={() => setSelectedFoodTrigger(trigger.id)}
                  className={`rounded-xl border-2 p-2 text-xs font-bold ${
                    selectedFoodTrigger === trigger.id
                      ? 'border-[#EC4899] bg-[#FCE7F3] text-[#9D174D]'
                      : 'border-brand-border bg-white text-brand-deep-blue'
                  }`}
                >
                  {trigger.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              {ALLERGY_REACTIONS.map((react) => (
                <button
                  key={react.id}
                  type="button"
                  onClick={() =>
                    toggleReaction(foodReactions, setFoodReactions, react.id)
                  }
                  className={`rounded-full border px-3 py-1 text-xs font-bold ${
                    foodReactions.includes(react.id)
                      ? 'border-[#F5654A] bg-[#F5654A] text-white'
                      : 'border-brand-border bg-white text-brand-body'
                  }`}
                >
                  {react.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => setFoodActionStatus('avoiding')}
                className={`rounded-xl border-2 px-3 py-2 text-xs font-bold ${
                  foodActionStatus === 'avoiding'
                    ? 'border-[#10B981] bg-[#E6FAEE] text-[#0F7A4D]'
                    : 'border-brand-border bg-white text-brand-body'
                }`}
              >
                Avoiding Now (Safe)
              </button>
              <button
                type="button"
                onClick={() => setFoodActionStatus('continuing')}
                className={`rounded-xl border-2 px-3 py-2 text-xs font-bold ${
                  foodActionStatus === 'continuing'
                    ? 'border-[#F59E0B] bg-[#FFF5D6] text-[#9A5B00]'
                    : 'border-brand-border bg-white text-brand-body'
                }`}
              >
                Still Continuing
              </button>
              <Button variant="primary" size="sm" onClick={handleAddFoodAllergy}>
                Save Food Allergy
              </Button>
            </div>

            {foodAllergies.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-border bg-brand-card-tint px-3 py-2 text-xs"
              >
                <span>
                  <strong>{item.label}</strong> ({item.reactions.join(', ')}) •{' '}
                  {item.notedDate}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleFoodAllergyStatus(item.id)}
                    className={`rounded-full px-3 py-1 font-bold text-white ${
                      item.status === 'avoiding' ? 'bg-[#10B981]' : 'bg-[#F59E0B]'
                    }`}
                  >
                    {item.status === 'avoiding' ? 'Avoiding' : 'Still Continuing'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteFoodAllergy(item.id)}
                    aria-label="Remove food allergy"
                    className="text-[#B8321B]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </Card>

          <Card surface="white" padding="lg" className="space-y-4 border-t-4 border-t-[#DC2626]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-[#DC2626]" />
                <h2 className="text-base font-bold text-brand-deep-blue">
                  Medicine Allergies &amp; Side-Effects
                </h2>
              </div>
              <Badge tone="coral">{medicineAllergies.length} Medicine Alerts</Badge>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {MEDICINE_ALLERGY_CLASSES.map((med) => (
                <button
                  key={med.id}
                  type="button"
                  onClick={() => setSelectedMedClass(med.id)}
                  className={`flex items-center gap-2 rounded-xl border-2 p-2.5 text-left text-xs font-bold ${
                    selectedMedClass === med.id
                      ? 'border-[#DC2626] bg-[#FFEBE8] text-[#B8321B]'
                      : 'border-brand-border bg-white text-brand-deep-blue'
                  }`}
                >
                  <Pill className="h-4 w-4 shrink-0" />
                  <span>{med.label}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
              <input
                type="text"
                value={medicineName}
                onChange={(e) => setMedicineName(e.target.value)}
                placeholder="Medicine name (e.g. Amoxicillin)"
                className="rounded-xl border-2 border-brand-border bg-white px-3 py-2 text-xs text-brand-deep-blue"
              />
              <button
                type="button"
                onClick={() => setMedActionStatus('avoid_forever')}
                className={`rounded-xl border-2 px-3 py-2 text-xs font-bold ${
                  medActionStatus === 'avoid_forever'
                    ? 'border-[#DC2626] bg-[#FFEBE8] text-[#B8321B]'
                    : 'border-brand-border bg-white text-brand-body'
                }`}
              >
                Avoid / Stopped
              </button>
              <button
                type="button"
                onClick={() => setMedActionStatus('still_taking')}
                className={`rounded-xl border-2 px-3 py-2 text-xs font-bold ${
                  medActionStatus === 'still_taking'
                    ? 'border-[#F59E0B] bg-[#FFF5D6] text-[#9A5B00]'
                    : 'border-brand-border bg-white text-brand-body'
                }`}
              >
                Still Taking
              </button>
              <Button variant="coral" size="sm" onClick={handleAddMedicineAllergy}>
                Save Medicine Alert
              </Button>
            </div>

            {medicineAllergies.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#FFD2C9] bg-[#FFF7F5] px-3 py-2 text-xs"
              >
                <span>
                  <strong className="text-[#B8321B]">{item.medicineName}</strong>{' '}
                  ({item.reactions.join(', ')}) • {item.notedDate}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleMedicineAllergyStatus(item.id)}
                    className={`rounded-full px-3 py-1 font-bold text-white ${
                      item.status === 'avoid_forever'
                        ? 'bg-[#DC2626]'
                        : 'bg-[#F59E0B]'
                    }`}
                  >
                    {item.status === 'avoid_forever'
                      ? 'Avoid Forever'
                      : 'Still Taking — Review'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteMedicineAllergy(item.id)}
                    aria-label="Remove medicine allergy"
                    className="text-[#B8321B]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </Card>
        </div>
      ) : null}

      {/* TAB 3: Duration & History (7-Day Edit Lock + Care Directory) */}
      {activeTab === 'history' ? (
        <div className="space-y-5">
          <Card surface="white" padding="lg" className="space-y-4 border-t-4 border-t-[#0D47A1]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <RefreshCw className="h-5 w-5 text-[#0D47A1]" />
                <h2 className="text-base font-bold text-brand-deep-blue">
                  Symptom Duration &amp; Recovery Analyzer
                </h2>
              </div>
              <Badge tone="blue">
                {patternGuidance.persistingSymptoms.length} Tracked
              </Badge>
            </div>

            {patternGuidance.persistingSymptoms.length === 0 ? (
              <p className="rounded-brand border border-dashed border-brand-border bg-brand-card-tint p-4 text-center text-xs text-brand-muted">
                No persisting symptoms logged yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {patternGuidance.persistingSymptoms.map((item) => (
                  <div
                    key={item.symptomId}
                    className={`space-y-2 rounded-2xl border-2 p-3.5 ${
                      item.status === 'cured'
                        ? 'border-[#9FEAB8] bg-[#E6FAEE]/50'
                        : item.needsAttention
                          ? 'border-[#F5654A] bg-[#FFEBE8]/60'
                          : 'border-[#C9DDF7] bg-[#F4F9FF]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-brand-deep-blue">
                        {item.label}
                      </p>
                      <Badge
                        tone={
                          item.status === 'cured'
                            ? 'green'
                            : item.needsAttention
                              ? 'coral'
                              : 'amber'
                        }
                      >
                        {item.status === 'cured'
                          ? `Cured (${item.curedDate})`
                          : `Not Cured • ${item.daysPersisted}d`}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-brand-muted">
                      First: {item.firstDate} • Latest: {item.latestDate}
                    </p>
                    <div className="flex gap-2">
                      {item.status !== 'cured' ? (
                        <button
                          type="button"
                          onClick={() =>
                            handleMarkSymptomStatus(item.symptomId, 'cured')
                          }
                          className="rounded-full bg-[#10B981] px-3 py-1 text-[11px] font-bold text-white"
                        >
                          Mark Cured Today
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            handleMarkSymptomStatus(item.symptomId, 'ongoing')
                          }
                          className="rounded-full bg-[#F5654A] px-3 py-1 text-[11px] font-bold text-white"
                        >
                          Problem Returned
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Complete Care Options */}
          <Card
            surface="white"
            padding="lg"
            className="space-y-3 border-2 border-[#C9DDF7]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {patternGuidance.urgency === 'routine' ? (
                  <ShieldCheck className="h-5 w-5 text-[#10B981]" />
                ) : (
                  <AlertTriangle className="h-5 w-5 text-[#F5654A]" />
                )}
                <h2 className="text-base font-bold text-brand-deep-blue">
                  {patternGuidance.headline}
                </h2>
              </div>
              <Link href="/dashboard#nearby-doctors">
                <Button variant="primary" size="sm">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>Nearby Doctors</span>
                </Button>
              </Link>
            </div>
            <p className="text-xs text-brand-body">{patternGuidance.explanation}</p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {CARE_DIRECTORY_OPTIONS.map((care) => {
                const Icon = CARE_ICONS[care.id];
                const isPreferred = carePreference === care.id;
                return (
                  <button
                    key={care.id}
                    type="button"
                    onClick={() => setCarePreference(care.id)}
                    className={`flex flex-col items-center gap-2 rounded-2xl border-2 p-3 text-center ${
                      isPreferred
                        ? 'border-[#6366F1] bg-[#EEF2FF]'
                        : 'border-brand-border bg-white'
                    }`}
                  >
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${TONE_BADGES[care.tone]}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-xs font-bold text-brand-deep-blue">
                      {care.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Immutable Timeline */}
          <Card surface="white" padding="lg" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-brand-deep-blue">
                Daily Record Timeline ({patientEntries.length})
              </h2>
              <Badge tone="indigo">
                <Lock className="mr-1 inline h-3 w-3" />
                7-Day Edit Limit • Locks Forever
              </Badge>
            </div>
            {patientEntries.length === 0 ? (
              <p className="rounded-brand border border-dashed border-brand-border bg-brand-card-tint p-4 text-center text-xs text-brand-muted">
                No saved records for this patient yet.
              </p>
            ) : (
              <div className="space-y-2">
                {patientEntries.slice(0, 15).map((entry) => {
                  const symLabels = entry.symptomIds.map(
                    (id) => KNOWN_SYMPTOMS.find((s) => s.id === id)?.label ?? id,
                  );
                  const editWindow = canModifySymptomRecord(entry);
                  return (
                    <div
                      key={entry.id}
                      className="rounded-brand border border-brand-border bg-brand-card-tint p-3 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-1.5">
                          <Badge tone="blue">{entry.responder.toUpperCase()}</Badge>
                          <Badge tone={entry.outcomeStatus === 'cured' ? 'green' : 'amber'}>
                            {entry.outcomeStatus === 'cured'
                              ? 'Cured'
                              : entry.feelingGood
                                ? 'Feeling Good'
                                : 'Saved Record'}
                          </Badge>
                          {editWindow.editable ? (
                            <Badge tone="amber">
                              Editable ({editWindow.daysLeft}d left)
                            </Badge>
                          ) : (
                            <Badge tone="indigo">Fixed Permanent Record</Badge>
                          )}
                        </div>
                        <span className="text-[11px] text-brand-muted">
                          {entry.dateKey} • {entry.timestamp}
                        </span>
                      </div>
                      {entry.optionalNote ? (
                        <p className="mt-1.5 font-semibold text-brand-deep-blue">
                          {entry.optionalNote}
                        </p>
                      ) : symLabels.length > 0 ? (
                        <p className="mt-1.5 font-semibold text-brand-deep-blue">
                          Symptoms: {symLabels.join(', ')}
                        </p>
                      ) : null}
                      {editWindow.editable ? (
                        <div className="mt-2 flex gap-2">
                          {entry.outcomeStatus !== 'cured' && !entry.feelingGood ? (
                            <button
                              type="button"
                              onClick={() => handleEditEntryOutcome(entry.id, 'cured')}
                              className="rounded-full bg-[#10B981] px-2.5 py-1 text-[11px] font-bold text-white"
                            >
                              Mark Cured
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => handleDeleteEntry(entry.id)}
                            className="inline-flex items-center gap-1 rounded-full border border-[#FFD2C9] bg-white px-2.5 py-1 text-[11px] font-bold text-[#B8321B]"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Delete (Within 7d)</span>
                          </button>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      ) : null}
    </div>
  );
}
