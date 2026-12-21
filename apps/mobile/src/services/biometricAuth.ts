import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';

const BIOMETRIC_ENABLED_KEY = 'finlay_biometric_quick_unlock_enabled';

export interface BiometricCapability {
  available: boolean;
  enrolled: boolean;
  label: string;
}

export async function getBiometricCapability(): Promise<BiometricCapability> {
  try {
    const [hasHardware, enrolled, types] = await Promise.all([
      LocalAuthentication.hasHardwareAsync(),
      LocalAuthentication.isEnrolledAsync(),
      LocalAuthentication.supportedAuthenticationTypesAsync(),
    ]);

    const supportsFace = types.includes(
      LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION,
    );
    const supportsFingerprint = types.includes(
      LocalAuthentication.AuthenticationType.FINGERPRINT,
    );

    const label =
      supportsFace && supportsFingerprint
        ? 'Face ID or Fingerprint'
        : supportsFace
          ? 'Face Recognition'
          : supportsFingerprint
            ? 'Fingerprint Touch'
            : 'Device Biometric';

    return {
      available: hasHardware,
      enrolled,
      label,
    };
  } catch {
    return {
      available: false,
      enrolled: false,
      label: 'Device Biometric',
    };
  }
}

export async function promptBiometricUnlock(
  reason = 'Unlock My Health by Finlay without any password',
): Promise<{ ok: boolean; message: string }> {
  try {
    const capability = await getBiometricCapability();
    if (!capability.available || !capability.enrolled) {
      return {
        ok: false,
        message:
          'No Face ID or Fingerprint is enrolled on this device or simulator yet. Use 1-Tap Google, Apple, Phone OTP, or enable biometrics in phone Settings.',
      };
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: reason,
      fallbackLabel: 'Use Phone Passcode',
      disableDeviceFallback: false,
    });

    if (result.success) {
      return {
        ok: true,
        message: `${capability.label} confirmed — signed in instantly.`,
      };
    }

    return {
      ok: false,
      message:
        result.error === 'user_cancel'
          ? 'Biometric prompt cancelled. Tap again or use Google, Apple, or Phone OTP.'
          : 'Biometric check did not match. Try again or use another fast sign-in button.',
    };
  } catch {
    return {
      ok: false,
      message:
        'Biometric check is unavailable on this screen. Use Google, Apple, or Phone OTP instead.',
    };
  }
}

export async function saveBiometricEnabled(enabled: boolean): Promise<void> {
  try {
    await SecureStore.setItemAsync(BIOMETRIC_ENABLED_KEY, enabled ? '1' : '0');
  } catch {
    // Fallback gracefully on environments without SecureStore
  }
}

export async function loadBiometricEnabled(): Promise<boolean> {
  try {
    const value = await SecureStore.getItemAsync(BIOMETRIC_ENABLED_KEY);
    return value === '1';
  } catch {
    return false;
  }
}
