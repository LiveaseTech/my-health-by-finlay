'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  ClipboardList,
  Clock,
  Copy,
  Printer,
  Stethoscope,
  Trash2,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import type { ProblemPriority } from '@/lib/care-loop';
import {
  PATIENT_COMMUNICATION_NOTICE,
  groupProblemLinesByPriority,
  type ProblemReportLine,
} from '@/lib/guided-assessment';
import { useI18n } from '@/lib/i18n';
import { mapRecommendedSpecialtyToId } from '@/lib/nearby-doctors';

interface PriorityProblemListCardProps {
  lines: ProblemReportLine[];
  onRemoveLine?: (lineId: string) => void;
}

const PRIORITY_STYLE: Record<
  ProblemPriority,
  {
    title: string;
    border: string;
    bg: string;
    badgeTone: 'coral' | 'amber' | 'green';
  }
> = {
  High: {
    title: 'High Priority Concerns (Consider Prompt Doctor Consultation)',
    border: 'border-[#DC2626]',
    bg: 'bg-[#FFF5F5]',
    badgeTone: 'coral',
  },
  Medium: {
    title: 'Medium Priority Concerns (Monitor or Schedule Specialist Visit)',
    border: 'border-[#F59E0B]',
    bg: 'bg-[#FFFBEB]',
    badgeTone: 'amber',
  },
  Mild: {
    title: 'Mild Priority Concerns (Daily Tracking & Self-Care)',
    border: 'border-[#10B981]',
    bg: 'bg-[#ECFDF5]/60',
    badgeTone: 'green',
  },
};

export function PriorityProblemListCard({
  lines,
  onRemoveLine,
}: PriorityProblemListCardProps) {
  const { t } = useI18n();
  const [copied, setCopied] = useState<boolean>(false);

  if (lines.length === 0) {
    return null;
  }

  const grouped = groupProblemLinesByPriority(lines);
  const buckets: Array<{ key: ProblemPriority; items: ProblemReportLine[] }> = [
    { key: 'High', items: grouped.high },
    { key: 'Medium', items: grouped.medium },
    { key: 'Mild', items: grouped.mild },
  ];

  async function handleCopySummary() {
    const text = [
      'MY HEALTH BY FINLAY — CLEAR LINE-BY-LINE COMMUNICATION REPORT',
      PATIENT_COMMUNICATION_NOTICE,
      '',
      ...lines.map(
        (l) =>
          `No. ${l.lineNumber} [${l.priorityLevel} Priority | ${l.recommendedSpecialty}]: ${l.zoneLabel} (${l.layerLabel}) — Trigger: ${l.triggerLabel} — Feeling: ${l.sensationLabels.join(', ')} — ${l.severity} (${l.duration})${l.patientOwnNote ? ` — Patient Note: "${l.patientOwnNote}"` : ''}`,
      ),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard unavailability in non-HTTPS contexts
    }
  }

  return (
    <Card
      surface="white"
      padding="md"
      className="space-y-4 border-t-4 border-t-[#0D47A1]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ClipboardList className="h-5 w-5 text-[#0D47A1]" />
          <h2 className="text-base font-bold text-brand-deep-blue">
            Recorded Problems by Priority ({lines.length})
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {grouped.high.length > 0 ? (
            <Badge tone="coral">{grouped.high.length} High</Badge>
          ) : null}
          {grouped.medium.length > 0 ? (
            <Badge tone="amber">{grouped.medium.length} Medium</Badge>
          ) : null}
          {grouped.mild.length > 0 ? (
            <Badge tone="green">{grouped.mild.length} Mild</Badge>
          ) : null}
          <Button variant="outline" size="sm" onClick={() => void handleCopySummary()}>
            {copied ? <Check className="h-3.5 w-3.5 text-[#10B981]" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy Summary'}</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => typeof window !== 'undefined' && window.print()}
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print</span>
          </Button>
        </div>
      </div>

      {/* Clickable 1-tap Jump to Matching Nearby Specialist Doctors */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#C9DDF7] bg-[#F4F9FF] p-3 text-xs text-brand-deep-blue">
        <Stethoscope className="h-4 w-4 shrink-0 text-[#0D47A1]" />
        <span className="font-bold">
          {grouped.specialties.length > 1
            ? 'Different Doctor Consultations May Help (Click to Find Nearby):'
            : 'Find Matching Specialist Nearby:'}
        </span>
        {grouped.specialties.map((spec) => {
          const specId = mapRecommendedSpecialtyToId(spec);
          return (
            <Link
              key={spec}
              href={`/dashboard?specialty=${specId}#nearby-doctors`}
              className="rounded-full border border-[#0D47A1] bg-white px-2.5 py-1 text-[11px] font-bold text-[#0D47A1] transition hover:bg-[#0D47A1] hover:text-white"
            >
              Find {spec} →
            </Link>
          );
        })}
      </div>

      <div className="space-y-3">
        {buckets
          .filter((b) => b.items.length > 0)
          .map((bucket) => {
            const meta = PRIORITY_STYLE[bucket.key];
            return (
              <div
                key={bucket.key}
                className={`space-y-2 rounded-2xl border-2 p-3 ${meta.border} ${meta.bg}`}
              >
                <div className="flex items-center gap-2">
                  {bucket.key === 'High' ? (
                    <AlertTriangle className="h-4 w-4 text-[#DC2626]" />
                  ) : (
                    <Clock className="h-4 w-4 text-[#0D47A1]" />
                  )}
                  <p className="text-xs font-bold text-brand-deep-blue">
                    {meta.title}
                  </p>
                </div>

                <div className="space-y-2">
                  {bucket.items.map((line) => (
                    <div
                      key={line.id}
                      className="flex items-start justify-between gap-2 rounded-xl border border-brand-border bg-white p-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex h-5 items-center rounded-full bg-[#0D47A1] px-2 text-[10px] font-bold text-white">
                            No. {line.lineNumber}
                          </span>
                          <strong className="text-brand-deep-blue">
                            {line.zoneLabel} — {line.layerLabel}
                          </strong>
                          <Badge tone={meta.badgeTone}>
                            {line.priorityLevel === 'High'
                              ? t('highPriority')
                              : line.priorityLevel === 'Medium'
                                ? t('mediumPriority')
                                : t('mildPriority')}
                          </Badge>
                          <Link
                            href={`/dashboard?specialty=${mapRecommendedSpecialtyToId(line.recommendedSpecialty)}#nearby-doctors`}
                            className="rounded-full bg-[#EEF2FF] px-2.5 py-0.5 text-[10px] font-bold text-[#4338CA] hover:bg-[#E0E7FF]"
                          >
                            {line.recommendedSpecialty}
                          </Link>
                        </div>
                        <p className="text-[11px] text-brand-body">
                          Trigger: <strong>{line.triggerLabel}</strong> • Feeling:{' '}
                          <strong>{line.sensationLabels.join(', ')}</strong> •{' '}
                          {line.severity} ({line.duration})
                        </p>
                        {line.humanContextLabels.length > 0 ? (
                          <p className="text-[11px] text-[#0F7A4D]">
                            Context: {line.humanContextLabels.join(' • ')}
                          </p>
                        ) : null}
                        {line.patientOwnNote ? (
                          <p className="rounded-lg bg-[#F8FBFF] px-2.5 py-1 text-[11px] text-brand-deep-blue">
                            Patient Wrote: &ldquo;{line.patientOwnNote}&rdquo;
                          </p>
                        ) : null}
                      </div>
                      {onRemoveLine ? (
                        <button
                          type="button"
                          aria-label={`Remove problem ${line.lineNumber}`}
                          onClick={() => onRemoveLine(line.id)}
                          className="rounded-lg p-1.5 text-[#B8321B] hover:bg-[#FFEBE8]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
      </div>
    </Card>
  );
}
