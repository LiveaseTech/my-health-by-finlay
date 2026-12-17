import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { StepGuideBanner } from '../../src/components/StepGuideBanner';
import { useCareState } from '../../src/context/CareStateContext';
import { promptBiometricUnlock } from '../../src/services/biometricAuth';
import { serviceScreenStyles as s } from '../../src/theme/serviceScreenStyles';

const CARE_PATIENTS = [
  { id: 'FIN-PT-1042', name: 'Sabarish Nair (Self)', gapDays: 0 },
  { id: 'FIN-PT-2089', name: 'Lakshmi Nair (Mother, 66y)', gapDays: 7 },
];

export default function MobileCaregiverRoleScreen() {
  const {
    mobilePrescriptions,
    advanceMobilePrescription,
    triggerMobileSosDispatch,
    manualSosDemoState,
  } = useCareState();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [confirmedMethod, setConfirmedMethod] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const patient = CARE_PATIENTS[selectedIdx] ?? CARE_PATIENTS[0];

  async function handleConfirm(method: 'Face ID' | 'Fingerprint' | 'OTP') {
    if (method === 'OTP') {
      setConfirmedMethod('OTP');
      setNotice(`Verified ${patient.name} consent via SMS OTP.`);
      return;
    }
    const res = await promptBiometricUnlock(
      `Confirm ${method} patient consent for ${patient.name}`,
    );
    setNotice(res.message);
    if (res.ok) {
      setConfirmedMethod(method);
    }
  }

  return (
    <SafeAreaView style={s.safeArea} edges={['top']}>
      <ScreenHeader
        title="Caregiver Multi-Patient Hub"
        subtitle="Switch patient safely, confirm consent, or use manual SOS demo"
        badgeLabel="Family Caregiver"
        badgeTone="blue"
      />
      <ScrollView contentContainerStyle={s.content}>
        <StepGuideBanner
          heading="Caregiver Hub (3 easy steps)"
          currentStep={confirmedMethod ? 2 : 1}
          steps={[
            { title: 'Select Patient' },
            { title: 'Face / Finger / OTP' },
            { title: 'Refill or Manual SOS' },
          ]}
          whatToDoNow="Tap the family member you are helping, confirm their consent, or use manual emergency tools below."
        />

        <Card surface="white" style={styles.card}>
          <Text style={styles.heading}>Switch Active Patient (No Mix-Ups)</Text>
          <View style={styles.row}>
            {CARE_PATIENTS.map((p, idx) => {
              const active = idx === selectedIdx;
              return (
                <Pressable
                  key={p.id}
                  onPress={() => {
                    setSelectedIdx(idx);
                    setConfirmedMethod(null);
                  }}
                  style={[styles.pill, active ? styles.pillActive : null]}
                >
                  <Text style={[styles.pillText, active ? styles.pillTextActive : null]}>
                    {p.name}
                  </Text>
                  <Text style={[styles.subText, active ? styles.pillTextActive : null]}>
                    {p.gapDays >= 7 ? 'No log for 7+ days (check in manually)' : 'Logged Today'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        <Card surface="lightBlue" style={styles.card}>
          <Text style={styles.heading}>Patient Consent Check ({patient.id})</Text>
          <View style={styles.row}>
            {(['Face ID', 'Fingerprint', 'OTP'] as const).map((method) => (
              <Pressable
                key={method}
                onPress={() => void handleConfirm(method)}
                style={[
                  styles.pill,
                  confirmedMethod === method ? styles.pillGreen : null,
                ]}
              >
                <MaterialCommunityIcons
                  name={
                    method === 'Face ID'
                      ? 'face-recognition'
                      : method === 'Fingerprint'
                        ? 'fingerprint'
                        : 'message-lock-outline'
                  }
                  size={18}
                  color={confirmedMethod === method ? '#FFFFFF' : '#0D47A1'}
                />
                <Text
                  style={[
                    styles.pillText,
                    confirmedMethod === method ? styles.pillTextActive : null,
                  ]}
                >
                  {method}
                </Text>
              </Pressable>
            ))}
          </View>
          {notice ? <Text style={s.mutedText}>{notice}</Text> : null}
        </Card>

        <Card surface="white" style={styles.card}>
          <Text style={styles.heading}>Refill Approvals &amp; Medicines</Text>
          {mobilePrescriptions.map((rx) => (
            <View key={rx.id} style={styles.itemBox}>
              <View style={s.rowBetween}>
                <Text style={styles.pillText}>{rx.medicineName}</Text>
                <Badge label={rx.status} tone="green" />
              </View>
              {rx.status === 'PRESCRIBED' ? (
                <Button
                  label="Approve Refill Now"
                  variant="green"
                  onPress={() => advanceMobilePrescription(rx.id, 'ALLERGY_VERIFIED')}
                />
              ) : null}
            </View>
          ))}
        </Card>

        <Card surface="white" style={styles.card}>
          <Text style={styles.heading}>Manual Emergency Request (Local Demo)</Text>
          <Button
            label={
              manualSosDemoState
                ? `Manual SOS Demo Active (${manualSosDemoState.initiatedAt}) — Session Only`
                : 'Trigger Manual SOS Demo (Session Only)'
            }
            variant="amber"
            onPress={() => {
              triggerMobileSosDispatch(patient.name);
              setNotice(
                `Manual SOS demonstration triggered for ${patient.name} (in-memory only — not persisted locally). Not sent externally in this local preview.`,
              );
            }}
          />
          <View style={styles.row}>
            <View style={[styles.stateChip, manualSosDemoState ? styles.stateChipOk : null]}>
              <Text style={styles.stateChipText}>1. Initiated</Text>
            </View>
            <View style={[styles.stateChip, manualSosDemoState ? styles.stateChipDemo : null]}>
              <Text style={styles.stateChipText}>2. Demo Only (Not Saved)</Text>
            </View>
            <View style={[styles.stateChip, styles.stateChipWarn]}>
              <Text style={styles.stateChipText}>3. Not Sent</Text>
            </View>
            <View style={styles.stateChip}>
              <Text style={styles.stateChipText}>4. Unverified</Text>
            </View>
            <View style={[styles.stateChip, styles.stateChipCall]}>
              <Text style={styles.stateChipText}>5. Call EMS</Text>
            </View>
          </View>
          <Text style={s.mutedText}>
            Not sent externally in this local preview. Notification delivery is unverified until connected to an external provider.
          </Text>
          <View style={styles.disclaimerBox}>
            <Text style={styles.disclaimerText}>
              This app does not dispatch an ambulance. Contact local emergency services directly.
            </Text>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  card: { gap: 10 },
  heading: { fontSize: 15, fontWeight: '700', color: '#0D47A1' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#C9DDF7',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  pillActive: { backgroundColor: '#0D47A1', borderColor: '#0D47A1' },
  pillGreen: { backgroundColor: '#10B981', borderColor: '#10B981' },
  pillText: { fontSize: 13, fontWeight: '700', color: '#0D47A1' },
  pillTextActive: { color: '#FFFFFF' },
  subText: { fontSize: 11, color: '#64748B' },
  itemBox: {
    gap: 8,
    padding: 10,
    borderRadius: 12,
    backgroundColor: '#F8FBFF',
    borderWidth: 1,
    borderColor: '#C9DDF7',
  },
  stateChip: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#C9DDF7',
    backgroundColor: '#FAFCFF',
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  stateChipOk: { backgroundColor: '#ECFDF3', borderColor: '#86EFAC' },
  stateChipDemo: { backgroundColor: '#E0F7FE', borderColor: '#7DD3FC' },
  stateChipWarn: { backgroundColor: '#FFF8E6', borderColor: '#FCD34D' },
  stateChipCall: { backgroundColor: '#FEF2F2', borderColor: '#FCA5A5' },
  stateChipText: { fontSize: 10, fontWeight: '700', color: '#073B8C' },
  disclaimerBox: {
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#F87171',
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  disclaimerText: { fontSize: 11, fontWeight: '700', color: '#991B1B' },
});
