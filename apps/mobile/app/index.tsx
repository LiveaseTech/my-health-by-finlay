import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '../src/components/Badge';
import { BrandLogo } from '../src/components/BrandLogo';
import { Button } from '../src/components/Button';
import { Card } from '../src/components/Card';
import { CountrySelector } from '../src/components/CountrySelector';
import { useCareState } from '../src/context/CareStateContext';
import { GLOBAL_COUNTRIES } from '../src/data/globalConfig';
import { getStrings } from '../src/i18n/translations';
import { mobileTheme } from '../src/theme/theme';

const VALUES = ['Trust', 'Care', 'Global Access', 'Together', 'Wellness'];

export default function OnboardingScreen() {
  const router = useRouter();
  const strings = getStrings('en');
  const { countryCode, setCountryCode } = useCareState();

  const selectedCountry = useMemo(
    () => GLOBAL_COUNTRIES.find((c) => c.code === countryCode) ?? GLOBAL_COUNTRIES[0],
    [countryCode],
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <Badge label={strings.freeLaunchBadge} tone="green" />
        </View>

        <View style={styles.heroCenter}>
          <BrandLogo variant="stacked" scale={1.05} />
          <Text style={styles.tagline}>{strings.tagline}</Text>
          <Text style={styles.subtitle}>{strings.welcomeSubtitle}</Text>
        </View>

        <View style={styles.valuesRow}>
          {VALUES.map((val) => (
            <Badge key={val} label={val} tone="cyan" />
          ))}
        </View>

        <Card surface="white" style={styles.setupCard}>
          <Text style={styles.cardHeading}>Global Region &amp; Verification</Text>
          <Text style={styles.cardSubtext}>
            Select your country to preview accredited identity verification options.
          </Text>

          <View style={styles.selectorGap}>
            <CountrySelector
              selectedCode={countryCode}
              onSelect={(country) => setCountryCode(country.code)}
            />
          </View>

          <View style={styles.methodsBox}>
            <Text style={styles.methodsTitle}>
              Supported Methods ({selectedCountry.code})
            </Text>
            {selectedCountry.verificationMethods.map((method) => (
              <View key={method} style={styles.methodRow}>
                <View style={styles.methodDot} />
                <Text style={styles.methodText}>{method}</Text>
              </View>
            ))}
            <Text style={styles.unverifiedNote}>
              Status: Unverified — verification requires an accredited provider.
            </Text>
          </View>
        </Card>

        <View style={styles.ctaSection}>
          <Button
            label={strings.getStarted}
            variant="primary"
            onPress={() => router.replace('/(tabs)/home')}
          />
          <Text style={styles.freeNotice}>
            All launch features are free worldwide. No subscription or payment required.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: mobileTheme.colors.surfaceCanvas,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 36,
    gap: 20,
  },
  topRow: {
    alignItems: 'flex-end',
  },
  heroCenter: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  tagline: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 26,
    color: mobileTheme.colors.deepBlue,
    textAlign: 'center',
    marginTop: 6,
  },
  subtitle: {
    fontFamily: mobileTheme.fonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: mobileTheme.colors.textBody,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
  valuesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  setupCard: {
    gap: 12,
  },
  cardHeading: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 17,
    color: mobileTheme.colors.deepBlue,
  },
  cardSubtext: {
    fontFamily: mobileTheme.fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: mobileTheme.colors.textMuted,
  },
  selectorGap: {
    marginTop: 4,
  },
  methodsBox: {
    backgroundColor: mobileTheme.colors.surfaceLightBlue,
    borderRadius: mobileTheme.radii.md,
    padding: 14,
    gap: 8,
  },
  methodsTitle: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 12,
    color: mobileTheme.colors.deepBlue,
    textTransform: 'uppercase',
  },
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  methodDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.electricCyan,
  },
  methodText: {
    fontFamily: mobileTheme.fonts.semibold,
    fontSize: 13,
    color: mobileTheme.colors.textBody,
  },
  unverifiedNote: {
    fontFamily: mobileTheme.fonts.regular,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
    marginTop: 4,
  },
  ctaSection: {
    gap: 10,
  },
  freeNotice: {
    fontFamily: mobileTheme.fonts.regular,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    textAlign: 'center',
  },
});
