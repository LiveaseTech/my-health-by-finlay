'use client';

import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Activity,
  Ban,
  BellRing,
  Calendar,
  CheckCircle2,
  Clock,
  FileHeart,
  FileText,
  Paperclip,
  Pill,
  ScanLine,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { PatientIdentitySafetyBar } from '@/components/care/PatientIdentitySafetyBar';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { TextInput } from '@/components/ui/FormControls';
import { StepGuide } from '@/components/ui/StepGuide';
import { loadCareCases, type CareAssessmentCase } from '@/lib/care-loop';
import {
  loadFoodAllergies,
  loadMedicineAllergies,
  type FoodAllergyRecord,
  type MedicineAllergyRecord,
} from '@/lib/daily-checkin';
import {
  fetchLocalSyncState,
  hydrateLocalStorageKey,
} from '@/lib/local-care-sync';

type RecordKindId =
  | 'lab'
  | 'rx'
  | 'scan'
  | 'history'
  | 'surgery'
  | 'allergy_chronic';
type RecordEra = 'past_history' | 'ongoing_new';
type TimelineFilter = 'all' | RecordEra;
type RecipientId = 'family-doctor' | 'specialist' | 'family-carer' | 'emergency';
type ShareLevelId = 'view-24h' | 'view-and-refills' | 'ongoing-care';

interface PatientRecordDraft {
  id: string;
  kind: RecordKindId;
  era: RecordEra;
  title: string;
  dateLabel: string;
  fileName?: string;
  fileSizeLabel?: string;
  previewDataUrl?: string;
}

interface ActiveShareGrant {
  id: string;
  recipientLabel: string;
  recordTitle: string;
  levelLabel: string;
  sharedAt: string;
}

const RECORDS_STORAGE_KEY = 'finlay_patient_records_v1';

function isoDaysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().slice(0, 10);
}

const RECORD_KINDS: Array<{
  id: RecordKindId;
  label: string;
  shortDesc: string;
  icon: typeof FileText;
  cardBg: string;
  iconBg: string;
  badgeTone: 'blue' | 'green' | 'indigo' | 'coral' | 'amber' | 'cyan';
}> = [
  {
    id: 'lab',
    label: 'Lab Report',
    shortDesc: 'Blood & urine tests',
    icon: FileText,
    cardBg: 'border-[#0D47A1] bg-[#E8F3FF]',
    iconBg: 'bg-[#0D47A1] text-white',
    badgeTone: 'blue',
  },
  {
    id: 'rx',
    label: 'Prescription',
    shortDesc: 'Medicines & doses',
    icon: Pill,
    cardBg: 'border-[#10B981] bg-[#E6FAEE]',
    iconBg: 'bg-[#10B981] text-white',
    badgeTone: 'green',
  },
  {
    id: 'scan',
    label: 'X-Ray / Scan',
    shortDesc: 'MRI, CT & imaging',
    icon: ScanLine,
    cardBg: 'border-[#6366F1] bg-[#EEF2FF]',
    iconBg: 'bg-[#6366F1] text-white',
    badgeTone: 'indigo',
  },
  {
    id: 'history',
    label: 'Visit History',
    shortDesc: 'Past clinic visits',
    icon: Activity,
    cardBg: 'border-[#F5654A] bg-[#FFEBE8]',
    iconBg: 'bg-[#F5654A] text-white',
    badgeTone: 'coral',
  },
  {
    id: 'surgery',
    label: 'Surgery / Hospital',
    shortDesc: 'Operations & discharge',
    icon: Stethoscope,
    cardBg: 'border-[#00A8E8] bg-[#E8F8FE]',
    iconBg: 'bg-[#00A8E8] text-white',
    badgeTone: 'cyan',
  },
  {
    id: 'allergy_chronic',
    label: 'Allergy / Chronic',
    shortDesc: 'Long-term conditions',
    icon: ShieldAlert,
    cardBg: 'border-[#F59E0B] bg-[#FFF5D6]',
    iconBg: 'bg-[#F59E0B] text-white',
    badgeTone: 'amber',
  },
];

const SHARE_RECIPIENTS: Array<{
  id: RecipientId;
  label: string;
  roleHint: string;
  icon: typeof Stethoscope;
  accentBg: string;
}> = [
  {
    id: 'family-doctor',
    label: 'Assigned Family Doctor',
    roleHint: 'Primary doctor & SOS',
    icon: Stethoscope,
    accentBg: 'bg-[#0D47A1] text-white',
  },
  {
    id: 'specialist',
    label: 'Specialist Clinic',
    roleHint: 'Hospital or consultant',
    icon: FileHeart,
    accentBg: 'bg-[#00A8E8] text-white',
  },
  {
    id: 'family-carer',
    label: 'Family Carer',
    roleHint: 'Parent, spouse, or child',
    icon: Users,
    accentBg: 'bg-[#F59E0B] text-white',
  },
  {
    id: 'emergency',
    label: 'Emergency Responder',
    roleHint: 'Allergies & urgent info',
    icon: ShieldCheck,
    accentBg: 'bg-[#F5654A] text-white',
  },
];

const SHARE_LEVELS: Array<{
  id: ShareLevelId;
  label: string;
  shortHint: string;
}> = [
  {
    id: 'view-24h',
    label: 'View Only (24 Hours)',
    shortHint: 'Auto-expires after 1 day',
  },
  {
    id: 'view-and-refills',
    label: 'View History + Refills',
    shortHint: 'Recommended for Family Doctor',
  },
  {
    id: 'ongoing-care',
    label: 'Ongoing Care Team',
    shortHint: 'Revoke anytime in 1 click',
  },
];

export default function RecordsAndSharePage() {
  const todayIso = isoDaysAgo(0);
  const [selectedKind, setSelectedKind] = useState<RecordKindId>('lab');
  const [recordEra, setRecordEra] = useState<RecordEra>('past_history');
  const [recordTitle, setRecordTitle] = useState<string>('');
  const [recordDate, setRecordDate] = useState<string>(todayIso);
  const [attachedFile, setAttachedFile] = useState<{
    fileName: string;
    fileSizeLabel: string;
    previewDataUrl?: string;
  } | null>(null);
  const [records, setRecords] = useState<PatientRecordDraft[]>([]);
  const [careCases, setCareCases] = useState<CareAssessmentCase[]>([]);
  const [takenTodayIds, setTakenTodayIds] = useState<string[]>([]);
  const [refillSentIds, setRefillSentIds] = useState<string[]>([]);
  const [timelineFilter, setTimelineFilter] = useState<TimelineFilter>('all');
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);

  const [foodAllergies, setFoodAllergies] = useState<FoodAllergyRecord[]>([]);
  const [medicineAllergies, setMedicineAllergies] = useState<
    MedicineAllergyRecord[]
  >([]);

  const [selectedRecipient, setSelectedRecipient] =
    useState<RecipientId>('family-doctor');
  const [selectedLevel, setSelectedLevel] =
    useState<ShareLevelId>('view-and-refills');
  const [activeShares, setActiveShares] = useState<ActiveShareGrant[]>([]);

  useEffect(() => {
    setFoodAllergies(loadFoodAllergies());
    setMedicineAllergies(loadMedicineAllergies());
    setCareCases(loadCareCases());
    try {
      const raw = window.localStorage.getItem(RECORDS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setRecords(parsed as PatientRecordDraft[]);
        }
      }
    } catch {
      // Ignore storage access errors
    }
    void fetchLocalSyncState().then((synced) => {
      if (Array.isArray(synced.cases)) {
        hydrateLocalStorageKey('finlay_care_loop_cases_v1', synced.cases);
        setCareCases(synced.cases);
      }
    });
  }, []);

  function saveRecords(nextList: PatientRecordDraft[]) {
    setRecords(nextList);
    try {
      window.localStorage.setItem(
        RECORDS_STORAGE_KEY,
        JSON.stringify(nextList),
      );
    } catch {
      // Ignore quota restrictions
    }
  }

  const visibleRecords = useMemo(() => {
    const filtered =
      timelineFilter === 'all'
        ? records
        : records.filter((r) => r.era === timelineFilter);
    return [...filtered].sort((a, b) => b.dateLabel.localeCompare(a.dateLabel));
  }, [records, timelineFilter]);

  const selectedRecord =
    records.find((r) => r.id === selectedRecordId) ?? visibleRecords[0] ?? null;

  function handleFileAttachment(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const fileSizeLabel = sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
    if (!recordTitle.trim()) {
      setRecordTitle(file.name.replace(/\.[^.]+$/, ''));
    }
    if (file.type.startsWith('image/') && file.size <= 200 * 1024) {
      const reader = new FileReader();
      reader.onload = () => {
        setAttachedFile({
          fileName: file.name,
          fileSizeLabel,
          previewDataUrl: typeof reader.result === 'string' ? reader.result : undefined,
        });
      };
      reader.readAsDataURL(file);
    } else {
      setAttachedFile({ fileName: file.name, fileSizeLabel });
    }
  }

  function handleAddRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = recordTitle.trim();
    if (!cleaned) {
      return;
    }
    const next: PatientRecordDraft = {
      id: `rec-${Date.now()}`,
      kind: selectedKind,
      era: recordEra,
      title: cleaned,
      dateLabel: recordDate.trim() || todayIso,
      fileName: attachedFile?.fileName,
      fileSizeLabel: attachedFile?.fileSizeLabel,
      previewDataUrl: attachedFile?.previewDataUrl,
    };
    const nextList = [next, ...records];
    saveRecords(nextList);
    setSelectedRecordId(next.id);
    setRecordTitle('');
    setAttachedFile(null);
  }

  function handleShareNow() {
    if (!selectedRecord) {
      return;
    }
    const recipient = SHARE_RECIPIENTS.find((r) => r.id === selectedRecipient);
    const level = SHARE_LEVELS.find((l) => l.id === selectedLevel);
    if (!recipient || !level) {
      return;
    }

    const grant: ActiveShareGrant = {
      id: `share-${Date.now()}`,
      recipientLabel: recipient.label,
      recordTitle: `${selectedRecord.title} (${selectedRecord.dateLabel})`,
      levelLabel: level.label,
      sharedAt: new Date().toLocaleTimeString(),
    };
    setActiveShares((prev) => [grant, ...prev]);
  }

  function handleRevokeShare(shareId: string) {
    setActiveShares((prev) => prev.filter((item) => item.id !== shareId));
  }

  const currentStep =
    activeShares.length > 0 ? 3 : records.length > 0 ? 2 : 1;

  return (
    <AppShell pageTitle="Records Calendar, History & Share Care">
      <div className="space-y-6">
        <StepGuide
          heading="Add Past History or Ongoing Records with Calendar Dates"
          currentStep={currentStep}
          steps={[
            { title: '1. Pick Type & Date' },
            { title: '2. Save Timeline' },
            { title: '3. Share Safely' },
          ]}
          nextActionTip={
            records.length === 0
              ? 'Choose Past History or New Record, pick any calendar date, enter report title, and click Add.'
              : activeShares.length === 0
                ? 'Choose who receives your chronological history & allergies, then tap Share Safely Now.'
                : 'Shared! Revoke anytime with 1 click below.'
          }
        />

        <PatientIdentitySafetyBar compactMode />

        {/* Active Food & Medicine Allergies Safety Strip */}
        {foodAllergies.length > 0 || medicineAllergies.length > 0 ? (
          <Card
            surface="white"
            padding="md"
            className="border-2 border-[#FFD2C9] bg-[#FFF7F5]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-[#DC2626]" />
                <p className="text-xs font-bold text-[#B8321B]">
                  Active Allergy &amp; Side-Effect Profile (Shared with Care Team)
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {medicineAllergies.map((m) => (
                  <Badge key={m.id} tone="coral">
                    MED: {m.medicineName} (
                    {m.status === 'avoid_forever' ? 'Avoid' : 'Review'})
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
          </Card>
        ) : null}

        {/* Step 1: Calendar Date Picker + Past History vs New Record */}
        <Card surface="white" padding="lg" className="space-y-5 border-t-4 border-t-[#0D47A1]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-brand-deep-blue">
                1. Pick Record Category &amp; Calendar Date
              </h1>
              <Badge tone="indigo">Permanent — Cannot Be Deleted or Edited</Badge>
            </div>
            <Badge tone="blue">{records.length} Saved</Badge>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {RECORD_KINDS.map((kind) => {
              const Icon = kind.icon;
              const active = selectedKind === kind.id;
              return (
                <button
                  key={kind.id}
                  type="button"
                  onClick={() => setSelectedKind(kind.id)}
                  className={`flex flex-col items-center gap-2 rounded-brand-lg border-2 p-3 text-center transition ${
                    active
                      ? `${kind.cardBg} shadow-brand-card`
                      : 'border-brand-border bg-white hover:bg-brand-card-tint'
                  }`}
                >
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl ${kind.iconBg}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-bold text-brand-deep-blue">
                    {kind.label}
                  </span>
                  <span className="text-[10px] text-brand-muted">
                    {kind.shortDesc}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Past History vs Ongoing / New + Calendar Date Shortcuts */}
          <form
            onSubmit={handleAddRecord}
            className="space-y-4 rounded-2xl border border-[#C9DDF7] bg-[#F4F9FF] p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setRecordEra('past_history')}
                  className={`rounded-full border-2 px-4 py-1.5 text-xs font-bold transition ${
                    recordEra === 'past_history'
                      ? 'border-[#6366F1] bg-[#6366F1] text-white'
                      : 'border-brand-border bg-white text-brand-deep-blue'
                  }`}
                >
                  Past Medical History
                </button>
                <button
                  type="button"
                  onClick={() => setRecordEra('ongoing_new')}
                  className={`rounded-full border-2 px-4 py-1.5 text-xs font-bold transition ${
                    recordEra === 'ongoing_new'
                      ? 'border-[#10B981] bg-[#10B981] text-white'
                      : 'border-brand-border bg-white text-brand-deep-blue'
                  }`}
                >
                  Continue with New Record
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'Today', date: isoDaysAgo(0) },
                  { label: 'Last Month', date: isoDaysAgo(30) },
                  { label: '6 Months Ago', date: isoDaysAgo(180) },
                  { label: '1 Year Ago', date: isoDaysAgo(365) },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setRecordDate(preset.date)}
                    className={`rounded-full border px-3 py-1 text-[11px] font-bold transition ${
                      recordDate === preset.date
                        ? 'border-[#0D47A1] bg-[#0D47A1] text-white'
                        : 'border-brand-border bg-white text-brand-deep-blue'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end">
              <TextInput
                id="record-title-input"
                label="Report / History Title"
                value={recordTitle}
                onChange={(e) => setRecordTitle(e.target.value)}
                placeholder="e.g., 2024 Endoscopy or Blood Sugar Test"
                required
              />
              <div>
                <label
                  htmlFor="record-date-calendar"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-brand-deep-blue"
                >
                  <Calendar className="h-3.5 w-3.5 text-[#0D47A1]" />
                  <span>Calendar Date</span>
                </label>
                <input
                  id="record-date-calendar"
                  type="date"
                  max={todayIso}
                  value={recordDate}
                  onChange={(e) => setRecordDate(e.target.value || todayIso)}
                  className="w-full rounded-brand border border-brand-border bg-white px-3.5 py-2.5 text-sm font-semibold text-brand-deep-blue outline-none focus:border-[#0D47A1]"
                />
              </div>
              <Button variant="primary" size="md" type="submit">
                <Upload className="h-4 w-4" />
                <span>Add to Timeline</span>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-[#00A8E8] bg-white px-3.5 py-2.5 text-xs">
              <label
                htmlFor="record-file-upload"
                className="inline-flex cursor-pointer items-center gap-1.5 font-bold text-[#0D47A1] hover:underline"
              >
                <Paperclip className="h-4 w-4 text-[#00A8E8]" />
                <span>Attach Photo or PDF Scan (Optional)</span>
              </label>
              <input
                id="record-file-upload"
                type="file"
                accept="image/*,.pdf"
                onChange={handleFileAttachment}
                className="text-[11px] text-brand-body file:mr-2 file:rounded-full file:border-0 file:bg-[#E8F3FF] file:px-3 file:py-1 file:text-xs file:font-bold file:text-[#0D47A1]"
              />
              {attachedFile ? (
                <Badge tone="green">
                  Attached: {attachedFile.fileName} ({attachedFile.fileSizeLabel})
                </Badge>
              ) : null}
            </div>
          </form>

          {/* Timeline Filter Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', label: `All Records (${records.length})` },
                  {
                    id: 'past_history',
                    label: `Past History (${records.filter((r) => r.era === 'past_history').length})`,
                  },
                  {
                    id: 'ongoing_new',
                    label: `Ongoing / New (${records.filter((r) => r.era === 'ongoing_new').length})`,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTimelineFilter(tab.id)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                    timelineFilter === tab.id
                      ? 'border-[#0D47A1] bg-[#0D47A1] text-white'
                      : 'border-brand-border bg-white text-brand-deep-blue'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {visibleRecords.length === 0 ? (
            <div className="rounded-brand border border-dashed border-brand-border bg-brand-light-blue/50 p-4 text-center text-xs text-brand-body">
              No records added yet. Pick any calendar date above to build your complete past-to-present medical timeline.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {visibleRecords.map((rec) => {
                const kindMeta =
                  RECORD_KINDS.find((k) => k.id === rec.kind) ?? RECORD_KINDS[0];
                const isSelected = selectedRecord?.id === rec.id;
                return (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => setSelectedRecordId(rec.id)}
                    className={`flex items-center justify-between gap-3 rounded-brand border-2 p-3.5 text-left transition ${
                      isSelected
                        ? 'border-[#0D47A1] bg-[#E8F3FF]'
                        : 'border-brand-border bg-white hover:bg-brand-card-tint'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap gap-1.5">
                        <Badge tone={kindMeta.badgeTone}>{kindMeta.label}</Badge>
                        <Badge
                          tone={
                            rec.era === 'past_history' ? 'indigo' : 'green'
                          }
                        >
                          {rec.era === 'past_history'
                            ? 'Past History'
                            : 'Ongoing / New'}
                        </Badge>
                      </div>
                      <p className="mt-1.5 text-sm font-bold text-brand-deep-blue">
                        {rec.title}
                      </p>
                      <p className="text-[11px] font-semibold text-brand-muted">
                        Calendar Date: {rec.dateLabel}
                      </p>
                      {rec.fileName ? (
                        <div className="mt-1.5 flex items-center gap-2">
                          <Badge tone="cyan">
                            <Paperclip className="h-3 w-3" />
                            <span>
                              {rec.fileName} ({rec.fileSizeLabel})
                            </span>
                          </Badge>
                          {rec.previewDataUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={rec.previewDataUrl}
                              alt={rec.fileName}
                              className="h-9 w-9 rounded-lg border border-brand-border object-cover"
                            />
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                    {isSelected ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-[#0D47A1]" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          )}
        </Card>

        {/* Step 2 & 3: Assign Person + Visual Share Control */}
        <Card surface="white" padding="lg" className="space-y-5 border-t-4 border-t-[#10B981]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-brand-deep-blue">
              2. Assign &amp; Share Safely
            </h2>
            <Badge tone="green">You Control Access</Badge>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {SHARE_RECIPIENTS.map((person) => {
              const Icon = person.icon;
              const active = selectedRecipient === person.id;
              return (
                <button
                  key={person.id}
                  type="button"
                  onClick={() => setSelectedRecipient(person.id)}
                  className={`flex flex-col items-center gap-2 rounded-brand-lg border-2 p-4 text-center transition ${
                    active
                      ? 'border-[#10B981] bg-[#E6FAEE] shadow-brand-card'
                      : 'border-brand-border bg-white hover:bg-brand-card-tint'
                  }`}
                >
                  <span
                    className={`inline-flex h-12 w-12 items-center justify-center rounded-full ${person.accentBg}`}
                  >
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="text-xs font-bold text-brand-deep-blue">
                    {person.label}
                  </span>
                  <span className="text-[11px] text-brand-muted">
                    {person.roleHint}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {SHARE_LEVELS.map((level) => {
              const active = selectedLevel === level.id;
              return (
                <button
                  key={level.id}
                  type="button"
                  onClick={() => setSelectedLevel(level.id)}
                  className={`flex items-start gap-2.5 rounded-brand border-2 p-3 text-left transition ${
                    active
                      ? 'border-[#6366F1] bg-[#EEF2FF]'
                      : 'border-brand-border bg-white hover:bg-brand-card-tint'
                  }`}
                >
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#6366F1]" />
                  <div>
                    <p className="text-xs font-bold text-brand-deep-blue">
                      {level.label}
                    </p>
                    <p className="text-[11px] text-brand-muted">
                      {level.shortHint}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-brand bg-brand-light-blue p-4">
            <div className="text-xs text-brand-deep-blue">
              <p className="font-bold">
                {selectedRecord
                  ? `Ready to share: ${selectedRecord.title} (${selectedRecord.dateLabel})`
                  : 'Add or select a record in Step 1 first'}
              </p>
            </div>
            <Button
              variant="coral"
              size="md"
              disabled={!selectedRecord}
              onClick={handleShareNow}
            >
              <Share2 className="h-4 w-4" />
              <span>Share Safely Now</span>
            </Button>
          </div>

          {activeShares.length > 0 ? (
            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wide text-brand-muted">
                Shared Access ({activeShares.length})
              </p>
              {activeShares.map((grant) => (
                <div
                  key={grant.id}
                  className="flex flex-col justify-between gap-3 rounded-brand border border-[#9FEAB8] bg-[#E6FAEE] p-3.5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="green">Shared</Badge>
                      <Badge tone="indigo">{grant.levelLabel}</Badge>
                    </div>
                    <p className="mt-1 text-sm font-bold text-brand-deep-blue">
                      {grant.recordTitle} -&gt; {grant.recipientLabel}
                    </p>
                    <p className="text-[11px] text-brand-muted">
                      Shared at {grant.sharedAt}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleRevokeShare(grant.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Stop Sharing</span>
                  </Button>
                </div>
              ))}
            </div>
          ) : null}
        </Card>

        {/* Medication Course & Refill Reminders */}
        <section id="reminders" className="scroll-mt-24">
          <Card surface="white" padding="lg" className="space-y-4 border-t-4 border-t-[#F59E0B]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BellRing className="h-5 w-5 text-[#D97706]" />
                <h2 className="text-lg font-bold text-brand-deep-blue">
                  Medication Course &amp; Refill Reminders
                </h2>
              </div>
              <Badge tone="amber">
                {careCases.filter((c) => Boolean(c.prescriptionLabel)).length} Active Courses
              </Badge>
            </div>

            {careCases.filter((c) => Boolean(c.prescriptionLabel)).length === 0 ? (
              <div className="rounded-brand border border-dashed border-brand-border bg-brand-card-tint p-4 text-xs text-brand-muted">
                No active prescribed courses linked yet. When your Doctor prescribes a medicine course on your report, daily dose check-offs and 1-tap Pharmacy refill reminders appear right here.
              </div>
            ) : (
              <div className="space-y-2.5">
                {careCases
                  .filter((c) => Boolean(c.prescriptionLabel))
                  .map((rx) => {
                    const taken = takenTodayIds.includes(rx.id);
                    const refillSent = refillSentIds.includes(rx.id);
                    return (
                      <div
                        key={rx.id}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-brand-border bg-brand-card-tint p-3.5 sm:flex-row sm:items-center"
                      >
                        <div className="space-y-1 text-xs">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge tone="indigo">{rx.prescriptionLabel}</Badge>
                            {rx.courseDays ? (
                              <Badge tone="blue">{rx.courseDays}-Day Course</Badge>
                            ) : null}
                          </div>
                          <p className="font-semibold text-brand-deep-blue">
                            For: {rx.zoneLabel}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant={taken ? 'green' : 'outline'}
                            size="sm"
                            onClick={() =>
                              setTakenTodayIds((prev) =>
                                prev.includes(rx.id)
                                  ? prev.filter((id) => id !== rx.id)
                                  : [...prev, rx.id],
                              )
                            }
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>{taken ? 'Dose Taken Today' : 'Mark Dose Taken'}</span>
                          </Button>
                          <Button
                            variant={refillSent ? 'cyan' : 'amber'}
                            size="sm"
                            onClick={() =>
                              setRefillSentIds((prev) =>
                                prev.includes(rx.id) ? prev : [...prev, rx.id],
                              )
                            }
                          >
                            <Pill className="h-3.5 w-3.5" />
                            <span>{refillSent ? 'Refill Requested' : 'Request Pharmacy Refill'}</span>
                          </Button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </Card>
        </section>
      </div>
    </AppShell>
  );
}
