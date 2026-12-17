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
        title="Mobility Partner Queue"
        subtitle="Scheduled medical rides, wheelchair cars & care escorts"
        badgeLabel="Partner Demo"
        badgeTone="cyan"
      />
      <ScrollView contentContainerStyle={s.content}>
        <Card surface="white" style={styles.disclaimerCard}>
          <Text style={styles.disclaimerText}>
            This app does not dispatch an ambulance. Contact local emergency services directly.
          </Text>
        </Card>

        <StepGuideBanner
          heading="Partner Queue (3 easy steps)"
          currentStep={1}
          steps={[
            { title: 'Review Queue' },
            { title: 'Go En Route' },
            { title: 'Mark Arrived' },
          ]}
          whatToDoNow="Review scheduled partner transport demo requests below and update ride status."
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
                label={
                  job.priority === 'EMERGENCY_SOS'
                    ? 'Accept Scheduled Transport (Demo)'
                    : 'Accept & Go En Route (Demo)'
                }
                variant="primary"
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
  disclaimerCard: {
    borderColor: '#FCA5A5',
    backgroundColor: '#FEF2F2',
  },
  disclaimerText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#991B1B',
  },
  heading: { fontSize: 15, fontWeight: '700', color: '#0D47A1', flex: 1 },
  doneText: { fontSize: 12, fontWeight: '700', color: '#047857' },
});
