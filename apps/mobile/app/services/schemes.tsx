import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Linking, ScrollView, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { CountrySelector } from '../../src/components/CountrySelector';
import {
  ErrorGuidanceModal,
  type MobileErrorSolution,
} from '../../src/components/ErrorGuidanceModal';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { StepGuideBanner } from '../../src/components/StepGuideBanner';
import { useCareState } from '../../src/context/CareStateContext';
import { type VerifiedGovScheme } from '../../src/data/servicesCatalog';
import { fetchVerifiedMobileSchemes } from '../../src/services/firestoreMobileService';
import { requestNotificationPermission } from '../../src/services/notifications';
import { serviceScreenStyles as s } from '../../src/theme/serviceScreenStyles';
import { mobileTheme } from '../../src/theme/theme';

export default function GovernmentSchemesScreen() {
  const router = useRouter();
  const {
    countryCode,
    setCountryCode,
    schemeAlertsEnabled,
    setSchemeAlertsEnabled,
  } = useCareState();
  const [schemes, setSchemes] = useState<VerifiedGovScheme[]>([]);
  const [sourceType, setSourceType] = useState<'firestore' | 'offline-fallback'>('offline-fallback');
  const [helperNote, setHelperNote] = useState<string>('Checking verified schemes...');
  const [loadingSchemes, setLoadingSchemes] = useState<boolean>(true);
  const [errorSolution, setErrorSolution] =
    useState<MobileErrorSolution | null>(null);

  async function refreshSchemes() {
    setLoadingSchemes(true);
    const result = await fetchVerifiedMobileSchemes(countryCode);
    setSchemes(result.schemes);
    setSourceType(result.source);
    setHelperNote(result.helperNote);
    setLoadingSchemes(false);
  }

  useEffect(() => {
    let active = true;
    async function loadSchemes() {
      setLoadingSchemes(true);
      const result = await fetchVerifiedMobileSchemes(countryCode);
      if (active) {
        setSchemes(result.schemes);
        setSourceType(result.source);
        setHelperNote(result.helperNote);
        setLoadingSchemes(false);
      }
    }
    void loadSchemes();
    return () => {
      active = false;
    };
  }, [countryCode]);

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
            void Linking.openURL(url).catch(() => {
              setErrorSolution({
                title: 'Could not open government website',
                whatHappened: `Your phone could not open ${domain} automatically.`,
                whyItHappened:
                  'No web browser app was available, or your internet connection was offline.',
                steps: [
                  'Make sure Wi-Fi or mobile data is turned on.',
                  `Open Chrome or Safari on your phone and type ${url}.`,
                  'Tap Try Again after checking your internet.',
                ],
              });
            });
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
        <StepGuideBanner
          heading="How to check free government help (3 easy steps)"
          currentStep={schemeAlertsEnabled ? 3 : 2}
          steps={[
            { title: 'Pick Country' },
            { title: 'Turn On Alerts' },
            { title: 'Tap Join / Apply' },
          ]}
          whatToDoNow={
            schemeAlertsEnabled
              ? 'Alerts are ready. Tap "Join / Apply on Official Portal" on a card below to visit the real government site.'
              : 'Pick your country below, optionally turn on free alerts, and tap a scheme card to apply.'
          }
        />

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
            <Badge
              label={
                loadingSchemes
                  ? 'Loading...'
                  : sourceType === 'firestore'
                    ? 'Live Cloud Firestore'
                    : 'Offline Verified List'
              }
              tone={sourceType === 'firestore' ? 'green' : 'blue'}
            />
          </View>
          <Text style={s.bodyText}>{helperNote}</Text>
          <Text style={s.mutedText}>
            Only verified HTTPS official government links are ever shown here.
          </Text>
          {sourceType === 'offline-fallback' ? (
            <Button
              label="Why am I seeing offline list? (See Steps)"
              variant="outline"
              onPress={() =>
                setErrorSolution({
                  title: 'Live cloud updates are not connected yet',
                  whatHappened: helperNote,
                  whyItHappened:
                    'Either Firebase keys are not added in apps/mobile/.env yet, or your phone is offline.',
                  steps: [
                    'You can still tap any verified government card below right now — all links are built-in.',
                    'If you want live updates, check your internet connection and tap Try Again.',
                    'Developers can add EXPO_PUBLIC_FIREBASE_* keys in apps/mobile/.env.',
                  ],
                })
              }
            />
          ) : null}
        </Card>

        {schemes.map((scheme) => (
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

        <Card surface="tint" style={s.cardGap}>
          <Text style={s.sectionHeading}>Finished checking schemes?</Text>
          <Text style={s.bodyText}>
            You can return to your main dashboard anytime to explore medicines, doctors, or family tools.
          </Text>
          <Button
            label="Back to Home"
            variant="outline"
            onPress={() => router.replace('/(tabs)/home' as Href)}
          />
        </Card>
      </ScrollView>

      <ErrorGuidanceModal
        visible={errorSolution !== null}
        solution={errorSolution}
        onClose={() => setErrorSolution(null)}
        onRetry={() => void refreshSchemes()}
        onGoHome={() => router.replace('/(tabs)/home' as Href)}
      />
    </SafeAreaView>
  );
}
