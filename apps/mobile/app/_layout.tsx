import {
  Montserrat_400Regular,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
  useFonts,
} from '@expo-google-fonts/montserrat';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MobileScreenGuide } from '../src/components/MobileScreenGuide';
import { CareStateProvider, useCareState } from '../src/context/CareStateContext';
import { promptBiometricUnlock } from '../src/services/biometricAuth';
import { mobileTheme } from '../src/theme/theme';

function BiometricResumeGate() {
  const { biometricLockEnabled } = useCareState();
  const router = useRouter();
  const [locked, setLocked] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const appStateRef = useRef(AppState.currentState);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      const wasBackground =
        appStateRef.current === 'background' || appStateRef.current === 'inactive';
      appStateRef.current = nextState;
      if (wasBackground && nextState === 'active' && biometricLockEnabled) {
        setLocked(true);
      }
    });
    return () => sub.remove();
  }, [biometricLockEnabled]);

  if (!locked) {
    return null;
  }

  async function handleUnlock() {
    const res = await promptBiometricUnlock('Verify Face ID or Fingerprint to resume');
    setStatusNote(res.message);
    if (res.ok) {
      setLocked(false);
      setStatusNote(null);
    }
  }

  return (
    <View style={styles.lockOverlay}>
      <View style={styles.lockCard}>
        <MaterialCommunityIcons
          name="fingerprint"
          size={44}
          color={mobileTheme.colors.deepBlue}
        />
        <Text style={styles.lockTitle}>Quick Biometric Unlock</Text>
        <Text style={styles.lockSub}>
          No password required. Scan Face ID or Fingerprint to protect health records.
        </Text>
        <Pressable onPress={() => void handleUnlock()} style={styles.lockPrimaryBtn}>
          <Text style={styles.lockPrimaryText}>Unlock with Face ID / Fingerprint</Text>
        </Pressable>
        <Pressable
          onPress={() => {
            setLocked(false);
            router.replace('/');
          }}
          style={styles.lockSecondaryBtn}
        >
          <Text style={styles.lockSecondaryText}>Switch Fast Login Method</Text>
        </Pressable>
        {statusNote ? <Text style={styles.lockNote}>{statusNote}</Text> : null}
      </View>
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Montserrat_400Regular,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
  });

  if (!fontsLoaded) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={mobileTheme.colors.deepBlue} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <CareStateProvider>
        <StatusBar style="dark" backgroundColor={mobileTheme.colors.surfaceCanvas} />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(tabs)" />
        </Stack>
        <MobileScreenGuide />
        <BiometricResumeGate />
      </CareStateProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: mobileTheme.colors.surfaceCanvas,
  },
  lockOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(13, 71, 161, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    zIndex: 50,
  },
  lockCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  lockTitle: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 18,
    color: mobileTheme.colors.deepBlue,
  },
  lockSub: {
    fontFamily: mobileTheme.fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: mobileTheme.colors.textBody,
    textAlign: 'center',
  },
  lockPrimaryBtn: {
    width: '100%',
    backgroundColor: mobileTheme.colors.deepBlue,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
  },
  lockPrimaryText: {
    fontFamily: mobileTheme.fonts.bold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  lockSecondaryBtn: {
    paddingVertical: 8,
  },
  lockSecondaryText: {
    fontFamily: mobileTheme.fonts.semibold,
    fontSize: 12,
    color: mobileTheme.colors.deepBlue,
  },
  lockNote: {
    fontFamily: mobileTheme.fonts.regular,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    textAlign: 'center',
  },
});
