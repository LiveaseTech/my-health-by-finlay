import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { StepGuideBanner } from '../../src/components/StepGuideBanner';
import { useCareState } from '../../src/context/CareStateContext';
import { serviceScreenStyles as s } from '../../src/theme/serviceScreenStyles';

export default function MobileWellnessRoleScreen() {
  const { mobileWellnessReferrals, advanceMobileWellnessReferral } = useCareState();

  return (
    <SafeAreaView style={s.safeArea} edges={['top']}>
      <ScreenHeader
        title="Psychologist & Wellness Clinic"
        subtitle="Holistic care referrals with safe Medical Doctor escalation"
        badgeLabel="Holistic Care"
        badgeTone="green"
      />
      <ScrollView contentContainerStyle={s.content}>
        <StepGuideBanner
          heading="Wellness Clinic (3 easy steps)"
          currentStep={1}
          steps={[
            { title: 'Review Referral' },
            { title: 'Book or Complete' },
            { title: 'Escalate Red Flags' },
          ]}
          whatToDoNow="Tap Book Session or Complete, or escalate back to a Medical Doctor if symptoms worsen."
        />

        {mobileWellnessReferrals.map((ref) => (
          <Card key={ref.id} surface="white" style={styles.card}>
            <View style={s.rowBetween}>
              <Text style={styles.heading}>
                {ref.category} · {ref.patientName}
              </Text>
              <Badge label={ref.status} tone="green" />
            </View>
            <Text style={s.mutedText}>{ref.reasonSummary}</Text>
            <View style={styles.btnStack}>
              <Button
                label="Book Guided Session"
                variant="cyan"
                onPress={() => advanceMobileWellnessReferral(ref.id, 'SCHEDULED')}
              />
              <Button
                label="Mark Session Completed"
                variant="green"
                onPress={() => advanceMobileWellnessReferral(ref.id, 'COMPLETED')}
              />
              <Button
                label="Escalate Back to Medical Doctor"
                variant="amber"
                onPress={() =>
                  advanceMobileWellnessReferral(ref.id, 'ESCALATED_TO_DOCTOR')
                }
              />
            </View>
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  card: { gap: 10 },
  heading: { fontSize: 15, fontWeight: '700', color: '#0D47A1', flex: 1 },
  btnStack: { gap: 8 },
});
