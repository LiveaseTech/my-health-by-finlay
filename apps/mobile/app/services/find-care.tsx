import { useRouter, type Href } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { useCareState } from '../../src/context/CareStateContext';
import { DIRECTORY_PROVIDERS_PREVIEW } from '../../src/data/servicesCatalog';
import { serviceScreenStyles as s } from '../../src/theme/serviceScreenStyles';
import { mobileTheme } from '../../src/theme/theme';

export default function FindCareScreen() {
  const router = useRouter();
  const { countryCode, assignedFamilyDoctor, assignFamilyDoctor } = useCareState();
  const [query, setQuery] = useState<string>('');

  const providers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DIRECTORY_PROVIDERS_PREVIEW.filter((provider) => {
      if (!q) {
        return true;
      }
      return (
        provider.name.toLowerCase().includes(q) ||
        provider.specialty.toLowerCase().includes(q)
      );
    });
  }, [query]);

  return (
    <SafeAreaView style={s.safeArea} edges={['top']}>
      <ScreenHeader
        title="Find a Doctor or Hospital"
        subtitle={`Search accredited clinicians and clinics for ${countryCode}.`}
        badgeLabel="Directory Preview"
        badgeTone="cyan"
      />

      <ScrollView contentContainerStyle={s.content}>
        <Card surface="white" style={s.cardGap}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search specialty, hospital, or GP..."
            placeholderTextColor={mobileTheme.colors.textMuted}
            style={s.input}
          />
          <Text style={s.mutedText}>
            Verified partner profiles appear here as clinicians onboard per
            country in Phase 3/4.
          </Text>
        </Card>

        {providers.map((provider) => {
          const isAssigned = assignedFamilyDoctor === provider.name;
          return (
            <Card key={provider.id} surface="white" style={s.cardGap}>
              <View style={s.rowBetween}>
                <Badge label={provider.consultationMode} tone="blue" />
                <Badge
                  label={isAssigned ? 'Family Doctor' : provider.countryCode}
                  tone={isAssigned ? 'green' : 'cyan'}
                />
              </View>
              <Text style={s.itemTitle}>{provider.name}</Text>
              <Text style={s.bodyText}>{provider.specialty}</Text>
              <Text style={s.mutedText}>Languages: {provider.languages}</Text>
              <Button
                label={isAssigned ? 'Assigned as Family Doctor' : 'Assign as Family Doctor'}
                variant={isAssigned ? 'green' : 'outline'}
                onPress={() => assignFamilyDoctor(provider.name)}
              />
              <Button
                label="Book Consultation"
                variant="primary"
                onPress={() => router.push('/services/appointments' as Href)}
              />
            </Card>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
