import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import {
  ErrorGuidanceModal,
  type MobileErrorSolution,
} from '../../src/components/ErrorGuidanceModal';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { StepGuideBanner } from '../../src/components/StepGuideBanner';
import { useCareState } from '../../src/context/CareStateContext';
import { MOBILITY_OPTIONS, type MobilityOption } from '../../src/data/servicesCatalog';
import { serviceScreenStyles as s } from '../../src/theme/serviceScreenStyles';
import { mobileTheme } from '../../src/theme/theme';

export default function MobilityVendorsScreen() {
  const router = useRouter();
  const { countryCode, assignedFamilyDoctor } = useCareState();
  const [selectedType, setSelectedType] =
    useState<MobilityOption['id']>('ambulance');
  const [pickupAddress, setPickupAddress] = useState<string>('');
  const [destination, setDestination] = useState<string>('');
  const [requestLogged, setRequestLogged] = useState<boolean>(false);
  const [errorSolution, setErrorSolution] =
    useState<MobileErrorSolution | null>(null);

  function handleMobilitySubmit() {
    if (!pickupAddress.trim() && !destination.trim()) {
      setErrorSolution({
        title: 'Add a pickup or hospital address first',
        whatHappened:
          'Both the pickup address and destination boxes are empty.',
        whyItHappened:
          'Drivers and Helpful-Hands escorts need to know where to pick you up and where to take you.',
        steps: [
          'Type your home or street in the "Pickup location" box.',
          'Type your clinic or hospital name in the "Destination" box.',
          'Tap "Preview Mobility Request" again (or tap "Use Current Location" below).',
        ],
      });
      return;
    }
    setRequestLogged(true);
  }

  return (
    <SafeAreaView style={s.safeArea} edges={['top']}>
      <ScreenHeader
        title="Mobility & Helpful Hands"
        subtitle={`Book verified ambulance, wheelchair medical cars, or helpful-hands care escorts in ${countryCode}.`}
        badgeLabel="Partner Network"
        badgeTone="amber"
      />

      <ScrollView contentContainerStyle={s.content}>
        <StepGuideBanner
          heading="How to request a ride or care escort (3 easy steps)"
          currentStep={requestLogged ? 3 : pickupAddress.trim() ? 2 : 1}
          steps={[
            { title: 'Pick Service' },
            { title: 'Enter Locations' },
            { title: 'Send Request' },
          ]}
          whatToDoNow={
            requestLogged
              ? 'Your transport preview is logged. Check the summary card below or return home.'
              : 'Pick Ambulance, Wheelchair Car, or Helpful-Hands below, enter pickup and destination, then tap Preview Mobility Request.'
          }
        />

        <Text style={s.sectionHeading}>Choose Transport or Care Escort</Text>

        {MOBILITY_OPTIONS.map((option) => {
          const active = option.id === selectedType;
          return (
            <Pressable
              key={option.id}
              accessibilityRole="button"
              onPress={() => {
                setSelectedType(option.id);
                setRequestLogged(false);
              }}
            >
              <Card
                surface={active ? 'lightBlue' : 'white'}
                style={s.cardGap}
              >
                <View style={s.rowBetween}>
                  <MaterialCommunityIcons
                    name={option.icon}
                    size={24}
                    color={mobileTheme.colors.deepBlue}
                  />
                  <Badge
                    label={active ? 'Selected' : option.badge}
                    tone={active ? 'blue' : 'cyan'}
                  />
                </View>
                <Text style={s.itemTitle}>{option.title}</Text>
                <Text style={s.bodyText}>{option.subtitle}</Text>
              </Card>
            </Pressable>
          );
        })}

        <Card surface="white" style={s.cardGap}>
          <Text style={s.sectionHeading}>Trip &amp; Assistance Details</Text>
          <TextInput
            value={pickupAddress}
            onChangeText={(text) => {
              setPickupAddress(text);
              setRequestLogged(false);
            }}
            placeholder="Pickup location or home address"
            placeholderTextColor={mobileTheme.colors.textMuted}
            style={s.input}
          />
          <TextInput
            value={destination}
            onChangeText={(text) => {
              setDestination(text);
              setRequestLogged(false);
            }}
            placeholder="Hospital, clinic, or pharmacy destination"
            placeholderTextColor={mobileTheme.colors.textMuted}
            style={s.input}
          />
          <Text style={s.mutedText}>
            {assignedFamilyDoctor
              ? `Active dispatch updates can notify ${assignedFamilyDoctor}.`
              : 'Optional: Assign a Family Doctor so urgent trips alert your doctor automatically.'}
          </Text>
          <Button
            label={
              requestLogged
                ? 'Mobility Dispatch Preview Logged'
                : 'Preview Mobility Request'
            }
            variant="primary"
            onPress={handleMobilitySubmit}
          />
        </Card>

        {requestLogged ? (
          <Card surface="lightBlue" style={s.cardGap}>
            <Badge label="All Set!" tone="green" />
            <Text style={s.itemTitle}>Done! Dispatch details saved</Text>
            <Text style={s.bodyText}>
              Service: {selectedType} ({countryCode}){'\n'}
              Pickup: {pickupAddress.trim() || 'Current Mobile Location'}{'\n'}
              Destination: {destination.trim() || 'Nearest Partner Hospital'}
            </Text>
            <Button
              label="Back to Home"
              variant="outline"
              onPress={() => router.replace('/(tabs)/home' as Href)}
            />
          </Card>
        ) : null}
      </ScrollView>

      <ErrorGuidanceModal
        visible={errorSolution !== null}
        solution={errorSolution}
        onClose={() => setErrorSolution(null)}
        onRetry={() => setRequestLogged(true)}
        retryLabel="Use Current Location & Continue"
        onGoHome={() => router.replace('/(tabs)/home' as Href)}
      />
    </SafeAreaView>
  );
}
