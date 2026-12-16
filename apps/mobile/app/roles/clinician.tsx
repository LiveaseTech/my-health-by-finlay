import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { StepGuideBanner } from '../../src/components/StepGuideBanner';
import { useCareState } from '../../src/context/CareStateContext';
import { serviceScreenStyles as s } from '../../src/theme/serviceScreenStyles';

const ALLERGY_BLOCK_LIST = ['penicillin', 'amoxicillin', 'aspirin', 'sulfa'];

export default function MobileClinicianRoleScreen() {
  const { mobilePrescriptions, issueMobilePrescription } = useCareState();
  const [tab, setTab] = useState<'doctor' | 'assistant'>('doctor');
  const [rxInput, setRxInput] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const allergyConflict = ALLERGY_BLOCK_LIST.find((w) =>
    rxInput.toLowerCase().includes(w),
  );

  function handleIssueRx() {
    if (!rxInput.trim()) {
      return;
    }
    issueMobilePrescription({
      patientName: 'Sabarish Nair',
      medicineName: rxInput.trim(),
      courseDays: 7,
      allergyConflict: allergyConflict
        ? `Matches recorded allergy (${allergyConflict})`
        : undefined,
    });
    setFeedback(`Sent ${rxInput.trim()} directly to Pharmacy fulfillment queue.`);
    setRxInput('');
  }

  return (
    <SafeAreaView style={s.safeArea} edges={['top']}>
      <ScreenHeader
        title="Doctor & Assistant Console"
        subtitle="Line-by-line review, allergy check & recovery follow-ups"
        badgeLabel="Clinical Portal"
        badgeTone="cyan"
      />
      <ScrollView contentContainerStyle={s.content}>
        <StepGuideBanner
          heading="Doctor & Assistant (3 easy steps)"
          currentStep={tab === 'doctor' ? 1 : 2}
          steps={[
            { title: 'Review Lines' },
            { title: 'Prescribe Safely' },
            { title: 'Course Follow-Up' },
          ]}
          whatToDoNow="Review patient problems line by line, check allergy warnings, and send safe prescriptions to Pharmacy."
        />

        <View style={styles.tabRow}>
          <Pressable
            onPress={() => setTab('doctor')}
            style={[styles.tabBtn, tab === 'doctor' ? styles.tabActive : null]}
          >
            <Text style={[styles.tabText, tab === 'doctor' ? styles.tabTextActive : null]}>
              Doctor E-Prescribe
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setTab('assistant')}
            style={[styles.tabBtn, tab === 'assistant' ? styles.tabActive : null]}
          >
            <Text style={[styles.tabText, tab === 'assistant' ? styles.tabTextActive : null]}>
              Assistant Follow-Up
            </Text>
          </Pressable>
        </View>

        {tab === 'doctor' ? (
          <Card surface="white" style={styles.card}>
            <Badge label="Patient Problem No. 1 · High Priority" tone="amber" />
            <Text style={styles.heading}>Upper Stomach Burning After Meals (3 Days)</Text>
            <Text style={s.mutedText}>
              Recorded Allergies: Penicillin / Amoxicillin. Avoid allergen classes.
            </Text>
            <TextInput
              value={rxInput}
              onChangeText={setRxInput}
              placeholder="Write medicine & dosage (e.g. Omeprazole 20mg)"
              style={styles.input}
            />
            {allergyConflict ? (
              <Text style={styles.alertText}>
                ALLERGY WARNING: Matches patient allergy ({allergyConflict})!
              </Text>
            ) : null}
            <Button
              label="Send Safe E-Prescription to Pharmacy"
              variant="green"
              onPress={handleIssueRx}
            />
            {feedback ? <Text style={s.mutedText}>{feedback}</Text> : null}
          </Card>
        ) : (
          <Card surface="lightBlue" style={styles.card}>
            <Text style={styles.heading}>Post-Course Recovery Follow-Ups</Text>
            {mobilePrescriptions.map((rx) => (
              <View key={rx.id} style={styles.itemBox}>
                <Text style={styles.tabText}>{rx.medicineName}</Text>
                <Text style={s.mutedText}>
                  {rx.patientName} ({rx.patientId}) · Status: {rx.status}
                </Text>
                <Button
                  label="Send Course Recovery Check-In"
                  variant="cyan"
                  onPress={() =>
                    setFeedback(`Recovery check prompt sent to ${rx.patientName}.`)
                  }
                />
              </View>
            ))}
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tabRow: { flexDirection: 'row', gap: 8 },
  tabBtn: {
    flex: 1,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#C9DDF7',
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    alignItems: 'center',
  },
  tabActive: { backgroundColor: '#0D47A1', borderColor: '#0D47A1' },
  tabText: { fontSize: 13, fontWeight: '700', color: '#0D47A1' },
  tabTextActive: { color: '#FFFFFF' },
  card: { gap: 10 },
  heading: { fontSize: 15, fontWeight: '700', color: '#0D47A1' },
  input: {
    borderWidth: 1.5,
    borderColor: '#C9DDF7',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    fontSize: 13,
  },
  alertText: { fontSize: 12, fontWeight: '700', color: '#DC2626' },
  itemBox: {
    gap: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#C9DDF7',
  },
});
