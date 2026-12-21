'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Ambulance,
  Ban,
  BookOpen,
  CalendarPlus,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileCheck2,
  Pill,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { TextInput } from '@/components/ui/FormControls';
import {
  loadCareCases,
  saveCareCases,
  type CareAssessmentCase,
  type DoctorLineResponse,
  type ProblemLineSnapshot,
} from '@/lib/care-loop';
import {
  DOCTOR_SPECIALTY_OPTIONS,
  getDoctorAnonymizedReferences,
} from '@/lib/guided-assessment';
import {
  appendAuditEvent,
  createPrescriptionFromDoctor,
  createWellnessReferral,
} from '@/lib/cross-role-workflows';
import {
  fetchLocalSyncState,
  hydrateLocalStorageKey,
} from '@/lib/local-care-sync';
import {
  analyzeSymptomPersistence,
  loadDailyCheckIns,
  loadFoodAllergies,
  loadMedicineAllergies,
  type FoodAllergyRecord,
  type MedicineAllergyRecord,
  type SymptomPersistenceSummary,
} from '@/lib/daily-checkin';
import {
  loadEmergencyBroadcasts,
  saveEmergencyBroadcasts,
  type EmergencyBroadcastEvent,
} from '@/lib/patient-safety';

const ALLERGY_KEYWORDS: Array<{ match: RegExp; conflicts: string[] }> = [
  { match: /penicillin|amoxicillin/i, conflicts: ['amoxicillin', 'penicillin', 'ampicillin', 'augmentin'] },
  { match: /nsaid|ibuprofen|diclofenac|painkiller/i, conflicts: ['ibuprofen', 'diclofenac', 'naproxen', 'ketorolac', 'advil', 'motrin'] },
  { match: /aspirin/i, conflicts: ['aspirin', 'ecosprin'] },
  { match: /sulfa/i, conflicts: ['sulfa', 'sulfamethoxazole', 'bactrim', 'septran'] },
];

function findMedicineAllergyConflicts(
  rxText: string,
  allergies: MedicineAllergyRecord[],
): MedicineAllergyRecord[] {
  const clean = rxText.trim().toLowerCase();
  if (clean.length < 2) {
    return [];
  }
  return allergies.filter((allergy) => {
    const medName = allergy.medicineName.toLowerCase();
    if (medName && (clean.includes(medName) || medName.includes(clean))) {
      return true;
    }
    const tokens = medName.split(/[\s/(),]+/).filter((t) => t.length >= 4);
    if (tokens.some((tok) => clean.includes(tok))) {
      return true;
    }
    return ALLERGY_KEYWORDS.some(
      (group) =>
        (group.match.test(allergy.classId) || group.match.test(allergy.medicineName)) &&
        group.conflicts.some((c) => clean.includes(c)),
    );
  });
}

export function DoctorFollowUpPanel() {
  const [cases, setCases] = useState<CareAssessmentCase[]>([]);
  const [emergencyAlerts, setEmergencyAlerts] = useState<
    EmergencyBroadcastEvent[]
  >([]);
  const [foodAllergies, setFoodAllergies] = useState<FoodAllergyRecord[]>([]);
  const [medicineAllergies, setMedicineAllergies] = useState<
    MedicineAllergyRecord[]
  >([]);
  const [persistingSymptoms, setPersistingSymptoms] = useState<
    SymptomPersistenceSummary[]
  >([]);
  const [dailyRecordCount, setDailyRecordCount] = useState<number>(0);
  const [rxInputById, setRxInputById] = useState<Record<string, string>>({});
  const [courseDaysById, setCourseDaysById] = useState<Record<string, number>>(
    {},
  );
  const [lineCommentByKey, setLineCommentByKey] = useState<Record<string, string>>({});
  const [lineActionByKey, setLineActionByKey] = useState<
    Record<string, DoctorLineResponse['actionType']>
  >({});
  const [lineReferByKey, setLineReferByKey] = useState<Record<string, string>>({});

  useEffect(() => {
    setCases(loadCareCases());
    setEmergencyAlerts(loadEmergencyBroadcasts());
    setFoodAllergies(loadFoodAllergies());
    setMedicineAllergies(loadMedicineAllergies());
    const daily = loadDailyCheckIns();
    setDailyRecordCount(daily.length);
    setPersistingSymptoms(
      analyzeSymptomPersistence(daily).filter(
        (s) => s.status !== 'cured' && (s.daysPersisted >= 2 || s.needsAttention),
      ),
    );
    void fetchLocalSyncState().then((synced) => {
      if (Array.isArray(synced.cases)) {
        hydrateLocalStorageKey('finlay_care_loop_cases_v1', synced.cases);
        setCases(synced.cases);
      }
      if (Array.isArray(synced.emergencyBroadcasts)) {
        hydrateLocalStorageKey('finlay_emergency_broadcasts_v1', synced.emergencyBroadcasts);
        setEmergencyAlerts(synced.emergencyBroadcasts);
      }
      if (Array.isArray(synced.foodAllergies)) {
        hydrateLocalStorageKey('finlay_food_allergies_v1', synced.foodAllergies);
        setFoodAllergies(synced.foodAllergies);
      }
      if (Array.isArray(synced.medicineAllergies)) {
        hydrateLocalStorageKey('finlay_medicine_allergies_v1', synced.medicineAllergies);
        setMedicineAllergies(synced.medicineAllergies);
      }
      if (Array.isArray(synced.dailyCheckIns)) {
        hydrateLocalStorageKey('finlay_daily_checkins_v1', synced.dailyCheckIns);
        setDailyRecordCount(synced.dailyCheckIns.length);
        setPersistingSymptoms(
          analyzeSymptomPersistence(synced.dailyCheckIns).filter(
            (s) => s.status !== 'cured' && (s.daysPersisted >= 2 || s.needsAttention),
          ),
        );
      }
    });
  }, []);

  const hasSafetySignals = useMemo(
    () =>
      emergencyAlerts.length > 0 ||
      medicineAllergies.length > 0 ||
      foodAllergies.length > 0 ||
      persistingSymptoms.length > 0,
    [
      emergencyAlerts.length,
      medicineAllergies.length,
      foodAllergies.length,
      persistingSymptoms.length,
    ],
  );

  function handleAcknowledgeSos(eventId: string) {
    const next = emergencyAlerts.filter((e) => e.id !== eventId);
    setEmergencyAlerts(next);
    saveEmergencyBroadcasts(next);
  }

  function updateCase(
    caseId: string,
    patch: Partial<CareAssessmentCase>,
  ) {
    const next = cases.map((item) =>
      item.id === caseId
        ? { ...item, ...patch, updatedAt: new Date().toLocaleTimeString() }
        : item,
    );
    setCases(next);
    saveCareCases(next);
  }

  function handleSaveLineDoctorResponse(caseId: string, lineId: string) {
    const key = `${caseId}:${lineId}`;
    const comment = (lineCommentByKey[key] ?? '').trim();
    const actionType = lineActionByKey[key] ?? 'solution';
    const referredSpecialty =
      actionType === 'refer_specialist'
        ? lineReferByKey[key] || DOCTOR_SPECIALTY_OPTIONS[0]
        : undefined;
    if (!comment && !referredSpecialty) {
      return;
    }
    const response: DoctorLineResponse = {
      actionType,
      comment:
        comment ||
        `Recommended specialist consultation: ${referredSpecialty}.`,
      referredSpecialty,
      updatedAt: new Date().toLocaleTimeString(),
    };
    const next = cases.map((item) => {
      if (item.id !== caseId || !item.problemLines) {
        return item;
      }
      return {
        ...item,
        problemLines: item.problemLines.map((line) =>
          line.id === lineId ? { ...line, doctorResponse: response } : line,
        ),
        updatedAt: new Date().toLocaleTimeString(),
      };
    });
    setCases(next);
    saveCareCases(next);
    setLineCommentByKey((prev) => ({ ...prev, [key]: '' }));
    if (
      actionType === 'refer_specialist' &&
      referredSpecialty &&
      /psycholog|mental|counsel|yoga|physio|wellness|nutri/i.test(referredSpecialty)
    ) {
      const targetCase = next.find((c) => c.id === caseId);
      const matchedLine = targetCase?.problemLines?.find((l) => l.id === lineId);
      createWellnessReferral({
        patientName: targetCase?.zoneLabel ? `${targetCase.zoneLabel} Case` : 'Active Patient',
        patientId: 'FIN-PT-ACTIVE',
        category: /psycholog|mental|counsel/i.test(referredSpecialty)
          ? 'Psychologist'
          : /yoga|physio/i.test(referredSpecialty)
            ? 'Yoga & Gym'
            : 'Alternative Care',
        referredBy: 'Assigned Doctor',
        reasonSummary:
          matchedLine?.lineSummary || response.comment || referredSpecialty,
      });
    }
  }

  return (
    <Card
      surface="white"
      padding="lg"
      className="space-y-4 border-t-4 border-t-[#6366F1]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ClipboardList className="h-5 w-5 text-[#6366F1]" />
          <h2 className="text-lg font-bold text-brand-deep-blue">
            Patient 3D Body Reports &amp; Course Follow-Ups
          </h2>
        </div>
        <Badge tone="indigo">{cases.length} Patient Reports</Badge>
      </div>

      {/* Live Patient Safety Loop Signals (Unresponsive SOS, Allergies & Persisting Symptoms) */}
      {hasSafetySignals ? (
        <div className="space-y-3">
          {emergencyAlerts.map((sos) => (
            <div
              key={sos.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border-2 border-[#DC2626] bg-[#FFEBE8] p-3.5 sm:flex-row sm:items-center"
            >
              <div className="space-y-1 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#DC2626] text-white">
                    <Ambulance className="h-4 w-4" />
                  </span>
                  <span className="font-bold text-[#B8321B]">
                    Silent Emergency SOS: {sos.patientName} ({sos.healthId})
                  </span>
                  <Badge tone="coral">{sos.triggeredAt}</Badge>
                </div>
                <p className="text-[#7F1D1D]">
                  Relatives: {sos.notifiedRelatives.join(' • ')} | Mobility:{' '}
                  {sos.notifiedMobility}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleAcknowledgeSos(sos.id)}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Acknowledge SOS</span>
              </Button>
            </div>
          ))}

          {medicineAllergies.length > 0 || foodAllergies.length > 0 ? (
            <div className="rounded-2xl border-2 border-[#FFD2C9] bg-[#FFF7F5] p-3.5 text-xs">
              <div className="mb-2 flex items-center gap-2 font-bold text-[#B8321B]">
                <ShieldAlert className="h-4 w-4" />
                <span>Patient Allergy &amp; Side-Effect Safety Strip (Check Before Prescribing)</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {medicineAllergies.map((m) => (
                  <Badge key={m.id} tone="coral">
                    MED ALLERGY: {m.medicineName} (
                    {m.status === 'avoid_forever' ? 'Avoid Forever' : 'Review Now'})
                  </Badge>
                ))}
                {foodAllergies.map((f) => (
                  <Badge key={f.id} tone={f.status === 'avoiding' ? 'green' : 'amber'}>
                    <Ban className="mr-1 inline h-3 w-3" />
                    FOOD: {f.label} ({f.status === 'avoiding' ? 'Avoiding' : 'Continuing'})
                  </Badge>
                ))}
              </div>
            </div>
          ) : null}

          {persistingSymptoms.length > 0 ? (
            <div className="rounded-2xl border border-[#FFE082] bg-[#FFFBEB] p-3.5 text-xs">
              <div className="mb-2 flex items-center gap-2 font-bold text-[#9A5B00]">
                <Clock className="h-4 w-4" />
                <span>Persisting Daily Symptoms Watch</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {persistingSymptoms.map((sym) => (
                  <Badge key={sym.symptomId} tone={sym.redFlag ? 'coral' : 'amber'}>
                    {sym.label} • {sym.daysPersisted}d ({sym.nonMedicalCount} non-med,{' '}
                    {sym.medicalNeededCount} med)
                  </Badge>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {cases.length === 0 ? (
        <div className="rounded-brand border border-dashed border-brand-border bg-brand-card-tint p-4 text-xs text-brand-muted">
          No patient body-map assessments submitted on this browser yet. Submit one on the Patient Dashboard to review, request visits, prescribe, and track post-course feedback here.
        </div>
      ) : (
        <div className="space-y-3">
          {cases.map((item) => {
            const rxText = rxInputById[item.id] ?? '';
            const days = courseDaysById[item.id] ?? 7;
            const isFollowUpAlert = item.status === 'FOLLOW_UP_NEEDED';
            const allergyConflicts = findMedicineAllergyConflicts(
              rxText,
              medicineAllergies,
            );
            const fallbackLine: ProblemLineSnapshot = {
              id: `fb-${item.id}`,
              lineNumber: 1,
              zoneId: item.zoneId,
              zoneLabel: item.zoneLabel,
              layerLabel: item.layer,
              triggerLabel: item.patientNote || 'General',
              sensationLabels: [item.symptomType],
              severity: item.severity,
              duration: item.duration,
              humanContextLabels: [],
              priorityLevel:
                item.severity === 'Strong' || item.zoneId === 'chest'
                  ? 'High'
                  : item.severity === 'Moderate' || item.duration !== 'Today'
                    ? 'Medium'
                    : 'Mild',
              recommendedSpecialty: 'General Physician',
              lineSummary: item.symptomType,
            };
            const reportLines =
              item.problemLines && item.problemLines.length > 0
                ? item.problemLines
                : [fallbackLine];
            const anonReferences = getDoctorAnonymizedReferences(reportLines);
            const pastRxCount = cases.filter(
              (c) => c.id !== item.id && Boolean(c.prescriptionLabel),
            ).length;

            return (
              <div
                key={item.id}
                className={`space-y-3 rounded-brand-lg border-2 p-4 ${
                  isFollowUpAlert
                    ? 'border-[#F5654A] bg-[#FFEBE8]/40'
                    : 'border-brand-border bg-brand-card-tint'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={isFollowUpAlert ? 'coral' : 'blue'}>
                      {item.status}
                    </Badge>
                    <Badge tone="indigo">
                      {item.zoneLabel} ({item.layer.toUpperCase()} • {item.side})
                    </Badge>
                    {item.pastRecordsAttached ? (
                      <Badge tone="green">
                        <FileCheck2 className="h-3 w-3" />
                        <span>All Past Records Linked</span>
                      </Badge>
                    ) : null}
                  </div>
                  <span className="text-[11px] text-brand-muted">
                    {item.updatedAt}
                  </span>
                </div>

                {/* Line-by-Line Problem Breakdown (Never Mixed + Per-Line Doctor Solution / Referral) */}
                {item.problemLines && item.problemLines.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold uppercase text-brand-deep-blue">
                      Separated Patient Problems ({item.problemLines.length}) — Add Response Per Problem
                    </p>
                    {item.problemLines.map((line) => {
                      const key = `${item.id}:${line.id}`;
                      const actionType = lineActionByKey[key] ?? 'solution';
                      const referSpec =
                        lineReferByKey[key] ?? DOCTOR_SPECIALTY_OPTIONS[1];
                      const commentVal = lineCommentByKey[key] ?? '';
                      return (
                        <div
                          key={line.id}
                          className="space-y-2 rounded-xl border border-brand-border bg-white p-3 text-xs"
                        >
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex h-5 items-center rounded-full bg-[#0D47A1] px-2 text-[10px] font-bold text-white">
                              No. {line.lineNumber}
                            </span>
                            <strong className="text-brand-deep-blue">
                              {line.zoneLabel} ({line.layerLabel})
                            </strong>
                            <Badge
                              tone={
                                line.priorityLevel === 'High'
                                  ? 'coral'
                                  : line.priorityLevel === 'Medium'
                                    ? 'amber'
                                    : 'green'
                              }
                            >
                              {line.priorityLevel ?? line.severity} Priority
                            </Badge>
                            {line.recommendedSpecialty ? (
                              <Badge tone="indigo">
                                {line.recommendedSpecialty}
                              </Badge>
                            ) : null}
                          </div>
                          <p className="text-[11px] text-brand-body">
                            Trigger: <strong>{line.triggerLabel}</strong> • Feeling:{' '}
                            <strong>{line.sensationLabels.join(', ')}</strong> •{' '}
                            {line.severity} ({line.duration})
                            {line.hasSwellingDrawn ? ' • Swelling Drawn' : ''}
                          </p>
                          {line.humanContextLabels.length > 0 ? (
                            <p className="text-[11px] text-[#0F7A4D]">
                              Context: {line.humanContextLabels.join(' • ')}
                            </p>
                          ) : null}
                          {line.patientOwnNote ? (
                            <p className="rounded-lg bg-[#F4F9FF] px-2.5 py-1 text-[11px] text-brand-deep-blue">
                              Patient Wrote: &ldquo;{line.patientOwnNote}&rdquo;
                            </p>
                          ) : null}

                          {line.doctorResponse ? (
                            <div className="rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-2 text-[11px] text-[#065F46]">
                              <strong>
                                Doctor Note ({line.doctorResponse.actionType.replace('_', ' ')}):
                              </strong>{' '}
                              {line.doctorResponse.comment}
                              {line.doctorResponse.referredSpecialty
                                ? ` • Referred to: ${line.doctorResponse.referredSpecialty}`
                                : ''}
                            </div>
                          ) : null}

                          <div className="grid grid-cols-1 gap-2 rounded-lg bg-[#FAFCFF] p-2 sm:grid-cols-12 sm:items-end">
                            <div className="sm:col-span-3">
                              <label
                                htmlFor={`doc-act-${key}`}
                                className="mb-0.5 block text-[10px] font-bold text-brand-muted"
                              >
                                Doctor Action
                              </label>
                              <select
                                id={`doc-act-${key}`}
                                value={actionType}
                                onChange={(e) =>
                                  setLineActionByKey((prev) => ({
                                    ...prev,
                                    [key]: e.target
                                      .value as DoctorLineResponse['actionType'],
                                  }))
                                }
                                className="w-full rounded-lg border border-brand-border bg-white px-2 py-1.5 text-[11px] font-semibold text-brand-deep-blue"
                              >
                                <option value="solution">Solution / Advice</option>
                                <option value="refer_specialist">
                                  Recommend Another Doctor
                                </option>
                                <option value="tests_needed">
                                  Tests / Scan Needed
                                </option>
                                <option value="follow_up">Schedule Follow-Up</option>
                              </select>
                            </div>

                            {actionType === 'refer_specialist' ? (
                              <div className="sm:col-span-3">
                                <label
                                  htmlFor={`doc-ref-${key}`}
                                  className="mb-0.5 block text-[10px] font-bold text-brand-muted"
                                >
                                  Refer Specialist
                                </label>
                                <select
                                  id={`doc-ref-${key}`}
                                  value={referSpec}
                                  onChange={(e) =>
                                    setLineReferByKey((prev) => ({
                                      ...prev,
                                      [key]: e.target.value,
                                    }))
                                  }
                                  className="w-full rounded-lg border border-brand-border bg-white px-2 py-1.5 text-[11px] font-semibold text-brand-deep-blue"
                                >
                                  {DOCTOR_SPECIALTY_OPTIONS.map((spec) => (
                                    <option key={spec} value={spec}>
                                      {spec}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            ) : null}

                            <div
                              className={
                                actionType === 'refer_specialist'
                                  ? 'sm:col-span-4'
                                  : 'sm:col-span-7'
                              }
                            >
                              <label
                                htmlFor={`doc-note-${key}`}
                                className="mb-0.5 block text-[10px] font-bold text-brand-muted"
                              >
                                Comment / Solution for Problem No. {line.lineNumber}
                              </label>
                              <input
                                id={`doc-note-${key}`}
                                type="text"
                                value={commentVal}
                                onChange={(e) =>
                                  setLineCommentByKey((prev) => ({
                                    ...prev,
                                    [key]: e.target.value,
                                  }))
                                }
                                placeholder={`Write solution or advice for No. ${line.lineNumber}...`}
                                className="w-full rounded-lg border border-brand-border bg-white px-2.5 py-1.5 text-[11px] text-brand-body"
                              />
                            </div>

                            <div className="sm:col-span-2">
                              <Button
                                variant="cyan"
                                size="sm"
                                fullWidth
                                disabled={
                                  !commentVal.trim() &&
                                  actionType !== 'refer_specialist'
                                }
                                onClick={() =>
                                  handleSaveLineDoctorResponse(item.id, line.id)
                                }
                              >
                                Save No. {line.lineNumber}
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm font-bold text-brand-deep-blue">
                    {item.symptomType} — {item.severity}, {item.duration}
                  </p>
                )}

                {/* Linked Patient Records + De-Identified Clinical Reference */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#C9DDF7] bg-white p-2.5 text-[11px]">
                    <p className="font-bold text-[#0D47A1]">
                      Patient Medical History &amp; Records Linked
                    </p>
                    <p className="mt-0.5 text-brand-body">
                      {item.patientRecordsSummary ||
                        `${dailyRecordCount} daily log(s), ${pastRxCount} prior prescription record(s), ${medicineAllergies.length} med & ${foodAllergies.length} food allergy note(s).`}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#C7D2FE] bg-[#EEF2FF]/70 p-2.5 text-[11px]">
                    <div className="flex items-center gap-1.5 font-bold text-[#3730A3]">
                      <BookOpen className="h-3.5 w-3.5 shrink-0" />
                      <span>De-Identified Cohort Reference (Doctor Only)</span>
                    </div>
                    {anonReferences.map((ref) => (
                      <div key={ref.id} className="mt-1 space-y-0.5 text-[#312E81]">
                        <p className="font-semibold">{ref.title}</p>
                        <p>{ref.rootCauseFocus}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {item.patientNote ? (
                  <p className="text-xs text-brand-body">
                    Patient Note: {item.patientNote}
                  </p>
                ) : null}

                {item.patientFeedback ? (
                  <div className="rounded-brand border border-[#FFB8AC] bg-white p-3 text-xs font-semibold text-[#B8321B]">
                    Patient Feedback: {item.patientFeedback}
                  </div>
                ) : null}

                {item.bookedAppointmentSlot ? (
                  <div className="rounded-brand bg-[#E0F7FD] p-2.5 text-xs font-semibold text-[#0077A8]">
                    Patient Agreed &amp; Booked: {item.bookedAppointmentSlot}
                  </div>
                ) : null}

                <div className="space-y-3 rounded-brand bg-white p-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end">
                    <TextInput
                      id={`rx-input-${item.id}`}
                      label={
                        isFollowUpAlert
                          ? 'Re-Prescribe New Medicine'
                          : 'Prescribe Best Medicine'
                      }
                      value={rxText}
                      onChange={(e) =>
                        setRxInputById((prev) => ({
                          ...prev,
                          [item.id]: e.target.value,
                        }))
                      }
                      placeholder="e.g., Amoxicillin 500mg / Rest & Physio"
                    />
                    <div>
                      <label
                        htmlFor={`days-select-${item.id}`}
                        className="mb-1 block text-xs font-semibold text-brand-deep-blue"
                      >
                        Course Follow-Up Days
                      </label>
                      <select
                        id={`days-select-${item.id}`}
                        value={days}
                        onChange={(e) =>
                          setCourseDaysById((prev) => ({
                            ...prev,
                            [item.id]: Number(e.target.value),
                          }))
                        }
                        className="w-full rounded-brand border border-brand-border bg-white px-3 py-2 text-xs text-brand-body"
                      >
                        <option value={5}>5-Day Course</option>
                        <option value={7}>7-Day Course</option>
                        <option value={14}>14-Day Course</option>
                      </select>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant={isFollowUpAlert ? 'coral' : 'green'}
                        size="sm"
                        disabled={!rxText.trim()}
                        onClick={() => {
                          updateCase(item.id, {
                            status: isFollowUpAlert
                              ? 'RE_PRESCRIBED'
                              : 'PRESCRIBED_ACTIVE',
                            prescriptionLabel: rxText.trim(),
                            courseDays: days,
                            doctorNote: isFollowUpAlert
                              ? `Updated medicine after follow-up feedback (${days}-day course). Please share feedback when complete.`
                              : `Prescribed ${rxText.trim()} (${days}-day course). Assistant will follow up on completion.`,
                          });
                          createPrescriptionFromDoctor({
                            patientName: item.zoneLabel ? `Patient (${item.zoneLabel})` : 'Active Patient',
                            patientId: 'FIN-PT-ACTIVE',
                            doctorName: 'Assigned Clinic Doctor',
                            medicineName: rxText.trim(),
                            courseDays: days,
                            medicineAllergies,
                            isRePrescription: isFollowUpAlert,
                          });
                          appendAuditEvent({
                            actorRole: 'CLINICIAN',
                            actorLabel: 'Assigned Clinic Doctor',
                            action: isFollowUpAlert
                              ? 'DOCTOR_RE_PRESCRIBED'
                              : 'DOCTOR_PRESCRIBED',
                            resourceType: 'prescriptions',
                            detail: `${rxText.trim()} (${days}d) sent to Pharmacy queue for ${item.zoneLabel}`,
                          });
                          setRxInputById((prev) => ({ ...prev, [item.id]: '' }));
                        }}
                      >
                        {isFollowUpAlert ? (
                          <RefreshCw className="h-3.5 w-3.5" />
                        ) : (
                          <Pill className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {isFollowUpAlert ? 'Re-Prescribe' : 'Prescribe & Track'}
                        </span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          updateCase(item.id, {
                            status: 'APPOINTMENT_REQUESTED',
                            doctorNote:
                              'Doctor wants to meet you for an assessment before prescribing.',
                          })
                        }
                      >
                        <CalendarPlus className="h-3.5 w-3.5" />
                        <span>Ask for Visit</span>
                      </Button>
                    </div>
                  </div>

                  {allergyConflicts.length > 0 ? (
                    <div
                      role="alert"
                      className="flex items-center gap-2 rounded-xl border-2 border-[#DC2626] bg-[#FFEBE8] px-3 py-2 text-xs font-bold text-[#B8321B]"
                    >
                      <AlertTriangle className="h-4 w-4 shrink-0 text-[#DC2626]" />
                      <span>
                        WARNING: Patient recorded an allergy to{' '}
                        {allergyConflicts.map((a) => a.medicineName).join(', ')} — choose a safe alternative!
                      </span>
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
