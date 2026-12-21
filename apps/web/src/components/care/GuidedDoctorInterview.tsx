'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  BookmarkCheck,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Droplets,
  Flame,
  HeartHandshake,
  MapPin,
  MessageSquarePlus,
  PlusCircle,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Trash2,
  Wind,
  Zap,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  PAIN_TYPE_OPTIONS,
  type BodyZoneId,
  type PainTypeId,
} from '@/lib/care-loop';
import {
  HUMAN_CONTEXT_OPTIONS,
  ZONE_INTERVIEW_CONFIG,
  buildProblemReportLine,
  buildStructuredCommunicationReport,
  type ProblemReportLine,
  type StructuredCommunicationReport,
} from '@/lib/guided-assessment';
import { useI18n } from '@/lib/i18n';

interface GuidedDoctorInterviewProps {
  activeZoneId: BodyZoneId | null;
  markCount: number;
  hasSwellingDrawn?: boolean;
  onSaveReport: (report: StructuredCommunicationReport) => void;
  onSendToDoctor: (report: StructuredCommunicationReport) => void;
  onResetMarks: () => void;
  onLinesChange?: (lines: ProblemReportLine[]) => void;
  externalLines?: ProblemReportLine[];
  onFeelingGoodToday?: () => void;
  statusMessage?: string;
  errorMessage?: string;
}

const PAIN_ICONS: Record<PainTypeId, typeof Zap> = {
  sharp: Zap,
  throbbing: Activity,
  burning: Flame,
  cramp: AlertCircle,
  tingling: Sparkles,
  swelling: AlertOctagon,
  rash: Droplets,
  dizzy: Wind,
};

export function GuidedDoctorInterview({
  activeZoneId,
  markCount,
  hasSwellingDrawn = false,
  onSaveReport,
  onSendToDoctor,
  onResetMarks,
  onLinesChange,
  externalLines,
  onFeelingGoodToday,
  statusMessage,
  errorMessage,
}: GuidedDoctorInterviewProps) {
  const { t } = useI18n();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [focusId, setFocusId] = useState<string>('');
  const [triggerId, setTriggerId] = useState<string>('');
  const [painTypeIds, setPainTypeIds] = useState<PainTypeId[]>([]);
  const [severity, setSeverity] = useState<'Mild' | 'Moderate' | 'Strong'>('Mild');
  const [duration, setDuration] = useState<'Today' | '2-3 Days' | '1+ Week'>('Today');
  const [humanContextIds, setHumanContextIds] = useState<string[]>([]);
  const [patientOwnNote, setPatientOwnNote] = useState<string>('');
  const [reportLines, setReportLines] = useState<ProblemReportLine[]>([]);
  const [reviewingReport, setReviewingReport] = useState<boolean>(false);

  const resolvedZoneId: BodyZoneId = activeZoneId ?? 'back_spine';
  const zoneConfig =
    ZONE_INTERVIEW_CONFIG[resolvedZoneId] ?? ZONE_INTERVIEW_CONFIG.back_spine;

  // Sync if parent removes a line from the scroll-down priority list
  useEffect(() => {
    if (externalLines) {
      setReportLines((prev) => (prev === externalLines ? prev : externalLines));
      if (externalLines.length === 0) {
        setReviewingReport(false);
      }
    }
  }, [externalLines]);

  function updateLines(updater: (prev: ProblemReportLine[]) => ProblemReportLine[]) {
    const next = updater(reportLines).map((l, idx) => ({
      ...l,
      lineNumber: idx + 1,
      lineSummary: l.lineSummary.replace(/^#\d+\s+/, `#${idx + 1} `),
    }));
    setReportLines(next);
    onLinesChange?.(next);
  }

  // Reset per-problem answers when a fresh zone is tapped or cleared
  useEffect(() => {
    if (!activeZoneId) {
      setStep(1);
      setFocusId('');
      setTriggerId('');
      setPainTypeIds([]);
      setHumanContextIds([]);
      setPatientOwnNote('');
      setSeverity('Mild');
      setDuration('Today');
      return;
    }
    const cfg = ZONE_INTERVIEW_CONFIG[activeZoneId] ?? ZONE_INTERVIEW_CONFIG.back_spine;
    setFocusId(cfg.focusOptions[0]?.id ?? '');
    setTriggerId(cfg.triggerOptions[0]?.id ?? '');
    setPainTypeIds([]);
    setHumanContextIds([]);
    setPatientOwnNote('');
    setStep(1);
    setReviewingReport(false);
  }, [activeZoneId]);

  const relevantPainOptions = useMemo(
    () =>
      PAIN_TYPE_OPTIONS.filter((opt) =>
        zoneConfig.relevantPainTypeIds.includes(opt.id),
      ),
    [zoneConfig],
  );

  const structuredReport = useMemo(
    () => buildStructuredCommunicationReport(reportLines),
    [reportLines],
  );

  const currentProblemNumber = reportLines.length + 1;

  function togglePainType(id: PainTypeId) {
    setPainTypeIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function toggleHumanContext(id: string) {
    setHumanContextIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function handleSaveCurrentProblemLine() {
    const newLine = buildProblemReportLine(
      {
        zoneId: resolvedZoneId,
        focusId: focusId || zoneConfig.focusOptions[0]?.id,
        triggerId: triggerId || zoneConfig.triggerOptions[0]?.id || '',
        painTypeIds,
        severity,
        duration,
        hasSwellingDrawn,
        humanContextIds,
        patientOwnNote,
        markCount,
      },
      reportLines.length + 1,
    );
    updateLines((prev) => [...prev, newLine]);
    setReviewingReport(true);
    setStep(1);
    setPainTypeIds([]);
    setHumanContextIds([]);
    setPatientOwnNote('');
    onResetMarks();
  }

  function handleRemoveLine(lineId: string) {
    updateLines((prev) => {
      const filtered = prev.filter((l) => l.id !== lineId);
      if (filtered.length === 0) {
        setReviewingReport(false);
      }
      return filtered;
    });
  }

  function handleStartAnotherProblem() {
    setReviewingReport(false);
    setStep(1);
    setFocusId('');
    setPainTypeIds([]);
    setHumanContextIds([]);
    setPatientOwnNote('');
    setSeverity('Mild');
    setDuration('Today');
    onResetMarks();
  }

  function handleResetAll() {
    setStep(1);
    setFocusId('');
    setPainTypeIds([]);
    setHumanContextIds([]);
    setPatientOwnNote('');
    setSeverity('Mild');
    setDuration('Today');
    updateLines(() => []);
    setReviewingReport(false);
    onResetMarks();
  }

  // Review screen after saving Problem No. N — asks if they have another problem and shows separated lines
  if (reviewingReport && reportLines.length > 0) {
    return (
      <div className="flex h-full flex-col justify-between space-y-4 rounded-2xl border border-[#C9DDF7] bg-white p-5">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-border pb-3">
            <div className="flex items-center gap-2">
              <Badge tone="green">
                Problem No. {reportLines.length} Recorded
              </Badge>
              <span className="text-xs font-bold text-brand-deep-blue">
                Do you have another problem to add?
              </span>
            </div>
            <Badge
              tone={
                structuredReport.communicationStatus === 'sensitive_or_high_discomfort'
                  ? 'coral'
                  : structuredReport.communicationStatus === 'ongoing_to_discuss'
                    ? 'amber'
                    : 'green'
              }
            >
              {structuredReport.doctorOptional
                ? 'Doctor Optional'
                : 'Prompt Review Advised'}
            </Badge>
          </div>

          {/* Primary prompt to add the next separate problem */}
          <Button
            variant="cyan"
            size="md"
            fullWidth
            onClick={handleStartAnotherProblem}
          >
            <PlusCircle className="h-4 w-4" />
            <span>
              + Yes, Add Problem No. {reportLines.length + 1} (Tap Next Spot on 3D Body)
            </span>
          </Button>

          <div className="flex items-start gap-2 rounded-xl border border-[#C9DDF7] bg-[#F4F9FF] p-3 text-[11px] leading-relaxed text-brand-deep-blue">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0D47A1]" />
            <span>{t('noDiagnosisNotice')}</span>
          </div>

          {/* Compact line-by-line preview (detailed priority list also sits right below) */}
          <div className="space-y-2">
            {structuredReport.lines.map((line) => (
              <div
                key={line.id}
                className="flex items-start justify-between gap-2 rounded-xl border border-brand-border bg-brand-card-tint p-3"
              >
                <div className="space-y-1 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex h-5 items-center rounded-full bg-[#0D47A1] px-2 text-[10px] font-bold text-white">
                      No. {line.lineNumber}
                    </span>
                    <span className="font-bold text-brand-deep-blue">
                      {line.zoneLabel} ({line.layerLabel})
                    </span>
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
                    <Badge tone="indigo">{line.recommendedSpecialty}</Badge>
                  </div>
                  <p className="text-[11px] text-brand-body">
                    Trigger: <strong>{line.triggerLabel}</strong> • Feeling:{' '}
                    <strong>{line.sensationLabels.join(', ')}</strong> •{' '}
                    {line.severity} • {line.duration}
                    {line.hasSwellingDrawn ? ' • Swelling Drawn' : ''}
                  </p>
                  {line.patientOwnNote ? (
                    <p className="text-[11px] text-brand-deep-blue">
                      Patient Wrote: &ldquo;{line.patientOwnNote}&rdquo;
                    </p>
                  ) : null}
                </div>
                <button
                  type="button"
                  aria-label={`Remove line ${line.lineNumber}`}
                  onClick={() => handleRemoveLine(line.id)}
                  className="rounded-lg p-1.5 text-[#B8321B] hover:bg-[#FFEBE8]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          {!structuredReport.doctorOptional ? (
            <Link
              href="/dashboard#nearby-doctors"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#DC2626] px-3.5 py-1.5 text-xs font-bold text-white"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Find &amp; Book Nearby Doctor</span>
            </Link>
          ) : null}

          {errorMessage ? (
            <p className="rounded-lg border border-[#F5654A] bg-[#FFEBE8] px-3 py-2 text-xs font-bold text-[#B8321B]">
              {errorMessage}
            </p>
          ) : null}

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Button
              variant="green"
              size="md"
              fullWidth
              onClick={() => {
                onSaveReport(structuredReport);
                handleResetAll();
              }}
            >
              <BookmarkCheck className="h-4 w-4" />
              <span>{t('saveDailyRecord')}</span>
            </Button>
            <Button
              variant={structuredReport.doctorOptional ? 'outline' : 'coral'}
              size="md"
              fullWidth
              onClick={() => {
                onSendToDoctor(structuredReport);
                handleResetAll();
              }}
            >
              <Send className="h-4 w-4" />
              <span>
                {structuredReport.doctorOptional
                  ? t('shareWithDoctor')
                  : 'Share All With Doctor Now'}
              </span>
            </Button>
          </div>
        </div>

        <div className="space-y-2 border-t border-brand-border pt-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-brand-muted">
              Scroll down to view full list by High / Medium / Mild priority.
            </span>
            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1 font-bold text-brand-muted hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear All</span>
            </button>
          </div>
          {statusMessage ? (
            <p
              role="status"
              className="flex items-center justify-center gap-2 rounded-xl bg-[#E6FAEE] px-3 py-2 text-xs font-bold text-[#0F7A4D]"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{statusMessage}</span>
            </p>
          ) : null}
        </div>
      </div>
    );
  }

  // Waiting for the patient to mark ONE problem on the 3D body
  if (markCount === 0 || !activeZoneId) {
    return (
      <div className="flex h-full flex-col justify-between space-y-4 rounded-2xl border-2 border-dashed border-[#C9DDF7] bg-[#F4F9FF] p-6">
        <div className="space-y-3 text-center sm:text-left">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="blue">One Problem at a Time</Badge>
            {reportLines.length > 0 ? (
              <Badge tone="green">
                {reportLines.length} Recorded • Scroll Below for Priority List
              </Badge>
            ) : null}
          </div>
          <h3 className="text-lg font-bold text-brand-deep-blue">
            {reportLines.length > 0
              ? `Tap or Draw Problem No. ${currentProblemNumber} on the 3D Body`
              : 'Point or Draw Problem No. 1 on the 3D Body'}
          </h3>
          <p className="text-xs leading-relaxed text-brand-body">
            {reportLines.length > 0
              ? `Your earlier problems are safely listed below by priority. Mark Problem No. ${currentProblemNumber} now, or click Review Report if you are done.`
              : 'Tap or draw ONE painful spot at a time (up to 7.5x zoom). We only ask questions matching that exact body area and never give medical conclusions.'}
          </p>

          <div className="flex items-start gap-2 rounded-xl border border-[#C9DDF7] bg-white p-3 text-left text-[11px] text-brand-deep-blue">
            <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0 text-[#0D47A1]" />
            <span>{t('noDiagnosisNotice')}</span>
          </div>

          {reportLines.length > 0 ? (
            <Button
              variant="primary"
              size="sm"
              fullWidth
              onClick={() => setReviewingReport(true)}
            >
              <ClipboardCheck className="h-4 w-4" />
              <span>Done Adding — Review All {reportLines.length} Problems</span>
            </Button>
          ) : null}
        </div>

        <div className="space-y-2.5">
          {onFeelingGoodToday && reportLines.length === 0 ? (
            <Button
              variant="green"
              size="md"
              fullWidth
              onClick={onFeelingGoodToday}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>No Pain — Feeling Good Today</span>
            </Button>
          ) : null}
          {statusMessage ? (
            <p
              role="status"
              className="rounded-xl bg-[#E6FAEE] px-3 py-2 text-center text-xs font-bold text-[#0F7A4D]"
            >
              {statusMessage}
            </p>
          ) : null}
        </div>
      </div>
    );
  }

  // Active 3-step interview for Problem No. N using strictly zone-relevant questions
  return (
    <div className="flex h-full flex-col justify-between space-y-4 rounded-2xl border border-[#C9DDF7] bg-white p-5">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-border pb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex h-5 items-center rounded-full bg-[#0D47A1] px-2 text-[10px] font-bold text-white">
              Problem No. {currentProblemNumber}
            </span>
            <Badge tone="blue">{zoneConfig.zoneLabel}</Badge>
            <Badge tone="indigo">
              <Stethoscope className="h-3 w-3" />
              <span>{zoneConfig.recommendedSpecialty}</span>
            </Badge>
          </div>
          <span className="text-xs font-bold text-brand-muted">
            Step {step} of 3
          </span>
        </div>

        {/* STEP 1: Strictly Zone-Specific Organ/Area Question (No Bone/Muscle on Stomach or Head) */}
        {step === 1 ? (
          <div className="space-y-3">
            <h3 className="text-base font-bold text-brand-deep-blue">
              1. {zoneConfig.focusQuestion}
            </h3>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {zoneConfig.focusOptions.map((opt) => {
                const active = focusId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setFocusId(opt.id);
                      setStep(2);
                    }}
                    className={`rounded-2xl border-2 p-3 text-left transition hover:-translate-y-0.5 ${
                      active
                        ? 'border-[#0D47A1] bg-[#E8F3FF]'
                        : 'border-brand-border bg-white hover:border-[#00A8E8]'
                    }`}
                  >
                    <p className="text-xs font-bold text-brand-deep-blue">
                      {opt.label}
                    </p>
                    <p className="mt-0.5 text-[11px] text-brand-muted">
                      {opt.shortHint}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* STEP 2: Zone-Specific Timing / Trigger */}
        {step === 2 ? (
          <div className="space-y-3">
            <h3 className="text-base font-bold text-brand-deep-blue">
              2. {zoneConfig.triggerQuestion}
            </h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {zoneConfig.triggerOptions.map((opt) => {
                const active = triggerId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setTriggerId(opt.id);
                      setStep(3);
                    }}
                    className={`flex items-center justify-between rounded-2xl border-2 px-3.5 py-3 text-left text-xs font-bold transition hover:-translate-y-0.5 ${
                      active
                        ? 'border-[#0D47A1] bg-[#E8F3FF] text-[#0D47A1]'
                        : opt.redFlag
                          ? 'border-[#FFD2C9] bg-[#FFF7F5] text-[#B8321B]'
                          : 'border-brand-border bg-white text-brand-deep-blue hover:border-[#00A8E8]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {opt.redFlag ? (
                      <AlertTriangle className="h-4 w-4 shrink-0 text-[#DC2626]" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* STEP 3: Sensation + Priority/Strength + Duration + Context + Own Words Field */}
        {step === 3 ? (
          <div className="space-y-3.5">
            <h3 className="text-base font-bold text-brand-deep-blue">
              3. How does Problem No. {currentProblemNumber} feel &amp; anything in your own words?
            </h3>

            <div className="grid grid-cols-2 gap-2">
              {relevantPainOptions.map((opt) => {
                const Icon = PAIN_ICONS[opt.id];
                const active = painTypeIds.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => togglePainType(opt.id)}
                    className={`flex items-center gap-2 rounded-xl border-2 p-2.5 text-left text-xs font-bold transition ${
                      active
                        ? opt.bgClass
                        : 'border-brand-border bg-white text-brand-deep-blue'
                    }`}
                  >
                    <span
                      style={{ backgroundColor: opt.accentHex }}
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white"
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold uppercase text-brand-muted">
                  Strength / Priority
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'Mild', label: 'Mild', active: 'border-[#10B981] bg-[#E6FAEE] text-[#0F7A4D]' },
                      { id: 'Moderate', label: 'Medium', active: 'border-[#F59E0B] bg-[#FFF5D6] text-[#9A5B00]' },
                      { id: 'Strong', label: 'High / Severe', active: 'border-[#DC2626] bg-[#FFEBE8] text-[#B8321B]' },
                    ] as const
                  ).map((lvl) => (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => setSeverity(lvl.id)}
                      className={`rounded-xl border-2 py-2 text-xs font-bold ${
                        severity === lvl.id
                          ? lvl.active
                          : 'border-brand-border bg-white text-brand-body'
                      }`}
                    >
                      {lvl.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] font-bold uppercase text-brand-muted">
                  Since When?
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['Today', '2-3 Days', '1+ Week'] as const).map((dur) => (
                    <button
                      key={dur}
                      type="button"
                      onClick={() => setDuration(dur)}
                      className={`inline-flex items-center justify-center gap-1 rounded-xl border-2 py-2 text-xs font-bold ${
                        duration === dur
                          ? 'border-[#0D47A1] bg-[#E8F3FF] text-[#0D47A1]'
                          : 'border-brand-border bg-white text-brand-body'
                      }`}
                    >
                      <Clock className="h-3 w-3 shrink-0" />
                      <span>{dur}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-1.5 rounded-xl border border-[#C9DDF7] bg-[#F8FBFF] p-3">
              <p className="text-[11px] font-bold text-brand-deep-blue">
                Gentle Follow-Up (Optional)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {HUMAN_CONTEXT_OPTIONS.map((ctx) => {
                  const active = humanContextIds.includes(ctx.id);
                  return (
                    <button
                      key={ctx.id}
                      type="button"
                      onClick={() => toggleHumanContext(ctx.id)}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                        active
                          ? 'border-[#10B981] bg-[#10B981] text-white'
                          : 'border-brand-border bg-white text-brand-deep-blue hover:border-[#00A8E8]'
                      }`}
                    >
                      {ctx.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="patient-own-note"
                className="flex items-center gap-1.5 text-[11px] font-bold text-brand-deep-blue"
              >
                <MessageSquarePlus className="h-3.5 w-3.5 text-[#0D47A1]" />
                <span>Write anything else in your own words (Optional)</span>
              </label>
              <textarea
                id="patient-own-note"
                rows={2}
                value={patientOwnNote}
                onChange={(e) => setPatientOwnNote(e.target.value)}
                placeholder="Write anything extra your Doctor should know about this specific problem..."
                className="w-full rounded-xl border border-brand-border bg-white px-3 py-2 text-xs text-brand-body focus:border-[#0D47A1] focus:outline-none"
              />
            </div>

            <Button
              variant="primary"
              size="md"
              fullWidth
              onClick={handleSaveCurrentProblemLine}
            >
              <ClipboardCheck className="h-4 w-4" />
              <span>Save as Problem No. {currentProblemNumber}</span>
            </Button>
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-brand-border pt-3">
        {step > 1 ? (
          <button
            type="button"
            onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3) : 1))}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0D47A1] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Previous Step</span>
          </button>
        ) : reportLines.length > 0 ? (
          <button
            type="button"
            onClick={() => {
              onResetMarks();
              setReviewingReport(true);
            }}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0D47A1] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to {reportLines.length} Recorded Problem(s)</span>
          </button>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={handleResetAll}
          className="inline-flex items-center gap-1 text-xs font-bold text-brand-muted hover:underline"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Spot &amp; Answers</span>
        </button>
      </div>
    </div>
  );
}
