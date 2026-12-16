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

export default function MobileMobilityRoleScreen() {
  const { mobileMobilityJobs, advanceMobileMobilityJob } = useCareState();

  return (
    <SafeAreaView style={s.safeArea} edges={['top']}>
      <ScreenHeader
        title="Mobility & SOS Dispatch"
        subtitle="Silent SOS ambulances, wheelchair cars & care escorts"
        badgeLabel="SOS & Fleet"
        badgeTone="amber"
      />
      <ScrollView contentContainerStyle={s.content}>
        <StepGuideBanner
          heading="Mobility Dispatch (3 easy steps)"
          currentStep={1}
          steps={[
            { title: 'Check Silent SOS' },
            { title: 'Dispatch Unit' },
            { title: 'Mark Arrived' },
          ]}
          whatToDoNow="Respond to urgent Silent SOS alerts first, then advance scheduled wheelchair rides."
        />

        {mobileMobilityJobs.map((job) => (
          <Card key={job.id} surface="white" style={styles.card}>
            <View style={s.rowBetween}>
              <Text style={styles.heading}>
                {job.serviceType} · {job.patientName}
              </Text>
              <Badge
                label={job.status}
                tone={job.priority === 'EMERGENCY_SOS' ? 'amber' : 'cyan'}
              />
            </View>
            <Text style={s.mutedText}>
              {job.pickupSummary} → {job.destinationSummary}
            </Text>
            {job.status === 'SOS_ALERT' || job.status === 'REQUESTED' ? (
              <Button
                label={job.priority === 'EMERGENCY_SOS' ? 'Dispatch Ambulance Now' : 'Accept & Go En Route'}
                variant={job.priority === 'EMERGENCY_SOS' ? 'amber' : 'primary'}
                onPress={() => advanceMobileMobilityJob(job.id, 'EN_ROUTE')}
              />
            ) : job.status === 'EN_ROUTE' ? (
              <Button
                label="Mark Arrived at Location"
                variant="cyan"
                onPress={() => advanceMobileMobilityJob(job.id, 'ARRIVED')}
              />
            ) : job.status === 'ARRIVED' ? (
              <Button
                label="Complete Trip"
                variant="green"
                onPress={() => advanceMobileMobilityJob(job.id, 'COMPLETED')}
              />
            ) : (
              <Text style={styles.doneText}>Trip completed &amp; logged.</Text>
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
  doneText: { fontSize: 12, fontWeight: '700', color: '#047857' },
});
