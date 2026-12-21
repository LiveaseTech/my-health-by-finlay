import { useRouter, type Href } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { CountrySelector } from '../../src/components/CountrySelector';
import {
  useCareState,
  type MobileWorkspaceRole,
} from '../../src/context/CareStateContext';
import { GLOBAL_COUNTRIES } from '../../src/data/globalConfig';
import { GOVERNANCE_GROUPS } from '../../src/data/servicesCatalog';
import { getStrings, MOBILE_LOCALES } from '../../src/i18n/translations';
import {
  getBiometricCapability,
  loadBiometricEnabled,
  promptBiometricUnlock,
  saveBiometricEnabled,
  type BiometricCapability,
} from '../../src/services/biometricAuth';
import { getMobileFirebaseReadinessNote } from '../../src/services/firestoreMobileService';
import { requestNotificationPermission } from '../../src/services/notifications';
import { mobileTheme } from '../../src/theme/theme';

export default function MoreScreen() {
  const router = useRouter();
  const {
    locale,
    setLocale,
    countryCode,
    setCountryCode,
    biometricLockEnabled,
    setBiometricLockEnabled,
    signedInProviderLabel,
    activeRole,
    setActiveRole,
  } = useCareState();
  const strings = getStrings(locale);
  const [notifStatus, setNotifStatus] = useState<string>('Not requested');
  const [bioCapability, setBioCapability] = useState<BiometricCapability>({
    available: false,
    enrolled: false,
    label: 'Face ID / Fingerprint',
  });
  const [bioMessage, setBioMessage] = useState<string | null>(null);
  const firebaseReadiness = getMobileFirebaseReadinessNote();

  useEffect(() => {
    void getBiometricCapability().then(setBioCapability);
    void loadBiometricEnabled().then((enabled) => {
      if (enabled) {
        setBiometricLockEnabled(true);
      }
    });
  }, [setBiometricLockEnabled]);

  const selectedCountry = useMemo(
    () => GLOBAL_COUNTRIES.find((c) => c.code === countryCode) ?? GLOBAL_COUNTRIES[0],
    [countryCode],
  );

  async function handleEnableNotifications() {
    const granted = await requestNotificationPermission();
    setNotifStatus(granted ? 'Enabled' : 'Permission declined');
  }

  async function handleToggleBiometric() {
    if (biometricLockEnabled) {
      await saveBiometricEnabled(false);
      setBiometricLockEnabled(false);
      setBioMessage('Quick biometric unlock turned off. You can still sign in with Google, Apple, or Phone OTP.');
      return;
    }
    const res = await promptBiometricUnlock(
      'Confirm Face ID or Fingerprint to enable 1-tap passwordless unlock',
    );
    setBioMessage(res.message);
    if (res.ok) {
      await saveBiometricEnabled(true);
      setBiometricLockEnabled(true);
    }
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
          <Text style={styles.sectionHeading}>{strings.languageLabel}</Text>
          <View style={styles.langRow}>
            {MOBILE_LOCALES.map((item) => {
              const active = locale === item.id;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  onPress={() => setLocale(item.id)}
                  style={[styles.langPill, active ? styles.langPillActive : null]}
                >
                  <Text
                    style={[
                      styles.langPillText,
                      active ? styles.langPillTextActive : null,
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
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
          <Text style={styles.sectionHeading}>Face ID / Fingerprint Quick Unlock</Text>
          <Text style={styles.bodyText}>
            Device sensor: {bioCapability.label} (
            {bioCapability.available && bioCapability.enrolled
              ? 'Enrolled & ready'
              : 'Not enrolled yet on this simulator'}
            )
            {signedInProviderLabel ? ` · Active method: ${signedInProviderLabel}` : ''}
          </Text>
          <Button
            label={
              biometricLockEnabled
                ? `Disable ${bioCapability.label} Unlock`
                : `Enable ${bioCapability.label} Unlock`
            }
            variant={biometricLockEnabled ? 'outline' : 'primary'}
            onPress={() => void handleToggleBiometric()}
          />
          {bioMessage ? <Text style={styles.bodyText}>{bioMessage}</Text> : null}
        </Card>

        <Card surface="white" style={styles.card}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={styles.sectionHeading}>Cloud Firestore Connection</Text>
            <Badge
              label={firebaseReadiness.label}
              tone={firebaseReadiness.connected ? 'green' : 'amber'}
            />
          </View>
          <Text style={styles.bodyText}>{firebaseReadiness.detail}</Text>
        </Card>

        <Card surface="white" style={styles.card}>
          <Text style={styles.sectionHeading}>Switch Workspace Role</Text>
          <Text style={styles.bodyText}>
            Open your Patient, Caregiver, Doctor, Pharmacy, Mobility, or Wellness screen.
          </Text>
          <View style={styles.langRow}>
            {(
              [
                { role: 'PATIENT', label: 'Patient', route: '/(tabs)/home' },
                { role: 'FAMILY_CARER', label: 'Caregiver', route: '/roles/caregiver' },
                { role: 'CLINICIAN', label: 'Doctor / Asst', route: '/roles/clinician' },
                { role: 'PHARMACY_VENDOR', label: 'Pharmacy', route: '/roles/pharmacy' },
                { role: 'MOBILITY_VENDOR', label: 'Mobility', route: '/roles/mobility' },
                { role: 'WELLNESS_PROVIDER', label: 'Wellness', route: '/roles/wellness' },
              ] as Array<{ role: MobileWorkspaceRole; label: string; route: string }>
            ).map((opt) => {
              const selected = activeRole === opt.role;
              return (
                <Pressable
                  key={opt.role}
                  onPress={() => {
                    setActiveRole(opt.role);
                    router.push(opt.route as Href);
                  }}
                  style={[styles.langPill, selected ? styles.langPillActive : null]}
                >
                  <Text
                    style={[
                      styles.langPillText,
                      selected ? styles.langPillTextActive : null,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        <Card surface="white" style={styles.card}>
          <Text style={styles.sectionHeading}>Platform Roles &amp; Governance (17 Roles)</Text>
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
  langRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  langPill: {
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#C9DDF7',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  langPillActive: {
    backgroundColor: '#0D47A1',
    borderColor: '#0D47A1',
  },
  langPillText: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 12,
    color: '#0D47A1',
  },
  langPillTextActive: {
    color: '#FFFFFF',
  },
});
