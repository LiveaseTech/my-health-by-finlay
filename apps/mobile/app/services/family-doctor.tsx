import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { StepGuideBanner } from '../../src/components/StepGuideBanner';
import { useCareState } from '../../src/context/CareStateContext';
import { DIRECTORY_PROVIDERS_PREVIEW } from '../../src/data/servicesCatalog';
import { serviceScreenStyles as s } from '../../src/theme/serviceScreenStyles';

interface MobileNearbyDoctor {
  id: string;
  name: string;
  specialty: 'all' | 'GP' | 'Gut' | 'Heart' | 'Psychologist' | 'Bone';
  specialtyLabel: string;
  clinic: string;
  distanceKm: number;
  availableNow: boolean;
  nextSlot: string;
}

const NEARBY_SAMPLE_DOCTORS: MobileNearbyDoctor[] = [
  {
    id: 'm-doc-1',
    name: 'Dr. Priya Nair',
    specialty: 'GP',
    specialtyLabel: 'Family GP & Primary Care',
    clinic: 'Finlay Care Clinic Central',
    distanceKm: 1.4,
    availableNow: true,
    nextSlot: 'Available in 15 mins',
  },
  {
    id: 'm-doc-2',
    name: 'Dr. Omar Al-Mansoor',
    specialty: 'Gut',
    specialtyLabel: 'Stomach & Digestive Specialist',
    clinic: 'Metro Digestive Centre',
    distanceKm: 2.8,
    availableNow: true,
    nextSlot: 'Available Now (Video / Clinic)',
  },
  {
    id: 'm-doc-3',
    name: 'Dr. Lukas Weber',
    specialty: 'Heart',
    specialtyLabel: 'Heart & Chest Assessment',
    clinic: 'Heart & Lung Pavilion',
    distanceKm: 4.1,
    availableNow: false,
    nextSlot: 'Today 3:30 PM',
  },
  {
    id: 'm-doc-4',
    name: 'Dr. Meera Subramanian',
    specialty: 'Psychologist',
    specialtyLabel: 'Clinical Psychologist',
    clinic: 'Calm Mind Counseling Hub',
    distanceKm: 3.2,
    availableNow: false,
    nextSlot: 'Today 5:00 PM (Video)',
  },
  {
    id: 'm-doc-5',
    name: 'Dr. Elena Morales',
    specialty: 'Bone',
    specialtyLabel: 'Bone, Back & Joint Care',
    clinic: 'Active Spine & Joint Clinic',
    distanceKm: 5.6,
    availableNow: true,
    nextSlot: 'Available in 25 mins',
  },
];

const SPECIALTY_CHIPS: Array<MobileNearbyDoctor['specialty']> = [
  'all',
  'GP',
  'Gut',
  'Heart',
  'Bone',
  'Psychologist',
];

export default function FamilyDoctorSosScreen() {
  const router = useRouter();
  const {
    assignedFamilyDoctor,
    assignFamilyDoctor,
    sosSentAt,
    triggerEmergencySos,
  } = useCareState();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [specialty, setSpecialty] =
    useState<MobileNearbyDoctor['specialty']>('all');
  const [availableOnly, setAvailableOnly] = useState<boolean>(false);

  const filteredNearby = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return NEARBY_SAMPLE_DOCTORS.filter((doc) => {
      if (specialty !== 'all' && doc.specialty !== specialty) {
        return false;
      }
      if (availableOnly && !doc.availableNow) {
        return false;
      }
      if (q.length > 0) {
        const hay = `${doc.name} ${doc.specialtyLabel} ${doc.clinic}`.toLowerCase();
        if (!hay.includes(q)) {
          return false;
        }
      }
      return true;
    }).sort((a, b) => a.distanceKm - b.distanceKm);
  }, [searchQuery, specialty, availableOnly]);

  return (
    <SafeAreaView style={s.safeArea} edges={['top']}>
      <ScreenHeader
        title="Nearby Doctors & Family SOS"
        subtitle="Search nearby available doctors by specialty and distance, or link your Family Doctor."
        badgeLabel={assignedFamilyDoctor ? 'Doctor Assigned' : 'Search Nearby'}
        badgeTone={assignedFamilyDoctor ? 'green' : 'cyan'}
      />

      <ScrollView contentContainerStyle={s.content}>
        <StepGuideBanner
          heading="Find & Link Your Doctor (3 Easy Steps)"
          currentStep={sosSentAt ? 3 : assignedFamilyDoctor ? 3 : 1}
          steps={[
            { title: 'Search Nearby' },
            { title: 'Link Doctor' },
            { title: 'Ready for SOS' },
          ]}
          whatToDoNow={
            assignedFamilyDoctor
              ? `${assignedFamilyDoctor} is assigned. Tap Emergency Assistance or search another nearby specialist below.`
              : 'Search by area or specialty below and tap Assign / Request Visit.'
          }
        />

        {/* Nearby Available Doctors Finder */}
        <Card surface="white" style={s.cardGap}>
          <View style={s.rowBetween}>
            <Text style={s.sectionHeading}>Search Nearby Available Doctors</Text>
            <Badge label="Preview Directory" tone="cyan" />
          </View>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search clinic, area, or doctor name..."
            placeholderTextColor="#6B7280"
            style={localStyles.searchInput}
          />
          <View style={localStyles.chipWrap}>
            {SPECIALTY_CHIPS.map((chip) => {
              const active = specialty === chip;
              return (
                <Pressable
                  key={chip}
                  onPress={() => setSpecialty(chip)}
                  style={[
                    localStyles.chip,
                    active ? localStyles.chipActiveBlue : null,
                  ]}
                >
                  <Text
                    style={[
                      localStyles.chipText,
                      active ? localStyles.chipTextActive : null,
                    ]}
                  >
                    {chip === 'all' ? 'All Doctors' : chip}
                  </Text>
                </Pressable>
              );
            })}
            <Pressable
              onPress={() => setAvailableOnly((prev) => !prev)}
              style={[
                localStyles.chip,
                availableOnly ? localStyles.chipActiveGreen : null,
              ]}
            >
              <Text
                style={[
                  localStyles.chipText,
                  availableOnly ? localStyles.chipTextActive : null,
                ]}
              >
                Available Now
              </Text>
            </Pressable>
          </View>

          {filteredNearby.map((doc) => (
            <View key={doc.id} style={localStyles.doctorCard}>
              <View style={s.rowBetween}>
                <Text style={s.itemTitle}>{doc.name}</Text>
                <Badge
                  label={`${doc.distanceKm} km`}
                  tone={doc.availableNow ? 'green' : 'amber'}
                />
              </View>
              <Text style={s.mutedText}>
                {doc.specialtyLabel} • {doc.clinic}
              </Text>
              <View style={localStyles.slotRow}>
                <MaterialCommunityIcons
                  name="clock-outline"
                  size={14}
                  color={doc.availableNow ? '#0F7A4D' : '#9A5B00'}
                />
                <Text style={localStyles.slotText}>{doc.nextSlot}</Text>
              </View>
              <Button
                label={
                  assignedFamilyDoctor === doc.name
                    ? `Selected: ${doc.name}`
                    : `Select & Assign ${doc.name}`
                }
                variant={assignedFamilyDoctor === doc.name ? 'green' : 'outline'}
                onPress={() => assignFamilyDoctor(doc.name)}
              />
            </View>
          ))}
        </Card>

        <Card surface="lightBlue" style={s.cardGap}>
          <Text style={s.sectionHeading}>Assigned Family Doctor</Text>
          <Text style={s.bodyText}>
            {assignedFamilyDoctor
              ? `${assignedFamilyDoctor} is linked as your primary Family Doctor for refills and urgent alerts.`
              : 'You have not assigned a Family Doctor yet. Pick any doctor above or below.'}
          </Text>
          {DIRECTORY_PROVIDERS_PREVIEW.slice(0, 2).map((doc) => (
            <View key={doc.id} style={s.cardGap}>
              <Button
                label={`Assign ${doc.name}`}
                variant="outline"
                onPress={() => assignFamilyDoctor(doc.name)}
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
          {sosSentAt ? (
            <Text style={s.bodyText}>
              Done! Your alert preview ({sosSentAt}) is logged so your linked
              doctor and carers see your urgent request.
            </Text>
          ) : null}
          <Button
            label="Back to Home"
            variant="outline"
            onPress={() => router.replace('/(tabs)/home' as Href)}
          />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const localStyles = StyleSheet.create({
  searchInput: {
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#C9DDF7',
    backgroundColor: '#FAFCFF',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: '#0D47A1',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#C9DDF7',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  chipActiveBlue: {
    borderColor: '#0D47A1',
    backgroundColor: '#0D47A1',
  },
  chipActiveGreen: {
    borderColor: '#10B981',
    backgroundColor: '#10B981',
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0D47A1',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  doctorCard: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#C9DDF7',
    backgroundColor: '#F7FBFF',
    padding: 12,
    gap: 6,
  },
  slotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  slotText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0D47A1',
  },
});
