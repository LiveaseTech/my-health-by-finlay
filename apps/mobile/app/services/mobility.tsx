import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { useCareState } from '../../src/context/CareStateContext';
import { MOBILITY_OPTIONS, type MobilityOption } from '../../src/data/servicesCatalog';
import { apiPost } from '../../src/services/apiClient';
import { serviceScreenStyles as s } from '../../src/theme/serviceScreenStyles';
import { mobileTheme } from '../../src/theme/theme';

export default function MobilityVendorsScreen() {
  const { countryCode, assignedFamilyDoctor } = useCareState();
  const [selectedType, setSelectedType] =
    useState<MobilityOption['id']>('ambulance');
  const [pickupAddress, setPickupAddress] = useState<string>('');
  const [destination, setDestination] = useState<string>('');
  const [requestLogged, setRequestLogged] = useState<boolean>(false);

  function handleMobilitySubmit() {
    setRequestLogged(true);
    const serviceTypeMap: Record<MobilityOption['id'], string> = {
      ambulance: 'AMBULANCE',
      'wheelchair-car': 'WHEELCHAIR_CAR',
      'helpful-hands': 'HELPFUL_HANDS',
    };
    void apiPost('/care-network/mobility/requests', {
      serviceType: serviceTypeMap[selectedType],
      countryCode,
      pickupSummary: pickupAddress.trim() || 'Current Mobile Location (Preview)',
      destinationSummary: destination.trim() || 'Nearest Partner Hospital',
      notifyFamilyDoctor: Boolean(assignedFamilyDoctor),
    });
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
      </ScrollView>
    </SafeAreaView>
  );
}
