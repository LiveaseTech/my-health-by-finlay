import { useRouter, type Href } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { CountrySelector } from '../../src/components/CountrySelector';
import { useCareState } from '../../src/context/CareStateContext';
import { GLOBAL_COUNTRIES } from '../../src/data/globalConfig';
import { GOVERNANCE_GROUPS } from '../../src/data/servicesCatalog';
import { requestNotificationPermission } from '../../src/services/notifications';
import { mobileTheme } from '../../src/theme/theme';

export default function MoreScreen() {
  const router = useRouter();
  const { countryCode, setCountryCode } = useCareState();
  const [notifStatus, setNotifStatus] = useState<string>('Not requested');

  const selectedCountry = useMemo(
    () => GLOBAL_COUNTRIES.find((c) => c.code === countryCode) ?? GLOBAL_COUNTRIES[0],
    [countryCode],
  );

  async function handleEnableNotifications() {
    const granted = await requestNotificationPermission();
    setNotifStatus(granted ? 'Enabled' : 'Permission declined');
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Card surface="white" style={styles.card}>
          <Badge label="More & Global Settings" tone="blue" />
          <Text style={styles.title}>Global Region &amp; Safeguards</Text>
          <Text style={styles.subtitle}>
            Configure country-specific verification, local government welfare
            alerts, and platform governance transparency.
          </Text>
        </Card>

        <Card surface="white" style={styles.card}>
          <CountrySelector
            selectedCode={countryCode}
            onSelect={(country) => setCountryCode(country.code)}
          />
          <View style={styles.methodsBox}>
            <Text style={styles.methodsTitle}>
              Verification Options for {selectedCountry.name}
            </Text>
            {selectedCountry.verificationMethods.map((method) => (
              <Text key={method} style={styles.methodItem}>
                • {method}
              </Text>
            ))}
          </View>
          <Button
            label="Browse Local Gov Health Schemes"
            variant="outline"
            onPress={() => router.push('/services/schemes' as Href)}
          />
        </Card>

        <Card surface="lightBlue" style={styles.card}>
          <Text style={styles.sectionHeading}>Push Notifications</Text>
          <Text style={styles.bodyText}>Status: {notifStatus}</Text>
          <Button
            label="Enable Appointment & Reminder Alerts"
            variant="cyan"
            onPress={() => void handleEnableNotifications()}
          />
        </Card>

        <Card surface="white" style={styles.card}>
          <Text style={styles.sectionHeading}>Platform Roles &amp; Governance (15 Roles)</Text>
          <Text style={styles.bodyText}>
            Strict Role-Based Access Control separates patient records, healthcare
            partners, business admins, and engineering teams. All retention and
            encrypted company backups follow disclosed privacy consent.
          </Text>
          {GOVERNANCE_GROUPS.map((item) => (
            <View key={item.group} style={styles.methodsBox}>
              <Text style={styles.methodsTitle}>{item.group}</Text>
              <Text style={styles.methodItem}>{item.roles}</Text>
            </View>
          ))}
        </Card>

        <Card surface="white" style={styles.card}>
          <Text style={styles.sectionHeading}>Launch &amp; Security Guarantees</Text>
          <Text style={styles.bodyText}>
            • Core patient launch features are free worldwide ($0).{'\n'}
            • Sensitive tokens use hardware-backed SecureStore.{'\n'}
            • Identity verification requires an accredited provider.
          </Text>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: mobileTheme.colors.surfaceCanvas,
  },
  content: {
    padding: 16,
    paddingBottom: 28,
    gap: 14,
  },
  card: {
    gap: 10,
  },
  title: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 22,
    color: mobileTheme.colors.deepBlue,
    marginTop: 4,
  },
  subtitle: {
    fontFamily: mobileTheme.fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: mobileTheme.colors.textBody,
  },
  methodsBox: {
    backgroundColor: mobileTheme.colors.surfaceLightBlue,
    borderRadius: mobileTheme.radii.md,
    padding: 12,
    gap: 6,
  },
  methodsTitle: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 12,
    color: mobileTheme.colors.deepBlue,
  },
  methodItem: {
    fontFamily: mobileTheme.fonts.regular,
    fontSize: 12,
    color: mobileTheme.colors.textBody,
  },
  sectionHeading: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 15,
    color: mobileTheme.colors.deepBlue,
  },
  bodyText: {
    fontFamily: mobileTheme.fonts.regular,
    fontSize: 12,
    lineHeight: 19,
    color: mobileTheme.colors.textBody,
  },
});
