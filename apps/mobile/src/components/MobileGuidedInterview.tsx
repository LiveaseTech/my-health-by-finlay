import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Badge } from './Badge';
import { Button } from './Button';
import { Card } from './Card';
import {
  MOBILE_COMMUNICATION_NOTICE,
  MOBILE_HUMAN_CONTEXT_CHIPS,
  ZONE_INTERVIEW,
  buildMobileCommunicationReport,
  buildMobileProblemLine,
  groupMobileLinesByPriority,
  type BodyZoneId,
  type MobileCommunicationReport,
  type MobileProblemLine,
} from '../lib/guided-body';
import { serviceScreenStyles as s } from '../theme/serviceScreenStyles';

interface MobileGuidedInterviewProps {
  activeZone: BodyZoneId | null;
  pinCount: number;
  strokeCount: number;
  onClearMarks: () => void;
  onSaveDailyRecord: (report: MobileCommunicationReport) => void;
  onSendToDoctor: (report: MobileCommunicationReport) => void;
}

export function MobileGuidedInterview({
  activeZone,
  pinCount,
  strokeCount,
  onClearMarks,
  onSaveDailyRecord,
  onSendToDoctor,
}: MobileGuidedInterviewProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [focusId, setFocusId] = useState<string>('');
  const [trigger, setTrigger] = useState<string>('');
  const [sensations, setSensations] = useState<string[]>([]);
  const [humanContextIds, setHumanContextIds] = useState<string[]>([]);
  const [patientOwnNote, setPatientOwnNote] = useState<string>('');
  const [severity, setSeverity] = useState<'mild' | 'moderate' | 'strong'>('mild');
  const [duration, setDuration] = useState<'Today' | '2-3 Days' | '1+ Week'>('Today');
  const [reportLines, setReportLines] = useState<MobileProblemLine[]>([]);
  const [reviewingReport, setReviewingReport] = useState<boolean>(false);
  const [savedFlag, setSavedFlag] = useState<boolean>(false);
  const [sentFlag, setSentFlag] = useState<boolean>(false);

  const totalMarks = pinCount + strokeCount;
  const effectiveZone: BodyZoneId = activeZone ?? 'back_spine';
  const spec = ZONE_INTERVIEW[effectiveZone];
  const currentProblemNumber = reportLines.length + 1;

  useEffect(() => {
    if (!activeZone) {
      setStep(1);
      setFocusId('');
      setTrigger('');
      setSensations([]);
      setHumanContextIds([]);
      setPatientOwnNote('');
      return;
    }
    const zoneSpec = ZONE_INTERVIEW[activeZone];
    setStep(1);
    setFocusId(zoneSpec.focusOptions[0]?.id ?? '');
    setTrigger(zoneSpec.triggers[0]);
    setSensations([]);
    setHumanContextIds([]);
    setPatientOwnNote('');
    setReviewingReport(false);
    setSavedFlag(false);
    setSentFlag(false);
  }, [activeZone]);

  function toggleSensation(id: string) {
    setSensations((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function toggleHumanContext(id: string) {
    setHumanContextIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function handleSaveCurrentLine() {
    const newLine = buildMobileProblemLine(
      {
        zoneId: effectiveZone,
        focusId: focusId || spec.focusOptions[0]?.id,
        trigger: trigger || spec.triggers[0],
        sensationIds: sensations,
        humanContextIds,
        patientOwnNote,
        severity,
        duration,
        pinCount,
        strokeCount,
      },
      reportLines.length + 1,
    );
    setReportLines((prev) => [...prev, newLine]);
    setReviewingReport(true);
    setStep(1);
    setSensations([]);
    setHumanContextIds([]);
    setPatientOwnNote('');
    onClearMarks();
  }

  function handleStartAnotherProblem() {
    setReviewingReport(false);
    setStep(1);
    setFocusId('');
    setSensations([]);
    setHumanContextIds([]);
    setPatientOwnNote('');
    onClearMarks();
  }

  const structuredReport = buildMobileCommunicationReport(reportLines);
  const priorityGroups = groupMobileLinesByPriority(structuredReport.lines);

  const priorityListSection =
    structuredReport.lines.length > 0 ? (
      <Card surface="lightBlue" style={s.cardGap}>
        <Text style={s.sectionHeading}>
          Recorded Problems by Priority ({structuredReport.lines.length})
        </Text>
        <Text style={s.mutedText}>
          Consultation Categories: {priorityGroups.specialties.join(' • ')}
        </Text>
        {(['High', 'Medium', 'Mild'] as const).map((level) => {
          const items =
            level === 'High'
              ? priorityGroups.high
              : level === 'Medium'
                ? priorityGroups.medium
                : priorityGroups.mild;
          if (items.length === 0) {
            return null;
          }
          return (
            <View key={level} style={styles.priorityBucket}>
              <Badge
                label={`${level} Priority (${items.length})`}
                tone={level === 'High' ? 'amber' : level === 'Medium' ? 'cyan' : 'green'}
              />
              {items.map((line) => (
                <View key={line.id} style={styles.lineCard}>
                  <Text style={styles.lineTitle}>
                    No. {line.lineNumber} • {line.zoneLabel} ({line.tissueLabel})
                  </Text>
                  <Text style={s.mutedText}>{line.recommendedSpecialty}</Text>
                  <Text style={s.bodyText}>
                    {line.lineSummary.replace(/^#\d+\s+/, '')}
                  </Text>
                </View>
              ))}
            </View>
          );
        })}
      </Card>
    ) : null;

  if (reviewingReport && reportLines.length > 0) {
    return (
      <>
        <Card surface="white" style={s.cardGap}>
          <View style={s.rowBetween}>
            <Badge
              label={`Problem No. ${reportLines.length} Recorded`}
              tone="green"
            />
            <Badge
              label={structuredReport.doctorRecommended ? 'Prompt Review Advised' : 'Doctor Optional'}
              tone={structuredReport.doctorRecommended ? 'amber' : 'cyan'}
            />
          </View>

          <Button
            label={`+ Yes, Add Problem No. ${reportLines.length + 1}`}
            variant="cyan"
            onPress={handleStartAnotherProblem}
          />

          <View style={styles.noticeBox}>
            <Text style={styles.noticeText}>{MOBILE_COMMUNICATION_NOTICE}</Text>
          </View>

          <Button
            label={savedFlag ? 'Saved to Daily Record (7d Editable)' : 'Save All Daily Records'}
            variant="green"
            onPress={() => {
              setSavedFlag(true);
              onSaveDailyRecord(structuredReport);
            }}
          />
          <Button
            label={
              sentFlag
                ? 'Clear Report Shared With Doctor'
                : structuredReport.doctorRecommended
                  ? 'Share All With Doctor Now'
                  : 'Share With Doctor (Optional)'
            }
            variant={structuredReport.doctorRecommended ? 'amber' : 'outline'}
            onPress={() => {
              setSentFlag(true);
              onSendToDoctor(structuredReport);
            }}
          />
        </Card>
        {priorityListSection}
      </>
    );
  }

  if (totalMarks === 0) {
    return (
      <>
        <Card surface="lightBlue" style={s.cardGap}>
          <Badge
            label={
              reportLines.length > 0
                ? `Now Mark Problem No. ${currentProblemNumber}`
                : 'One Problem at a Time'
            }
            tone="cyan"
          />
          <Text style={s.itemTitle}>
            {reportLines.length > 0
              ? `Mark Problem No. ${currentProblemNumber} on 3D Body`
              : 'Tap or Draw Problem No. 1 First'}
          </Text>
          <Text style={s.bodyText}>{MOBILE_COMMUNICATION_NOTICE}</Text>
          {reportLines.length > 0 ? (
            <Button
              label={`Done Adding — Review ${reportLines.length} Problem(s)`}
              variant="primary"
              onPress={() => setReviewingReport(true)}
            />
          ) : null}
        </Card>
        {priorityListSection}
      </>
    );
  }

  return (
    <>
      <Card surface="white" style={s.cardGap}>
        <View style={s.rowBetween}>
          <Badge label={`Problem No. ${currentProblemNumber} • ${spec.label}`} tone="cyan" />
          <Text style={styles.markCount}>Step {step} of 3</Text>
        </View>
        <Text style={s.mutedText}>{spec.recommendedSpecialty}</Text>

        {step === 1 ? (
          <View style={styles.block}>
            <Text style={s.sectionHeading}>{spec.focusQuestion}</Text>
            <View style={styles.grid}>
              {spec.focusOptions.map((opt) => {
                const active = focusId === opt.id;
                return (
                  <Pressable
                    key={opt.id}
                    onPress={() => {
                      setFocusId(opt.id);
                      setStep(2);
                    }}
                    style={[styles.choiceTile, active ? styles.activeBlue : null]}
                  >
                    <Text style={[styles.choiceTitle, active ? styles.whiteText : null]}>
                      {opt.label}
                    </Text>
                    <Text style={[styles.choiceHint, active ? styles.whiteText : null]}>
                      {opt.hint}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}

        {step === 2 ? (
          <View style={styles.block}>
            <Text style={s.sectionHeading}>{spec.triggerQuestion}</Text>
            <View style={styles.grid}>
              {spec.triggers.map((item) => {
                const active = trigger === item;
                return (
                  <Pressable
                    key={item}
                    onPress={() => {
                      setTrigger(item);
                      setStep(3);
                    }}
                    style={[styles.pill, active ? styles.activeBlue : null]}
                  >
                    <Text style={[styles.pillText, active ? styles.whiteText : null]}>{item}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Pressable onPress={() => setStep(1)} style={styles.backLink}>
              <Text style={styles.backText}>Back to Step 1</Text>
            </Pressable>
          </View>
        ) : null}

        {step === 3 ? (
          <View style={styles.block}>
            <Text style={s.sectionHeading}>How does it feel &amp; write anything optional?</Text>
            <View style={styles.grid}>
              {spec.sensations.map((sen) => {
                const active = sensations.includes(sen.id);
                return (
                  <Pressable
                    key={sen.id}
                    onPress={() => toggleSensation(sen.id)}
                    style={[
                      styles.pill,
                      active ? { backgroundColor: sen.color, borderColor: sen.color } : null,
                    ]}
                  >
                    <Text style={[styles.pillText, active ? styles.whiteText : null]}>
                      {sen.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.grid}>
              {(
                [
                  { id: 'mild', label: 'Mild', color: '#10B981' },
                  { id: 'moderate', label: 'Medium', color: '#F59E0B' },
                  { id: 'strong', label: 'High / Severe', color: '#F5654A' },
                ] as const
              ).map((opt) => (
                <Pressable
                  key={opt.id}
                  onPress={() => setSeverity(opt.id)}
                  style={[
                    styles.pill,
                    severity === opt.id ? { backgroundColor: opt.color, borderColor: opt.color } : null,
                  ]}
                >
                  <Text style={[styles.pillText, severity === opt.id ? styles.whiteText : null]}>
                    {opt.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.grid}>
              {(['Today', '2-3 Days', '1+ Week'] as const).map((d) => (
                <Pressable
                  key={d}
                  onPress={() => setDuration(d)}
                  style={[styles.pill, duration === d ? styles.activeBlue : null]}
                >
                  <Text style={[styles.pillText, duration === d ? styles.whiteText : null]}>{d}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={s.mutedText}>Gentle follow-up (Optional)</Text>
            <View style={styles.grid}>
              {MOBILE_HUMAN_CONTEXT_CHIPS.map((ctx) => {
                const active = humanContextIds.includes(ctx.id);
                return (
                  <Pressable
                    key={ctx.id}
                    onPress={() => toggleHumanContext(ctx.id)}
                    style={[
                      styles.pill,
                      active ? { backgroundColor: '#10B981', borderColor: '#10B981' } : null,
                    ]}
                  >
                    <Text style={[styles.pillText, active ? styles.whiteText : null]}>
                      {ctx.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <TextInput
              value={patientOwnNote}
              onChangeText={setPatientOwnNote}
              placeholder="Write anything else in your own words (Optional)..."
              multiline
              style={styles.noteInput}
            />

            <Button
              label={`Save as Problem No. ${currentProblemNumber}`}
              variant="primary"
              onPress={handleSaveCurrentLine}
            />
            <Pressable onPress={() => setStep(2)} style={styles.backLink}>
              <Text style={styles.backText}>Back to Step 2</Text>
            </Pressable>
          </View>
        ) : null}
      </Card>
      {priorityListSection}
    </>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: 10,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  noticeBox: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C9DDF7',
    backgroundColor: '#F4F9FF',
    padding: 10,
  },
  noticeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0D47A1',
  },
  priorityBucket: {
    gap: 8,
  },
  lineCard: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C9DDF7',
    backgroundColor: '#FFFFFF',
    padding: 10,
    gap: 4,
  },
  lineTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0D47A1',
  },
  choiceTile: {
    width: '48%',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#C9DDF7',
    backgroundColor: '#F8FBFF',
    padding: 10,
    gap: 3,
  },
  choiceTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0D47A1',
  },
  choiceHint: {
    fontSize: 11,
    color: '#4E6B94',
  },
  noteInput: {
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#C9DDF7',
    backgroundColor: '#FAFCFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 54,
    fontSize: 12,
    color: '#0D47A1',
  },
  pill: {
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#C9DDF7',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0D47A1',
  },
  activeBlue: {
    backgroundColor: '#0D47A1',
    borderColor: '#0D47A1',
  },
  whiteText: {
    color: '#FFFFFF',
  },
  markCount: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4E6B94',
  },
  backLink: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  backText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0077B6',
  },
});
