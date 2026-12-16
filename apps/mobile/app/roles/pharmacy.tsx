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

export default function MobilePharmacyRoleScreen() {
  const { mobilePrescriptions, advanceMobilePrescription } = useCareState();

  return (
    <SafeAreaView style={s.safeArea} edges={['top']}>
      <ScreenHeader
        title="Pharmacy Fulfillment Console"
        subtitle="Allergy double-check, packing & refill dispatch"
        badgeLabel="Pharmacy Dispatch"
        badgeTone="amber"
      />
      <ScrollView contentContainerStyle={s.content}>
        <StepGuideBanner
          heading="Pharmacy Queue (3 easy steps)"
          currentStep={1}
          steps={[
            { title: 'Check Allergy Shield' },
            { title: 'Pack Medicine' },
            { title: 'Dispatch Delivery' },
          ]}
          whatToDoNow="Tap the green button on Allergy-Verified prescriptions to pack and deliver."
        />

        {mobilePrescriptions.map((rx) => (
          <Card key={rx.id} surface="white" style={styles.card}>
            <View style={s.rowBetween}>
              <Text style={styles.heading}>{rx.medicineName}</Text>
              <Badge label={rx.status} tone={rx.allergyConflict ? 'amber' : 'green'} />
            </View>
            <Text style={s.mutedText}>
              Patient: {rx.patientName} ({rx.patientId}) · By {rx.doctorName}
            </Text>
            {rx.allergyConflict ? (
              <Text style={styles.conflictText}>Allergy Hold: {rx.allergyConflict}</Text>
            ) : rx.status === 'ALLERGY_VERIFIED' ? (
              <Button
                label="Start Packing"
                variant="cyan"
                onPress={() => advanceMobilePrescription(rx.id, 'PACKING')}
              />
            ) : rx.status === 'PACKING' ? (
              <Button
                label="Dispatch Delivery Rider"
                variant="green"
                onPress={() => advanceMobilePrescription(rx.id, 'OUT_FOR_DELIVERY')}
              />
            ) : rx.status === 'OUT_FOR_DELIVERY' ? (
              <Button
                label="Mark Delivered"
                variant="green"
                onPress={() => advanceMobilePrescription(rx.id, 'DELIVERED')}
              />
            ) : (
              <Text style={styles.doneText}>Delivered cleanly to patient.</Text>
            )}
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  card: { gap: 8 },
  heading: { fontSize: 15, fontWeight: '700', color: '#0D47A1', flex: 1 },
  conflictText: { fontSize: 12, fontWeight: '700', color: '#DC2626' },
  doneText: { fontSize: 12, fontWeight: '700', color: '#047857' },
});
