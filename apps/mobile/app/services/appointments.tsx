import { useRouter, type Href } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { StepGuideBanner } from '../../src/components/StepGuideBanner';
import { useCareState } from '../../src/context/CareStateContext';
import { serviceScreenStyles as s } from '../../src/theme/serviceScreenStyles';

const MODES = ['In-Clinic Visit', 'Video Telehealth'] as const;
const SLOTS = ['Tomorrow • 09:30 AM', 'Tomorrow • 02:15 PM', 'In 2 Days • 11:00 AM'] as const;

export default function BookAppointmentsScreen() {
  const router = useRouter();
  const { countryCode, assignedFamilyDoctor } = useCareState();
  const [visitMode, setVisitMode] = useState<string>(MODES[0]);
  const [selectedSlot, setSelectedSlot] = useState<string>(SLOTS[0]);
  const [confirmed, setConfirmed] = useState<boolean>(false);

  function handleConfirmAppointment() {
    setConfirmed(true);
  }

  return (
    <SafeAreaView style={s.safeArea} edges={['top']}>
      <ScreenHeader
        title="Book Appointments"
        subtitle={`Schedule clinic or video consultations in ${countryCode}.`}
        badgeLabel="Free Booking"
        badgeTone="green"
      />

      <ScrollView contentContainerStyle={s.content}>
        <StepGuideBanner
          heading="How to book a visit (3 easy steps)"
          currentStep={confirmed ? 3 : 2}
          steps={[
            { title: 'Pick Visit Type' },
            { title: 'Pick Time Slot' },
            { title: 'Confirm Request' },
          ]}
          whatToDoNow={
            confirmed
              ? 'Your visit request is ready below. Tap Back to Home when you are done.'
              : 'Pick In-Clinic or Video Telehealth, pick a time below, then tap Preview Appointment Request.'
          }
        />

        <Card surface="white" style={s.cardGap}>
          <Text style={s.sectionHeading}>Consultation Mode</Text>
          <View style={s.chipRow}>
            {MODES.map((mode) => {
              const active = visitMode === mode;
              return (
                <Pressable
                  key={mode}
                  accessibilityRole="button"
                  onPress={() => {
                    setVisitMode(mode);
                    setConfirmed(false);
                  }}
                  style={[s.chip, active ? s.chipActive : null]}
                >
                  <Text style={[s.chipText, active ? s.chipTextActive : null]}>
                    {mode}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={s.sectionHeading}>Select Preferred Window</Text>
          <View style={s.chipRow}>
            {SLOTS.map((slot) => {
              const active = selectedSlot === slot;
              return (
                <Pressable
                  key={slot}
                  accessibilityRole="button"
                  onPress={() => {
                    setSelectedSlot(slot);
                    setConfirmed(false);
                  }}
                  style={[s.chip, active ? s.chipActive : null]}
                >
                  <Text style={[s.chipText, active ? s.chipTextActive : null]}>
                    {slot}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={s.mutedText}>
            Clinician:{' '}
            {assignedFamilyDoctor ?? 'Next available verified partner clinician'}
          </Text>

          <Button
            label="Preview Appointment Request"
            variant="primary"
            onPress={handleConfirmAppointment}
          />
        </Card>

        {confirmed ? (
          <Card surface="lightBlue" style={s.cardGap}>
            <Badge label="All Set!" tone="green" />
            <Text style={s.itemTitle}>Done! Your visit request is saved.</Text>
            <Text style={s.bodyText}>
              Preview request staged for {visitMode} ({selectedSlot}) in{' '}
              {countryCode}. Live clinic confirmation connects with Cloud
              Firestore scheduling once Firebase keys are added.
            </Text>
            <Button
              label="Back to Home"
              variant="outline"
              onPress={() => router.replace('/(tabs)/home' as Href)}
            />
          </Card>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
