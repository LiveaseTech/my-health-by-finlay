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
    manualSosDemoState,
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
            { title: 'Manual SOS Guide' },
          ]}
          whatToDoNow={
            assignedFamilyDoctor
              ? `${assignedFamilyDoctor} is assigned. Use Manual SOS Demo below or search another nearby specialist.`
              : 'Search by area or specialty below and tap Select & Assign.'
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
            <Badge label="Manual SOS Demo" tone="amber" />
            {manualSosDemoState ? (
              <Badge label={`Session Only ${manualSosDemoState.initiatedAt}`} tone="cyan" />
            ) : sosSentAt ? (
              <Badge label={`Session Only ${sosSentAt}`} tone="cyan" />
            ) : null}
          </View>
          <Text style={s.itemTitle}>User-Triggered SOS &amp; Direct Call Guide</Text>
          <Text style={s.bodyText}>
            Demonstrates initiating a manual SOS with your assigned Family Doctor reference.
            In-memory session only — not persisted locally, not sent externally in this local preview.
          </Text>
          <View style={localStyles.chipWrap}>
            <View style={[localStyles.statePill, sosSentAt ? localStyles.stateOk : null]}>
              <Text style={localStyles.stateText}>1. Initiated</Text>
            </View>
            <View style={[localStyles.statePill, sosSentAt ? localStyles.stateDemo : null]}>
              <Text style={localStyles.stateText}>2. Demo Only (Not Saved)</Text>
            </View>
            <View style={[localStyles.statePill, localStyles.stateWarn]}>
              <Text style={localStyles.stateText}>3. Not Sent</Text>
            </View>
            <View style={localStyles.statePill}>
              <Text style={localStyles.stateText}>4. Unverified</Text>
            </View>
            <View style={[localStyles.statePill, localStyles.stateCall]}>
              <Text style={localStyles.stateText}>5. Call EMS</Text>
            </View>
          </View>
          <Button
            label="Trigger Manual SOS Demo (Session Only)"
            variant="amber"
            onPress={triggerEmergencySos}
          />
          <Button
            label="Preview Scheduled Ride or Care Escort"
            variant="primary"
            onPress={() => router.push('/services/mobility' as Href)}
          />
          {sosSentAt ? (
            <Text style={s.bodyText}>
              Manual SOS demonstration triggered ({sosSentAt}) in memory only — not persisted locally.
              Not sent externally in this local preview.
            </Text>
          ) : null}
          <View style={localStyles.disclaimerBox}>
            <Text style={localStyles.disclaimerText}>
              This app does not dispatch an ambulance. Contact local emergency services directly.
            </Text>
          </View>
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
  statePill: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#C9DDF7',
    backgroundColor: '#FAFCFF',
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  stateOk: { backgroundColor: '#ECFDF3', borderColor: '#86EFAC' },
  stateDemo: { backgroundColor: '#E0F7FE', borderColor: '#7DD3FC' },
  stateWarn: { backgroundColor: '#FFF8E6', borderColor: '#FCD34D' },
  stateCall: { backgroundColor: '#FEF2F2', borderColor: '#FCA5A5' },
  stateText: { fontSize: 10, fontWeight: '700', color: '#073B8C' },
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
