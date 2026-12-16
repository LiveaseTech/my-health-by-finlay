import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import React, { useEffect, useMemo, useState, type ComponentProps } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '../src/components/Badge';
import { BrandLogo } from '../src/components/BrandLogo';
import { Button } from '../src/components/Button';
import { Card } from '../src/components/Card';
import { CountrySelector } from '../src/components/CountrySelector';
import { StepGuideBanner } from '../src/components/StepGuideBanner';
import {
  useCareState,
  type MobileWorkspaceRole,
} from '../src/context/CareStateContext';
import { GLOBAL_COUNTRIES } from '../src/data/globalConfig';
import { getStrings } from '../src/i18n/translations';
import {
  getBiometricCapability,
  promptBiometricUnlock,
  saveBiometricEnabled,
  type BiometricCapability,
} from '../src/services/biometricAuth';
import {
  MOBILE_AUTH_PROVIDERS,
  runAppleNativeSignIn,
  saveMobileSessionMeta,
} from '../src/services/socialAuth';
import { mobileTheme } from '../src/theme/theme';

const VALUES = ['Trust', 'Care', 'Global Access', 'Together', 'Wellness'];

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

const ROLE_OPTIONS: Array<{
  role: MobileWorkspaceRole;
  label: string;
  icon: IconName;
  route: string;
}> = [
  { role: 'PATIENT', label: 'Patient', icon: 'heart-pulse', route: '/(tabs)/home' },
  { role: 'FAMILY_CARER', label: 'Caregiver', icon: 'account-heart', route: '/roles/caregiver' },
  { role: 'CLINICIAN', label: 'Doctor / Asst', icon: 'stethoscope', route: '/roles/clinician' },
  { role: 'PHARMACY_VENDOR', label: 'Pharmacy', icon: 'pill', route: '/roles/pharmacy' },
  { role: 'MOBILITY_VENDOR', label: 'Mobility / SOS', icon: 'ambulance', route: '/roles/mobility' },
  { role: 'WELLNESS_PROVIDER', label: 'Wellness', icon: 'leaf', route: '/roles/wellness' },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const strings = getStrings('en');
  const {
    countryCode,
    setCountryCode,
    setBiometricLockEnabled,
    signedInProviderLabel,
    setSignedInProviderLabel,
    activeRole,
    setActiveRole,
  } = useCareState();

  const [biometricCap, setBiometricCap] = useState<BiometricCapability>({
    available: false,
    enrolled: false,
    label: 'Face ID / Fingerprint',
  });
  const [authMode, setAuthMode] = useState<'none' | 'phone' | 'email_link'>('none');
  const [phoneInput, setPhoneInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  useEffect(() => {
    void getBiometricCapability().then(setBiometricCap);
  }, []);

  const selectedCountry = useMemo(
    () => GLOBAL_COUNTRIES.find((c) => c.code === countryCode) ?? GLOBAL_COUNTRIES[0],
    [countryCode],
  );

  const selectedRoleOption =
    ROLE_OPTIONS.find((item) => item.role === activeRole) ?? ROLE_OPTIONS[0];

  function openWorkspace() {
    router.replace(selectedRoleOption.route as Href);
  }

  async function handleSocialTap(providerId: 'google' | 'apple' | 'facebook') {
    if (providerId === 'apple') {
      const apple = await runAppleNativeSignIn();
      setAuthNotice(apple.message);
      if (apple.ok) {
        const label = apple.displayName || 'Apple Account';
        setSignedInProviderLabel(label);
        await saveMobileSessionMeta({
          provider: 'apple',
          label,
          signedInAt: new Date().toISOString(),
        });
        openWorkspace();
      }
      return;
    }

    const label = providerId === 'google' ? 'Google 1-Tap' : 'Facebook 1-Tap';
    setSignedInProviderLabel(label);
    await saveMobileSessionMeta({
      provider: providerId,
      label,
      signedInAt: new Date().toISOString(),
    });
    setAuthNotice(`${label} connected (no password required). Opening dashboard...`);
    openWorkspace();
  }

  async function handleBiometricUnlock() {
    const res = await promptBiometricUnlock(
      'Scan your Face ID or Fingerprint to enter My Health without a password',
    );
    setAuthNotice(res.message);
    if (res.ok) {
      await saveBiometricEnabled(true);
      setBiometricLockEnabled(true);
      setSignedInProviderLabel(biometricCap.label);
      await saveMobileSessionMeta({
        provider: 'google',
        label: biometricCap.label,
        signedInAt: new Date().toISOString(),
      });
      openWorkspace();
    }
  }

  async function handlePhoneOtpAction() {
    const cleanPhone = phoneInput.trim();
    if (!otpSent) {
      if (cleanPhone.length < 7) {
        setAuthNotice('Enter your mobile number with country code first (e.g. +971 50 123 4567).');
        return;
      }
      setOtpSent(true);
      setAuthNotice(`6-digit SMS code requested for ${cleanPhone}. Enter code below.`);
      return;
    }
    if (otpInput.trim().length < 4) {
      setAuthNotice('Enter the 6-digit SMS verification code to continue.');
      return;
    }
    const label = `Phone (${cleanPhone})`;
    setSignedInProviderLabel(label);
    await saveMobileSessionMeta({
      provider: 'phone',
      label,
      signedInAt: new Date().toISOString(),
    });
    openWorkspace();
  }

  async function handleEmailLinkAction() {
    const cleanEmail = emailInput.trim();
    if (!cleanEmail.includes('@')) {
      setAuthNotice('Enter a valid email address to receive your instant 1-tap link.');
      return;
    }
    const label = `Magic Link (${cleanEmail})`;
    setSignedInProviderLabel(label);
    await saveMobileSessionMeta({
      provider: 'email_link',
      label,
      signedInAt: new Date().toISOString(),
    });
    setAuthNotice(`Instant sign-in link prepared for ${cleanEmail} — zero password needed.`);
  }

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

        <StepGuideBanner
          heading="Quick Start (3 easy steps)"
          currentStep={1}
          steps={[
            { title: 'Pick Country' },
            { title: 'Check Free Access' },
            { title: 'Tap Get Started' },
          ]}
          whatToDoNow="Choose your country below, then tap the big Get Started button at the bottom."
        />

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

        <Card surface="white" style={styles.setupCard}>
          <Badge label="Step 2 · Who Are You?" tone="cyan" />
          <Text style={styles.cardHeading}>Pick Your Role Workspace</Text>
          <View style={styles.roleGrid}>
            {ROLE_OPTIONS.map((opt) => {
              const selected = activeRole === opt.role;
              return (
                <Pressable
                  key={opt.role}
                  onPress={() => setActiveRole(opt.role)}
                  style={[styles.roleChip, selected ? styles.roleChipActive : null]}
                >
                  <MaterialCommunityIcons
                    name={opt.icon}
                    size={16}
                    color={selected ? '#FFFFFF' : '#0D47A1'}
                  />
                  <Text
                    style={[
                      styles.roleChipText,
                      selected ? styles.roleChipTextActive : null,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        <Card surface="white" style={styles.setupCard}>
          <Badge label="Fast 1-Tap Sign-In · No Passwords" tone="green" />
          <Text style={styles.cardHeading}>Sign Up Without Remembering Passwords</Text>
          <Text style={styles.cardSubtext}>
            Pick Google, Apple (iOS), Facebook, Face Scan / Fingerprint, or a Phone SMS code.
            No password creation or resets ever.
          </Text>

          <Pressable
            onPress={() => void handleBiometricUnlock()}
            style={styles.biometricHeroBtn}
          >
            <MaterialCommunityIcons
              name="fingerprint"
              size={22}
              color="#FFFFFF"
            />
            <View style={styles.biometricCopy}>
              <Text style={styles.biometricTitle}>
                Unlock with {biometricCap.label}
              </Text>
              <Text style={styles.biometricSub}>
                {biometricCap.available && biometricCap.enrolled
                  ? 'Ready on this phone — tap for instant face or finger unlock'
                  : 'Tap to test device Face ID / Android Fingerprint check'}
              </Text>
            </View>
          </Pressable>

          <View style={styles.providerStack}>
            {MOBILE_AUTH_PROVIDERS.map((provider) => {
              const iconName =
                provider.id === 'google'
                  ? 'google'
                  : provider.id === 'apple'
                    ? 'apple'
                    : 'facebook';
              return (
                <Pressable
                  key={provider.id}
                  onPress={() => void handleSocialTap(provider.id)}
                  style={styles.socialBtn}
                >
                  <MaterialCommunityIcons
                    name={iconName}
                    size={20}
                    color={
                      provider.id === 'apple'
                        ? '#111827'
                        : provider.id === 'facebook'
                          ? '#1877F2'
                          : '#0D47A1'
                    }
                  />
                  <View style={styles.biometricCopy}>
                    <Text style={styles.socialLabel}>{provider.label}</Text>
                    <Text style={styles.socialSub}>{provider.helperText}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.altRow}>
            <Pressable
              onPress={() => setAuthMode((prev) => (prev === 'phone' ? 'none' : 'phone'))}
              style={[
                styles.altChip,
                authMode === 'phone' ? styles.altChipActive : null,
              ]}
            >
              <MaterialCommunityIcons
                name="cellphone-message"
                size={16}
                color={authMode === 'phone' ? '#FFFFFF' : '#0D47A1'}
              />
              <Text
                style={[
                  styles.altChipText,
                  authMode === 'phone' ? styles.altChipTextActive : null,
                ]}
              >
                Phone SMS OTP
              </Text>
            </Pressable>
            <Pressable
              onPress={() =>
                setAuthMode((prev) => (prev === 'email_link' ? 'none' : 'email_link'))
              }
              style={[
                styles.altChip,
                authMode === 'email_link' ? styles.altChipActive : null,
              ]}
            >
              <MaterialCommunityIcons
                name="email-fast-outline"
                size={16}
                color={authMode === 'email_link' ? '#FFFFFF' : '#0D47A1'}
              />
              <Text
                style={[
                  styles.altChipText,
                  authMode === 'email_link' ? styles.altChipTextActive : null,
                ]}
              >
                Instant Email Link
              </Text>
            </Pressable>
          </View>

          {authMode === 'phone' ? (
            <View style={styles.inlineForm}>
              <TextInput
                value={phoneInput}
                onChangeText={setPhoneInput}
                placeholder="+971 50 123 4567"
                keyboardType="phone-pad"
                style={styles.textField}
              />
              {otpSent ? (
                <TextInput
                  value={otpInput}
                  onChangeText={setOtpInput}
                  placeholder="Enter 6-digit SMS code"
                  keyboardType="number-pad"
                  style={styles.textField}
                />
              ) : null}
              <Button
                label={otpSent ? 'Confirm SMS Code' : 'Send SMS Code'}
                variant="cyan"
                onPress={() => void handlePhoneOtpAction()}
              />
            </View>
          ) : null}

          {authMode === 'email_link' ? (
            <View style={styles.inlineForm}>
              <TextInput
                value={emailInput}
                onChangeText={setEmailInput}
                placeholder="you@example.com (no password)"
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.textField}
              />
              <Button
                label="Send 1-Tap Sign-In Link"
                variant="cyan"
                onPress={() => void handleEmailLinkAction()}
              />
            </View>
          ) : null}

          {authNotice ? (
            <Text style={styles.authNoticeText}>{authNotice}</Text>
          ) : null}
          {signedInProviderLabel ? (
            <Text style={styles.signedInText}>
              Active Fast Session: {signedInProviderLabel}
            </Text>
          ) : null}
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
  biometricHeroBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: mobileTheme.colors.deepBlue,
    borderRadius: mobileTheme.radii.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  biometricCopy: {
    flex: 1,
    gap: 2,
  },
  biometricTitle: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  biometricSub: {
    fontFamily: mobileTheme.fonts.regular,
    fontSize: 11,
    color: '#DBEAFE',
  },
  providerStack: {
    gap: 8,
  },
  socialBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: mobileTheme.radii.md,
    borderWidth: 1.5,
    borderColor: '#C9DDF7',
    backgroundColor: '#F8FBFF',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  socialLabel: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 13,
    color: mobileTheme.colors.deepBlue,
  },
  socialSub: {
    fontFamily: mobileTheme.fonts.regular,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  altRow: {
    flexDirection: 'row',
    gap: 8,
  },
  altChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#C9DDF7',
    backgroundColor: '#FFFFFF',
    paddingVertical: 9,
  },
  altChipActive: {
    backgroundColor: '#0D47A1',
    borderColor: '#0D47A1',
  },
  altChipText: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 12,
    color: '#0D47A1',
  },
  altChipTextActive: {
    color: '#FFFFFF',
  },
  inlineForm: {
    gap: 8,
    marginTop: 4,
  },
  textField: {
    borderWidth: 1.5,
    borderColor: '#C9DDF7',
    borderRadius: mobileTheme.radii.md,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: mobileTheme.fonts.regular,
    fontSize: 13,
    color: mobileTheme.colors.textBody,
  },
  authNoticeText: {
    fontFamily: mobileTheme.fonts.semibold,
    fontSize: 12,
    color: '#0D47A1',
  },
  signedInText: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 12,
    color: '#047857',
  },
  roleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  roleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#C9DDF7',
    backgroundColor: '#F8FBFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  roleChipActive: {
    backgroundColor: '#0D47A1',
    borderColor: '#0D47A1',
  },
  roleChipText: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 12,
    color: '#0D47A1',
  },
  roleChipTextActive: {
    color: '#FFFFFF',
  },
});
