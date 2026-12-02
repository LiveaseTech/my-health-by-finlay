import { useRouter, type Href } from 'expo-router';
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { useCareState } from '../../src/context/CareStateContext';
import { DIRECTORY_PROVIDERS_PREVIEW } from '../../src/data/servicesCatalog';
import { apiPost } from '../../src/services/apiClient';
import { serviceScreenStyles as s } from '../../src/theme/serviceScreenStyles';

export default function FamilyDoctorSosScreen() {
  const router = useRouter();
  const {
    countryCode,
    assignedFamilyDoctor,
    assignFamilyDoctor,
    sosSentAt,
    triggerEmergencySos,
  } = useCareState();

  function handleAssignDoctor(name: string, specialty: string) {
    assignFamilyDoctor(name);
    void apiPost('/care-network/family-doctor', {
      clinicianName: name,
      specialty,
      countryCode,
    });
  }

  return (
    <SafeAreaView style={s.safeArea} edges={['top']}>
      <ScreenHeader
        title="Family Doctor & Emergency SOS"
        subtitle="Assign a dedicated Family Doctor for continuous care, prescription alerts, and urgent emergency assistance."
        badgeLabel={assignedFamilyDoctor ? 'Doctor Assigned' : 'No Doctor Yet'}
        badgeTone={assignedFamilyDoctor ? 'green' : 'amber'}
      />

      <ScrollView contentContainerStyle={s.content}>
        <Card surface="lightBlue" style={s.cardGap}>
          <Text style={s.sectionHeading}>Assigned Family Doctor</Text>
          <Text style={s.bodyText}>
            {assignedFamilyDoctor
              ? `${assignedFamilyDoctor} is linked as your primary Family Doctor for refills and urgent alerts.`
              : 'You have not assigned a Family Doctor yet. Select a verified partner doctor below or in Find Care.'}
          </Text>
          {DIRECTORY_PROVIDERS_PREVIEW.slice(0, 2).map((doc) => (
            <View key={doc.id} style={s.cardGap}>
              <Button
                label={`Assign ${doc.name}`}
                variant="outline"
                onPress={() => handleAssignDoctor(doc.name, doc.specialty)}
              />
            </View>
          ))}
        </Card>

        <Card surface="white" style={s.cardGap}>
          <View style={s.rowBetween}>
            <Badge label="Emergency Assistance" tone="amber" />
            {sosSentAt ? <Badge label={`Alert Logged ${sosSentAt}`} tone="green" /> : null}
          </View>
          <Text style={s.itemTitle}>Urgent Family Doctor &amp; Carer Alert</Text>
          <Text style={s.bodyText}>
            Notifies your assigned Family Doctor and authorized Family Carers
            with your active location &amp; allergy summary, and links straight to
            ambulance dispatch.
          </Text>
          <Button
            label="Trigger Emergency Assistance Preview"
            variant="amber"
            onPress={triggerEmergencySos}
          />
          <Button
            label="Request Ambulance or Accessible Ride"
            variant="primary"
            onPress={() => router.push('/services/mobility' as Href)}
          />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
