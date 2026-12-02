import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { Alert, Linking, ScrollView, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { CountrySelector } from '../../src/components/CountrySelector';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { useCareState } from '../../src/context/CareStateContext';
import { VERIFIED_GOVERNMENT_SCHEMES } from '../../src/data/servicesCatalog';
import { requestNotificationPermission } from '../../src/services/notifications';
import { serviceScreenStyles as s } from '../../src/theme/serviceScreenStyles';
import { mobileTheme } from '../../src/theme/theme';

export default function GovernmentSchemesScreen() {
  const {
    countryCode,
    setCountryCode,
    schemeAlertsEnabled,
    setSchemeAlertsEnabled,
  } = useCareState();

  const matchingSchemes = useMemo(
    () => VERIFIED_GOVERNMENT_SCHEMES.filter((item) => item.countryCode === countryCode),
    [countryCode],
  );

  async function handleToggleAlerts(nextValue: boolean) {
    if (nextValue) {
      await requestNotificationPermission();
    }
    setSchemeAlertsEnabled(nextValue);
  }

  function handleJoinOfficialPortal(url: string, domain: string) {
    Alert.alert(
      'Open Official Government Portal',
      `You are leaving My Health by Finlay to visit accredited domain (${domain}).`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Open Portal',
          onPress: () => {
            void Linking.openURL(url);
          },
        },
      ],
    );
  }

  return (
    <SafeAreaView style={s.safeArea} edges={['top']}>
      <ScreenHeader
        title="Gov Health & Welfare Schemes"
        subtitle="Discover official national & local public welfare programs for your country and apply safely."
        badgeLabel="100% Free Access"
        badgeTone="green"
      />

      <ScrollView contentContainerStyle={s.content}>
        <Card surface="white" style={s.cardGap}>
          <CountrySelector
            selectedCode={countryCode}
            onSelect={(country) => setCountryCode(country.code)}
          />
          <View style={s.rowBetween}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={s.itemTitle}>New Scheme Push Alerts</Text>
              <Text style={s.mutedText}>
                Notify me when verified government welfare enrollment opens.
              </Text>
            </View>
            <Switch
              value={schemeAlertsEnabled}
              onValueChange={(val) => void handleToggleAlerts(val)}
              trackColor={{
                false: mobileTheme.colors.borderLightBlue,
                true: mobileTheme.colors.vibrantGreen,
              }}
            />
          </View>
        </Card>

        <Card surface="lightBlue" style={s.cardGap}>
          <View style={s.rowBetween}>
            <MaterialCommunityIcons
              name="shield-check-outline"
              size={22}
              color={mobileTheme.colors.deepBlue}
            />
            <Badge label="Official-Source Guardrail" tone="blue" />
          </View>
          <Text style={s.bodyText}>
            Automated online discovery scans public government portals, but new
            schemes enter a compliance verification queue before publishing here.
            Only verified official government URLs are shown.
          </Text>
        </Card>

        {matchingSchemes.map((scheme) => (
          <Card key={scheme.id} surface="white" style={s.cardGap}>
            <View style={s.rowBetween}>
              <Badge label={scheme.verificationStatus} tone="green" />
              <Badge label={scheme.officialDomain} tone="cyan" />
            </View>
            <Text style={s.itemTitle}>{scheme.schemeName}</Text>
            <Text style={s.mutedText}>{scheme.regionLabel}</Text>
            <Text style={s.bodyText}>
              Eligibility: {scheme.eligibilitySummary}
            </Text>
            <Text style={s.bodyText}>Benefits: {scheme.benefitsSummary}</Text>
            <Text style={s.mutedText}>Window: {scheme.enrollmentWindow}</Text>
            <Button
              label="Join / Apply on Official Portal"
              variant="primary"
              onPress={() =>
                handleJoinOfficialPortal(scheme.officialSourceUrl, scheme.officialDomain)
              }
            />
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
