'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Ban,
  Calendar,
  Clock,
  HeartPulse,
  MapPin,
  Moon,
  ShieldCheck,
  Stethoscope,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { loadCareCases, type CareAssessmentCase } from '@/lib/care-loop';
import {
  analyzeSymptomPersistence,
  loadDailyCheckIns,
  loadFoodAllergies,
  loadMedicineAllergies,
  type CheckInWindowId,
  type DailyCheckInEntry,
  type FoodAllergyRecord,
  type MedicineAllergyRecord,
} from '@/lib/daily-checkin';
import { PATIENT_COMMUNICATION_NOTICE } from '@/lib/guided-assessment';
import {
  fetchLocalSyncState,
  hydrateLocalStorageKey,
} from '@/lib/local-care-sync';

const WINDOW_CARDS: Array<{
  id: CheckInWindowId;
  label: string;
  icon: typeof Sunrise;
  accent: string;
}> = [
  { id: 'wake_up', label: 'After Wake-Up', icon: Sunrise, accent: 'bg-[#F59E0B] text-white' },
  { id: 'midday', label: 'Midday', icon: Sun, accent: 'bg-[#00A8E8] text-white' },
  { id: 'evening', label: 'Before Sleep', icon: Sunset, accent: 'bg-[#6366F1] text-white' },
  { id: 'while_sleeping', label: 'While Sleeping', icon: Moon, accent: 'bg-[#0D47A1] text-white' },
];

export default function InsightsPage() {
  const [entries, setEntries] = useState<DailyCheckInEntry[]>([]);
  const [cases, setCases] = useState<CareAssessmentCase[]>([]);
  const [foodAllergies, setFoodAllergies] = useState<FoodAllergyRecord[]>([]);
  const [medAllergies, setMedAllergies] = useState<MedicineAllergyRecord[]>([]);

  useEffect(() => {
    setEntries(loadDailyCheckIns());
    setCases(loadCareCases());
    setFoodAllergies(loadFoodAllergies());
    setMedAllergies(loadMedicineAllergies());
    void fetchLocalSyncState().then((synced) => {
      if (Array.isArray(synced.dailyCheckIns)) {
        hydrateLocalStorageKey('finlay_daily_checkins_v1', synced.dailyCheckIns);
        setEntries(synced.dailyCheckIns);
      }
      if (Array.isArray(synced.cases)) {
        hydrateLocalStorageKey('finlay_care_loop_cases_v1', synced.cases);
        setCases(synced.cases);
      }
      if (Array.isArray(synced.foodAllergies)) {
        hydrateLocalStorageKey('finlay_food_allergies_v1', synced.foodAllergies);
        setFoodAllergies(synced.foodAllergies);
      }
      if (Array.isArray(synced.medicineAllergies)) {
        hydrateLocalStorageKey('finlay_medicine_allergies_v1', synced.medicineAllergies);
        setMedAllergies(synced.medicineAllergies);
      }
    });
  }, []);

  const persistence = useMemo(
    () => analyzeSymptomPersistence(entries),
    [entries],
  );

  const priorityCounts = useMemo(() => {
    const allLines = cases.flatMap((c) => c.problemLines ?? []);
    return {
      total: allLines.length,
      high: allLines.filter((l) => l.priorityLevel === 'High').length,
      medium: allLines.filter((l) => l.priorityLevel === 'Medium').length,
      mild: allLines.filter((l) => l.priorityLevel === 'Mild').length,
    };
  }, [cases]);

  const windowCounts = useMemo(() => {
    const counts: Record<CheckInWindowId, number> = {
      wake_up: 0,
      midday: 0,
      evening: 0,
      while_sleeping: 0,
    };
    for (const e of entries) {
      counts[e.windowId] = (counts[e.windowId] ?? 0) + 1;
    }
    return counts;
  }, [entries]);

  const ongoingSymptoms = persistence.filter((p) => p.status !== 'cured');
  const curedCount = persistence.filter((p) => p.status === 'cured').length;
  const goodDaysCount = entries.filter((e) => e.feelingGood).length;

  return (
    <AppShell pageTitle="Personal Health Insights & Trends">
      <div className="space-y-5">
        <Card
          surface="white"
          padding="lg"
          className="border-t-4 border-t-[#00A8E8] bg-gradient-to-r from-[#E8F8FE] via-white to-[#ECFDF5]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <Badge tone="cyan">Live Symptom &amp; Recovery Timeline</Badge>
              <h1 className="mt-2 text-2xl font-bold text-brand-deep-blue">
                Personal Health Insights
              </h1>
              <p className="mt-1 text-xs text-brand-body">
                Visualizes your daily symptom patterns, priority levels, and allergies to make Doctor conversations clear.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/daily-care">
                <Button variant="green" size="sm">
                  <HeartPulse className="h-4 w-4" />
                  <span>Log Today&apos;s Check-In</span>
                </Button>
              </Link>
              <Link href="/dashboard#nearby-doctors">
                <Button variant="cyan" size="sm">
                  <MapPin className="h-4 w-4" />
                  <span>Find Nearby Doctor</span>
                </Button>
              </Link>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#C9DDF7] bg-white p-3 text-xs text-brand-deep-blue">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0D47A1]" />
            <span>{PATIENT_COMMUNICATION_NOTICE}</span>
          </div>
        </Card>

        {/* Live 4 KPI Summary */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Card surface="white" padding="md" className="border-t-4 border-t-[#0D47A1]">
            <Calendar className="h-5 w-5 text-[#0D47A1]" />
            <p className="mt-2 text-2xl font-bold text-brand-deep-blue">
              {entries.length}
            </p>
            <p className="text-xs font-semibold text-brand-muted">
              Saved Daily Records ({goodDaysCount} pain-free)
            </p>
          </Card>

          <Card surface="white" padding="md" className="border-t-4 border-t-[#F59E0B]">
            <Clock className="h-5 w-5 text-[#D97706]" />
            <p className="mt-2 text-2xl font-bold text-brand-deep-blue">
              {ongoingSymptoms.length} / {curedCount}
            </p>
            <p className="text-xs font-semibold text-brand-muted">
              Ongoing vs Cured Symptoms
            </p>
          </Card>

          <Card surface="white" padding="md" className="border-t-4 border-t-[#F5654A]">
            <Stethoscope className="h-5 w-5 text-[#DC2626]" />
            <p className="mt-2 text-2xl font-bold text-brand-deep-blue">
              {priorityCounts.high} / {priorityCounts.medium} / {priorityCounts.mild}
            </p>
            <p className="text-xs font-semibold text-brand-muted">
              Doctor Report Lines (High / Med / Mild)
            </p>
          </Card>

          <Card surface="white" padding="md" className="border-t-4 border-t-[#6366F1]">
            <Ban className="h-5 w-5 text-[#6366F1]" />
            <p className="mt-2 text-2xl font-bold text-brand-deep-blue">
              {foodAllergies.length + medAllergies.length}
            </p>
            <p className="text-xs font-semibold text-brand-muted">
              Food ({foodAllergies.length}) &amp; Medicine ({medAllergies.length}) Alerts
            </p>
          </Card>
        </div>

        {/* Time of Day Pattern + Persisting Symptoms */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Card surface="white" padding="md" className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-brand-deep-blue">
                Symptom Timing Patterns
              </h2>
              <Badge tone="blue">Daily Routine</Badge>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {WINDOW_CARDS.map((win) => {
                const Icon = win.icon;
                const count = windowCounts[win.id] ?? 0;
                return (
                  <div
                    key={win.id}
                    className="flex items-center gap-3 rounded-2xl border border-brand-border bg-brand-card-tint p-3"
                  >
                    <span
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${win.accent}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-brand-deep-blue">
                        {win.label}
                      </p>
                      <p className="text-[11px] font-semibold text-brand-muted">
                        {count} log(s)
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card surface="white" padding="md" className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-brand-deep-blue">
                Ongoing Symptom Duration Tracker
              </h2>
              <Badge tone={ongoingSymptoms.length > 0 ? 'amber' : 'green'}>
                {ongoingSymptoms.length} Active
              </Badge>
            </div>
            {ongoingSymptoms.length === 0 ? (
              <div className="rounded-xl border border-dashed border-brand-border bg-brand-card-tint p-4 text-xs text-brand-muted">
                No ongoing symptom streaks logged yet. Daily records automatically calculate how long a symptom lasts and notify your Doctor if persistent.
              </div>
            ) : (
              <div className="space-y-2">
                {ongoingSymptoms.slice(0, 5).map((item) => (
                  <div
                    key={item.symptomId}
                    className="flex items-center justify-between rounded-xl border border-brand-border bg-brand-card-tint px-3 py-2 text-xs"
                  >
                    <div>
                      <p className="font-bold text-brand-deep-blue">
                        {item.label}
                      </p>
                      <p className="text-[11px] text-brand-muted">
                        First logged {item.firstDate} • Latest {item.latestDate}
                      </p>
                    </div>
                    <Badge tone={item.daysPersisted >= 3 ? 'coral' : 'amber'}>
                      {item.daysPersisted}d
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {(foodAllergies.length > 0 || medAllergies.length > 0) ? (
          <Card surface="white" padding="md" className="space-y-2.5">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#F5654A]" />
              <h2 className="text-sm font-bold text-brand-deep-blue">
                Active Food &amp; Medicine Allergy Triggers
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {medAllergies.map((m) => (
                <Badge key={m.id} tone="coral">
                  MED: {m.medicineName} ({m.status === 'avoid_forever' ? 'Avoid Forever' : 'Review'})
                </Badge>
              ))}
              {foodAllergies.map((f) => (
                <Badge key={f.id} tone={f.status === 'avoiding' ? 'green' : 'amber'}>
                  FOOD: {f.label} ({f.status === 'avoiding' ? 'Avoiding' : 'Continuing'})
                </Badge>
              ))}
            </div>
          </Card>
        ) : null}
      </div>
    </AppShell>
  );
}
