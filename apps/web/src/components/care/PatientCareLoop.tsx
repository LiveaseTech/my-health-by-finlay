'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  CalendarCheck2,
  CheckCircle2,
  ClipboardCheck,
  Pill,
  RefreshCw,
  ThumbsDown,
  ThumbsUp,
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
  type CareCaseStatus,
  type PainPin,
  type PainStroke,
} from '@/lib/care-loop';
import {
  detectDefaultWindow,
  loadDailyCheckIns,
  loadFoodAllergies,
  loadMedicineAllergies,
  saveDailyCheckIns,
  type DailyCheckInEntry,
} from '@/lib/daily-checkin';
import type {
  ProblemReportLine,
  StructuredCommunicationReport,
} from '@/lib/guided-assessment';
import {
  fetchLocalSyncState,
  hydrateLocalStorageKey,
} from '@/lib/local-care-sync';
import { useI18n } from '@/lib/i18n';
import { BodyExplorer3D } from './BodyExplorer3D';
import { GuidedDoctorInterview } from './GuidedDoctorInterview';
import { PriorityProblemListCard } from './PriorityProblemListCard';

const APPOINTMENT_SLOTS = [
  'Today 4:00 PM (Video)',
  'Tomorrow 10:00 AM (Clinic)',
  'Tomorrow 3:30 PM (Video)',
];

const STATUS_BADGE: Record<
  CareCaseStatus,
  { label: string; tone: 'blue' | 'cyan' | 'green' | 'amber' | 'coral' | 'indigo' }
> = {
  SUBMITTED_TO_DOCTOR: { label: 'Sent to Doctor', tone: 'blue' },
  APPOINTMENT_REQUESTED: { label: 'Doctor Asked for Visit', tone: 'amber' },
  APPOINTMENT_BOOKED: { label: 'Appointment Booked', tone: 'cyan' },
  PRESCRIBED_ACTIVE: { label: 'Medicine Course Active', tone: 'indigo' },
  FOLLOW_UP_NEEDED: { label: 'Doctor Re-Reviewing', tone: 'coral' },
  RE_PRESCRIBED: { label: 'New Medicine Prescribed', tone: 'indigo' },
  RECOVERED: { label: 'Cured & Closed', tone: 'green' },
};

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

export function PatientCareLoop() {
  const { t } = useI18n();
  const [gender, setGender] = useState<BodyGender>('male');
  const [angle, setAngle] = useState<number>(0);
  const [pins, setPins] = useState<PainPin[]>([]);
  const [strokes, setStrokes] = useState<PainStroke[]>([]);
  const [markOrder, setMarkOrder] = useState<Array<{ kind: 'pin' | 'stroke'; id: string }>>([]);
  const [justSavedMsg, setJustSavedMsg] = useState<string>('');
  const [draftLines, setDraftLines] = useState<ProblemReportLine[]>([]);
  const [cases, setCases] = useState<CareAssessmentCase[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string>(
    APPOINTMENT_SLOTS[0],
  );

  useEffect(() => {
    setCases(loadCareCases());
    void fetchLocalSyncState().then((synced) => {
      if (Array.isArray(synced.cases)) {
        hydrateLocalStorageKey('finlay_care_loop_cases_v1', synced.cases);
        setCases(synced.cases);
      }
    });
  }, []);

  function persistCases(next: CareAssessmentCase[]) {
    setCases(next);
    saveCareCases(next);
  }

  function handleAddPin(pin: Omit<PainPin, 'id'>) {
    const id = `pin-${Date.now()}-${pins.length}`;
    setJustSavedMsg('');
    setPins((prev) => [...prev, { ...pin, id }]);
    setMarkOrder((prev) => [...prev, { kind: 'pin', id }]);
  }

  function handleAddStroke(stroke: Omit<PainStroke, 'id'>) {
    const id = `stroke-${Date.now()}-${strokes.length}`;
    setJustSavedMsg('');
    setStrokes((prev) => [...prev, { ...stroke, id }]);
    setMarkOrder((prev) => [...prev, { kind: 'stroke', id }]);
  }

  function handleUndoMark() {
    const last = markOrder[markOrder.length - 1];
    if (!last) {
      return;
    }
    setMarkOrder((prev) => prev.slice(0, -1));
    if (last.kind === 'pin') {
      setPins((prev) => prev.filter((p) => p.id !== last.id));
    } else {
      setStrokes((prev) => prev.filter((s) => s.id !== last.id));
    }
  }

  function handleClearMarks() {
    setPins([]);
    setStrokes([]);
    setMarkOrder([]);
  }

  const activeZoneId = useMemo(() => {
    const last = markOrder[markOrder.length - 1];
    if (!last) {
      return null;
    }
    if (last.kind === 'pin') {
      const p = pins.find((item) => item.id === last.id) ?? pins[pins.length - 1];
      return p ? zoneFromPoint(p.xPercent, p.yPercent, p.side) : null;
    }
    const s = strokes.find((item) => item.id === last.id) ?? strokes[strokes.length - 1];
    if (!s) {
      return null;
    }
    const c = strokeCentroid(s);
    return zoneFromPoint(c.xPercent, c.yPercent, s.side);
  }, [markOrder, pins, strokes]);

  const hasSwellingDrawn = useMemo(
    () => strokes.some((s) => s.kind === 'swelling'),
    [strokes],
  );

  function handleSaveToDailyRecord(report: StructuredCommunicationReport) {
    const now = Date.now();
    const allSensations = Array.from(
      new Set(report.lines.flatMap((l) => l.sensationLabels)),
    );
    const allZones = Array.from(new Set(report.lines.map((l) => l.zoneLabel)));
    const entry: DailyCheckInEntry = {
      id: `dci-${now}`,
      timestamp: new Date().toLocaleTimeString(),
      dateKey: new Date().toISOString().slice(0, 10),
      createdAtMs: now,
      responder: 'patient',
      windowId: detectDefaultWindow(),
      symptomIds: report.matchedSymptomIds,
      feelingGood: false,
      resolution: 'still_present',
      medicalCareRequired: report.doctorOptional ? 'not_required' : 'medical_needed',
      outcomeStatus: 'ongoing',
      foodIds: [],
      carePreference: 'medical_doctor',
      optionalNote: report.combinedSummary,
      painTypes: allSensations,
      painSeverity: report.highestSeverity,
      painDuration: report.longestDuration,
      bodyGender: gender,
      bodyPins: pins,
      bodyZones: allZones,
    };
    const existing = loadDailyCheckIns();
    saveDailyCheckIns([entry, ...existing]);
    handleClearMarks();
    setJustSavedMsg(
      `${report.lines.length}-line assessment report saved to Daily Record (editable for 7 days).`,
    );
  }

  function handleSendReport(report: StructuredCommunicationReport) {
    const primaryLine = report.lines[0];
    const dailyLogs = loadDailyCheckIns();
    const foodAllergies = loadFoodAllergies();
    const medAllergies = loadMedicineAllergies();
    const newCase: CareAssessmentCase = {
      id: `case-${Date.now()}`,
      gender,
      pins,
      strokes,
      zoneId: primaryLine?.zoneId ?? 'back_spine',
      zoneLabel: report.lines.map((l) => l.zoneLabel).join(' + '),
      layer: primaryLine?.layerLabel.toLowerCase().includes('bone')
        ? 'skeleton'
        : primaryLine?.layerLabel.toLowerCase().includes('muscle')
          ? 'muscle'
          : primaryLine?.layerLabel.toLowerCase().includes('internal')
            ? 'organs'
            : 'skin',
      side: getSideFromAngle(angle),
      symptomType: report.combinedSummary,
      severity: report.highestSeverity,
      duration: report.longestDuration,
      pastRecordsAttached: true,
      patientNote: `${report.lines.length} clearly separated concern line(s) for Doctor review.`,
      assessmentSummary: report.combinedSummary,
      problemLines: report.lines,
      patientRecordsSummary: `${dailyLogs.length} daily log(s), ${foodAllergies.length} food allergy note(s), ${medAllergies.length} medicine allergy alert(s)`,
      status: 'SUBMITTED_TO_DOCTOR',
      updatedAt: new Date().toLocaleTimeString(),
    };
    persistCases([newCase, ...cases]);
    handleClearMarks();
    setJustSavedMsg(t('sentOk'));
  }

  function handleAgreeAndBook(caseId: string) {
    const next = cases.map((item) =>
      item.id === caseId
        ? {
            ...item,
            status: 'APPOINTMENT_BOOKED' as const,
            bookedAppointmentSlot: selectedSlot,
            updatedAt: new Date().toLocaleTimeString(),
          }
        : item,
    );
    persistCases(next);
  }

  function handlePatientFeedback(
    caseId: string,
    outcome: 'RECOVERED' | 'FOLLOW_UP_NEEDED',
  ) {
    const next = cases.map((item) =>
      item.id === caseId
        ? {
            ...item,
            status: outcome,
            patientFeedback:
              outcome === 'RECOVERED'
                ? 'Patient confirmed full recovery after medicine course.'
                : 'Patient reported symptoms still remain — needs doctor follow-up / new medicine.',
            updatedAt: new Date().toLocaleTimeString(),
          }
        : item,
    );
    persistCases(next);
  }

  return (
    <div className="space-y-6">
      <Card
        surface="white"
        padding="lg"
        className="mx-auto w-full max-w-5xl border-t-4 border-t-[#0D47A1]"
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-5">
            <h2 className="text-center text-lg font-bold text-brand-deep-blue">
              {t('bodyTitle')}
            </h2>
            <BodyExplorer3D
              gender={gender}
              onChangeGender={setGender}
              angle={angle}
              onChangeAngle={setAngle}
              pins={pins}
              onAddPin={handleAddPin}
              onUndoPin={handleUndoMark}
              onClearPins={handleClearMarks}
              strokes={strokes}
              onAddStroke={handleAddStroke}
              onUndoMark={handleUndoMark}
              onClearMarks={handleClearMarks}
            />
          </div>

          <div className="lg:col-span-7">
            <GuidedDoctorInterview
              activeZoneId={activeZoneId}
              markCount={pins.length + strokes.length}
              hasSwellingDrawn={hasSwellingDrawn}
              onSaveReport={handleSaveToDailyRecord}
              onSendToDoctor={handleSendReport}
              onResetMarks={handleClearMarks}
              onLinesChange={setDraftLines}
              externalLines={draftLines}
              statusMessage={justSavedMsg}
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

      {/* Active Follow-Up Tracker */}
      <section id="active-care-loop" className="scroll-mt-24">
        <Card surface="white" padding="lg" className="space-y-4 border-t-4 border-t-[#10B981]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-[#10B981]" />
            <h2 className="text-lg font-bold text-brand-deep-blue">
              Ongoing Doctor Care &amp; Medicine Follow-Up
            </h2>
          </div>
          <Badge tone="green">{cases.length} Active / Saved</Badge>
        </div>

        {cases.length === 0 ? (
          <div className="rounded-brand border border-dashed border-brand-border bg-brand-card-tint p-5 text-center text-xs text-brand-muted">
            Tap or draw on the 3D body, answer the 3 quick doctor steps, and save daily or optionally share with your Doctor.
          </div>
        ) : (
          <div className="space-y-3">
            {cases.map((item) => {
              const badgeMeta = STATUS_BADGE[item.status];
              return (
                <div
                  key={item.id}
                  className="space-y-3 rounded-brand-lg border border-brand-border bg-brand-card-tint p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={badgeMeta.tone}>{badgeMeta.label}</Badge>
                      <Badge tone="blue">{item.zoneLabel}</Badge>
                    </div>
                    <span className="text-[11px] text-brand-muted">
                      Updated {item.updatedAt}
                    </span>
                  </div>

                  {item.problemLines && item.problemLines.length > 0 ? (
                    <div className="space-y-2">
                      {item.problemLines.map((line) => (
                        <div
                          key={line.id}
                          className="space-y-1.5 rounded-xl border border-brand-border bg-white px-3 py-2.5 text-xs text-brand-deep-blue"
                        >
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-bold text-[#0D47A1]">
                              No. {line.lineNumber}
                            </span>
                            <span className="font-semibold">
                              {line.zoneLabel} ({line.layerLabel})
                            </span>
                            {line.priorityLevel ? (
                              <Badge
                                tone={
                                  line.priorityLevel === 'High'
                                    ? 'coral'
                                    : line.priorityLevel === 'Medium'
                                      ? 'amber'
                                      : 'green'
                                }
                              >
                                {line.priorityLevel} Priority
                              </Badge>
                            ) : null}
                            {line.recommendedSpecialty ? (
                              <Badge tone="indigo">
                                {line.recommendedSpecialty}
                              </Badge>
                            ) : null}
                          </div>
                          <p className="text-[11px] text-brand-body">
                            Trigger: {line.triggerLabel} • {line.sensationLabels.join(', ')} • {line.severity} ({line.duration})
                          </p>
                          {line.patientOwnNote ? (
                            <p className="text-[11px] text-brand-muted">
                              Your Note: &ldquo;{line.patientOwnNote}&rdquo;
                            </p>
                          ) : null}
                          {line.doctorResponse ? (
                            <div className="rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-1.5 text-[11px] text-[#065F46]">
                              <strong>Doctor Solution / Comment:</strong>{' '}
                              {line.doctorResponse.comment}
                              {line.doctorResponse.referredSpecialty
                                ? ` • Recommended Consultation: ${line.doctorResponse.referredSpecialty}`
                                : ''}
                            </div>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm font-bold text-brand-deep-blue">
                      {item.symptomType}
                    </p>
                  )}

                  {item.doctorNote ? (
                    <div className="rounded-brand bg-white p-3 text-xs text-brand-body">
                      <strong>Doctor / Assistant Note:</strong> {item.doctorNote}
                    </div>
                  ) : null}

                  {item.prescriptionLabel ? (
                    <div className="flex items-center gap-2 rounded-brand bg-[#EEF2FF] p-3 text-xs font-semibold text-[#4338CA]">
                      <Pill className="h-4 w-4 shrink-0" />
                      <span>
                        Prescribed: {item.prescriptionLabel}
                        {item.courseDays ? ` (${item.courseDays}-day course)` : ''}
                      </span>
                    </div>
                  ) : null}

                  {item.status === 'APPOINTMENT_REQUESTED' ? (
                    <div className="space-y-2 rounded-brand border border-[#FFE082] bg-[#FFF5D6] p-3">
                      <p className="text-xs font-bold text-[#9A5B00]">
                        Your Doctor would like to meet you. Pick a time below:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {APPOINTMENT_SLOTS.map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setSelectedSlot(slot)}
                            className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                              selectedSlot === slot
                                ? 'border-[#0D47A1] bg-[#0D47A1] text-white'
                                : 'border-brand-border bg-white text-brand-deep-blue'
                            }`}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleAgreeAndBook(item.id)}
                      >
                        <CalendarCheck2 className="h-4 w-4" />
                        <span>Agree &amp; Book Appointment</span>
                      </Button>
                    </div>
                  ) : null}

                  {item.status === 'PRESCRIBED_ACTIVE' ||
                  item.status === 'RE_PRESCRIBED' ? (
                    <div className="space-y-2 rounded-brand border border-[#C9DDF7] bg-white p-3">
                      <p className="text-xs font-bold text-brand-deep-blue">
                        Finished your medicine course? Tell your Doctor:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="green"
                          size="sm"
                          onClick={() =>
                            handlePatientFeedback(item.id, 'RECOVERED')
                          }
                        >
                          <ThumbsUp className="h-3.5 w-3.5" />
                          <span>Fully Cured</span>
                        </Button>
                        <Button
                          variant="coral"
                          size="sm"
                          onClick={() =>
                            handlePatientFeedback(item.id, 'FOLLOW_UP_NEEDED')
                          }
                        >
                          <ThumbsDown className="h-3.5 w-3.5" />
                          <span>Still Problem — Alert Doctor</span>
                        </Button>
                      </div>
                    </div>
                  ) : null}

                  {item.status === 'RECOVERED' ? (
                    <div className="flex items-center gap-2 text-xs font-bold text-[#0F7A4D]">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Completed &amp; saved to your medical history.</span>
                    </div>
                  ) : null}

                  {item.status === 'FOLLOW_UP_NEEDED' ? (
                    <div className="flex items-center gap-2 text-xs font-bold text-[#B8321B]">
                      <RefreshCw className="h-4 w-4" />
                      <span>
                        Doctor &amp; Assistant notified to review and prescribe a better medicine.
                      </span>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </Card>
      </section>
    </div>
  );
}
