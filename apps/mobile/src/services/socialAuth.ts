import * as AppleAuthentication from 'expo-apple-authentication';
import * as AuthSession from 'expo-auth-session';
import * as SecureStore from 'expo-secure-store';
import * as WebBrowser from 'expo-web-browser';

WebBrowser.maybeCompleteAuthSession();

const SESSION_META_KEY = 'finlay_mobile_session_meta_v1';

export type MobileProviderId = 'google' | 'apple' | 'facebook' | 'phone' | 'email_link';

export interface MobileAuthProviderOption {
  id: Exclude<MobileProviderId, 'phone' | 'email_link'>;
  label: string;
  helperText: string;
}

export const MOBILE_AUTH_PROVIDERS: MobileAuthProviderOption[] = [
  {
    id: 'google',
    label: 'Continue with Google',
    helperText: 'Fastest Android & cross-device 1-tap login',
  },
  {
    id: 'apple',
    label: 'Continue with Apple',
    helperText: 'Native iOS Face ID / Apple Account sign-in',
  },
  {
    id: 'facebook',
    label: 'Continue with Facebook',
    helperText: 'Quick sign-in with your existing Facebook profile',
  },
];

export interface MobileSessionMeta {
  provider: MobileProviderId;
  label: string;
  signedInAt: string;
}

export function getMobileRedirectUri(): string {
  return AuthSession.makeRedirectUri({ scheme: 'finlayhealth' });
}

export async function runAppleNativeSignIn(): Promise<{
  ok: boolean;
  displayName?: string;
  email?: string | null;
  message: string;
}> {
  try {
    const available = await AppleAuthentication.isAvailableAsync();
    if (!available) {
      return {
        ok: false,
        message:
          'Native Sign in with Apple works on iPhone / iPad (iOS 13+). On Android or web preview, tap Google or Phone OTP instead.',
      };
    }

    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    });

    const fullName = [credential.fullName?.givenName, credential.fullName?.familyName]
      .filter(Boolean)
      .join(' ')
      .trim();

    return {
      ok: true,
      displayName: fullName || credential.email || 'Apple Health Member',
      email: credential.email,
      message: 'Signed in with Apple — no password needed.',
    };
  } catch (error) {
    const code =
      error && typeof error === 'object' && 'code' in error ? String(error.code) : '';
    if (code === 'ERR_REQUEST_CANCELED') {
      return {
        ok: false,
        message: 'Apple sign-in was cancelled. Tap Apple again whenever ready.',
      };
    }
    return {
      ok: false,
      message: 'Apple sign-in could not finish here. Try Google or Phone SMS OTP.',
    };
  }
}

export async function saveMobileSessionMeta(meta: MobileSessionMeta): Promise<void> {
  try {
    await SecureStore.setItemAsync(SESSION_META_KEY, JSON.stringify(meta));
  } catch {
    // Fallback gracefully on unsupported runtimes
  }
}

export async function loadMobileSessionMeta(): Promise<MobileSessionMeta | null> {
  try {
    const raw = await SecureStore.getItemAsync(SESSION_META_KEY);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as MobileSessionMeta;
  } catch {
    return null;
  }
}
