'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  RecaptchaVerifier,
  getAdditionalUserInfo,
  isSignInWithEmailLink,
  onIdTokenChanged,
  sendSignInLinkToEmail,
  signInWithEmailLink,
  signInWithPhoneNumber,
  signInWithPopup,
  signOut,
  type ConfirmationResult,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { mapAuthError } from '@/lib/firebase/auth-errors';
import {
  createAppleProvider,
  createFacebookProvider,
  createGoogleProvider,
  createMicrosoftProvider,
  getFirebaseClients,
  getFirebaseConfigStatus,
} from '@/lib/firebase/client';
import type { AuthSessionState, UserProfileRecord } from './types';

export type SocialProviderId = 'google' | 'apple' | 'facebook' | 'microsoft';

const MAGIC_LINK_EMAIL_KEY = 'finlay_magic_link_email';

interface AuthContextValue extends AuthSessionState {
  emailLinkSentTo: string | null;
  phoneOtpSentTo: string | null;
  signInWithProvider: (
    providerId: SocialProviderId,
    forceAccountPicker?: boolean,
  ) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithApple: () => Promise<void>;
  signInWithFacebook: () => Promise<void>;
  signInWithMicrosoft: () => Promise<void>;
  switchGoogleAccount: () => Promise<void>;
  sendEmailMagicLink: (email: string) => Promise<void>;
  sendPhoneOtp: (phoneNumber: string, recaptchaContainerId: string) => Promise<void>;
  confirmPhoneOtp: (code: string) => Promise<void>;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function loadOrProvisionUserProfile(
  firebaseUser: User,
  isNewAuthUser: boolean,
): Promise<{ profile: UserProfileRecord; provisionedNew: boolean }> {
  const clients = await getFirebaseClients();
  if (!clients) {
    throw new Error('Firebase clients unavailable');
  }

  const userRef = doc(clients.db, 'users', firebaseUser.uid);
  const existingSnap = await getDoc(userRef);

  if (existingSnap.exists()) {
    const data = existingSnap.data();
    return {
      provisionedNew: isNewAuthUser,
      profile: {
        uid: firebaseUser.uid,
        email:
          typeof data.email === 'string'
            ? data.email
            : firebaseUser.email ?? firebaseUser.phoneNumber ?? '',
        fullName:
          typeof data.fullName === 'string'
            ? data.fullName
            : firebaseUser.displayName ?? 'Finlay User',
        role:
          typeof data.role === 'string'
            ? (data.role as UserProfileRecord['role'])
            : 'PATIENT',
        countryCode: typeof data.countryCode === 'string' ? data.countryCode : 'GB',
        verificationStatus:
          typeof data.verificationStatus === 'string'
            ? (data.verificationStatus as UserProfileRecord['verificationStatus'])
            : 'UNVERIFIED',
        workspaceIds: Array.isArray(data.workspaceIds)
          ? (data.workspaceIds as string[])
          : [],
      },
    };
  }

  // Self-registration is constrained by firestore.rules to PATIENT + UNVERIFIED.
  const newProfile: UserProfileRecord = {
    uid: firebaseUser.uid,
    email: firebaseUser.email ?? firebaseUser.phoneNumber ?? '',
    fullName: firebaseUser.displayName ?? 'Finlay Member',
    role: 'PATIENT',
    countryCode: 'GB',
    verificationStatus: 'UNVERIFIED',
    workspaceIds: [],
  };

  await setDoc(userRef, {
    ...newProfile,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return { profile: newProfile, provisionedNew: true };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const configStatus = getFirebaseConfigStatus();
  const phoneConfirmationRef = useRef<ConfirmationResult | null>(null);
  const recaptchaVerifierRef = useRef<RecaptchaVerifier | null>(null);

  const [emailLinkSentTo, setEmailLinkSentTo] = useState<string | null>(null);
  const [phoneOtpSentTo, setPhoneOtpSentTo] = useState<string | null>(null);
  const [state, setState] = useState<AuthSessionState>(() => ({
    status: configStatus.configured ? 'initializing' : 'unauthenticated',
    user: null,
    isNewUserSession: false,
    firebaseConfigured: configStatus.configured,
    missingConfigKeys: configStatus.missingKeys,
    errorMessage: null,
    errorCategory: null,
    requiresReauth: false,
  }));

  useEffect(() => {
    if (!configStatus.configured) {
      return;
    }

    let unsubscribe: (() => void) | undefined;
    let active = true;

    async function subscribeAuth() {
      try {
        const clients = await getFirebaseClients();
        if (!clients || !active) {
          return;
        }

        // Complete passwordless Email Magic Link automatically if returning from email link
        if (
          typeof window !== 'undefined' &&
          isSignInWithEmailLink(clients.auth, window.location.href)
        ) {
          const savedEmail = window.localStorage.getItem(MAGIC_LINK_EMAIL_KEY);
          if (savedEmail) {
            try {
              const cred = await signInWithEmailLink(
                clients.auth,
                savedEmail,
                window.location.href,
              );
              window.localStorage.removeItem(MAGIC_LINK_EMAIL_KEY);
              const additionalInfo = getAdditionalUserInfo(cred);
              const { profile, provisionedNew } = await loadOrProvisionUserProfile(
                cred.user,
                Boolean(additionalInfo?.isNewUser),
              );
              if (active) {
                setState((prev) => ({
                  ...prev,
                  status: 'authenticated',
                  user: profile,
                  isNewUserSession: provisionedNew,
                  errorMessage: null,
                }));
              }
            } catch (linkErr: unknown) {
              const mapped = mapAuthError(linkErr);
              if (active) {
                setState((prev) => ({
                  ...prev,
                  status: 'error',
                  errorMessage: mapped.userMessage,
                  errorCategory: mapped.category,
                  requiresReauth: mapped.requiresReauth,
                }));
              }
            }
          }
        }

        unsubscribe = onIdTokenChanged(clients.auth, (firebaseUser) => {
          if (!active) {
            return;
          }

          if (!firebaseUser) {
            setState((prev) => ({
              ...prev,
              status: 'unauthenticated',
              user: null,
              isNewUserSession: false,
            }));
            return;
          }

          void (async () => {
            try {
              const { profile, provisionedNew } = await loadOrProvisionUserProfile(
                firebaseUser,
                false,
              );
              if (!active) {
                return;
              }
              setState((prev) => ({
                ...prev,
                status: 'authenticated',
                user: profile,
                isNewUserSession: prev.isNewUserSession || provisionedNew,
                errorMessage: null,
                errorCategory: null,
                requiresReauth: false,
              }));
            } catch (err: unknown) {
              const mapped = mapAuthError(err);
              if (!active) {
                return;
              }
              setState((prev) => ({
                ...prev,
                status: 'error',
                errorMessage: mapped.userMessage,
                errorCategory: mapped.category,
                requiresReauth: mapped.requiresReauth,
              }));
            }
          })();
        });
      } catch (err: unknown) {
        const mapped = mapAuthError(err);
        if (active) {
          setState((prev) => ({
            ...prev,
            status: 'error',
            errorMessage: mapped.userMessage,
            errorCategory: mapped.category,
            requiresReauth: mapped.requiresReauth,
          }));
        }
      }
    }

    void subscribeAuth();
    return () => {
      active = false;
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [configStatus.configured]);

  const signInWithProvider = useCallback(
    async (providerId: SocialProviderId, forceAccountPicker = false) => {
      const clients = await getFirebaseClients();
      if (!clients) {
        setState((prev) => ({
          ...prev,
          status: 'error',
          errorCategory: 'configuration',
          errorMessage:
            'Firebase environment keys are not configured in apps/web/.env.local yet.',
          requiresReauth: false,
        }));
        return;
      }

      setState((prev) => ({
        ...prev,
        status: 'loading',
        errorMessage: null,
        errorCategory: null,
        requiresReauth: false,
      }));

      try {
        const provider =
          providerId === 'apple'
            ? createAppleProvider()
            : providerId === 'facebook'
              ? createFacebookProvider()
              : providerId === 'microsoft'
                ? createMicrosoftProvider(forceAccountPicker)
                : createGoogleProvider(forceAccountPicker);
        const credential = await signInWithPopup(clients.auth, provider);
        const additionalInfo = getAdditionalUserInfo(credential);
        const { profile, provisionedNew } = await loadOrProvisionUserProfile(
          credential.user,
          Boolean(additionalInfo?.isNewUser),
        );

        setState((prev) => ({
          ...prev,
          status: 'authenticated',
          user: profile,
          isNewUserSession: provisionedNew,
          errorMessage: null,
          errorCategory: null,
          requiresReauth: false,
        }));
      } catch (err: unknown) {
        const mapped = mapAuthError(err);
        setState((prev) => ({
          ...prev,
          status: prev.user ? 'authenticated' : 'error',
          errorMessage: mapped.userMessage,
          errorCategory: mapped.category,
          requiresReauth: mapped.requiresReauth,
        }));
      }
    },
    [],
  );

  const sendEmailMagicLink = useCallback(async (email: string) => {
    const clean = email.trim();
    if (!clean || !clean.includes('@')) {
      setState((prev) => ({
        ...prev,
        errorCategory: 'unknown',
        errorMessage: 'Enter a valid email address to receive your instant 1-tap sign-in link.',
      }));
      return;
    }
    const clients = await getFirebaseClients();
    if (!clients) {
      setState((prev) => ({
        ...prev,
        status: 'error',
        errorCategory: 'configuration',
        errorMessage: 'Firebase setup is pending in apps/web/.env.local.',
      }));
      return;
    }
    setState((prev) => ({ ...prev, status: 'loading', errorMessage: null }));
    try {
      await sendSignInLinkToEmail(clients.auth, clean, {
        url: window.location.href,
        handleCodeInApp: true,
      });
      window.localStorage.setItem(MAGIC_LINK_EMAIL_KEY, clean);
      setEmailLinkSentTo(clean);
      setState((prev) => ({ ...prev, status: 'unauthenticated', errorMessage: null }));
    } catch (err: unknown) {
      const mapped = mapAuthError(err);
      setState((prev) => ({
        ...prev,
        status: 'error',
        errorMessage: mapped.userMessage,
        errorCategory: mapped.category,
      }));
    }
  }, []);

  const sendPhoneOtp = useCallback(
    async (phoneNumber: string, recaptchaContainerId: string) => {
      const cleanPhone = phoneNumber.trim();
      if (cleanPhone.length < 7) {
        setState((prev) => ({
          ...prev,
          errorCategory: 'unknown',
          errorMessage: 'Enter your full mobile number including country code (e.g., +971501234567).',
        }));
        return;
      }
      const clients = await getFirebaseClients();
      if (!clients) {
        setState((prev) => ({
          ...prev,
          status: 'error',
          errorCategory: 'configuration',
          errorMessage: 'Firebase setup is pending in apps/web/.env.local.',
        }));
        return;
      }
      setState((prev) => ({ ...prev, status: 'loading', errorMessage: null }));
      try {
        if (!recaptchaVerifierRef.current) {
          recaptchaVerifierRef.current = new RecaptchaVerifier(
            clients.auth,
            recaptchaContainerId,
            { size: 'invisible' },
          );
        }
        const confirmation = await signInWithPhoneNumber(
          clients.auth,
          cleanPhone,
          recaptchaVerifierRef.current,
        );
        phoneConfirmationRef.current = confirmation;
        setPhoneOtpSentTo(cleanPhone);
        setState((prev) => ({ ...prev, status: 'unauthenticated', errorMessage: null }));
      } catch (err: unknown) {
        const mapped = mapAuthError(err);
        setState((prev) => ({
          ...prev,
          status: 'error',
          errorMessage: mapped.userMessage,
          errorCategory: mapped.category,
        }));
      }
    },
    [],
  );

  const confirmPhoneOtp = useCallback(async (code: string) => {
    const cleanCode = code.trim();
    if (!phoneConfirmationRef.current || cleanCode.length < 4) {
      setState((prev) => ({
        ...prev,
        errorCategory: 'unknown',
        errorMessage: 'Enter the verification code sent via SMS.',
      }));
      return;
    }
    setState((prev) => ({ ...prev, status: 'loading', errorMessage: null }));
    try {
      const credential = await phoneConfirmationRef.current.confirm(cleanCode);
      const additionalInfo = getAdditionalUserInfo(credential);
      const { profile, provisionedNew } = await loadOrProvisionUserProfile(
        credential.user,
        Boolean(additionalInfo?.isNewUser),
      );
      phoneConfirmationRef.current = null;
      setPhoneOtpSentTo(null);
      setState((prev) => ({
        ...prev,
        status: 'authenticated',
        user: profile,
        isNewUserSession: provisionedNew,
        errorMessage: null,
        errorCategory: null,
        requiresReauth: false,
      }));
    } catch (err: unknown) {
      const mapped = mapAuthError(err);
      setState((prev) => ({
        ...prev,
        status: 'error',
        errorMessage: mapped.userMessage,
        errorCategory: mapped.category,
        requiresReauth: mapped.requiresReauth,
      }));
    }
  }, []);

  const signInWithGoogle = useCallback(
    () => signInWithProvider('google', false),
    [signInWithProvider],
  );
  const signInWithApple = useCallback(
    () => signInWithProvider('apple', false),
    [signInWithProvider],
  );
  const signInWithFacebook = useCallback(
    () => signInWithProvider('facebook', false),
    [signInWithProvider],
  );
  const signInWithMicrosoft = useCallback(
    () => signInWithProvider('microsoft', false),
    [signInWithProvider],
  );
  const switchGoogleAccount = useCallback(
    () => signInWithProvider('google', true),
    [signInWithProvider],
  );

  const refreshSession = useCallback(async () => {
    const clients = await getFirebaseClients();
    const currentUser = clients?.auth.currentUser;
    if (!currentUser) {
      setState((prev) => ({
        ...prev,
        status: 'unauthenticated',
        user: null,
        requiresReauth: true,
        errorCategory: 'expired',
        errorMessage: 'Session unavailable. Please choose any 1-tap sign-in option.',
      }));
      return;
    }

    try {
      await currentUser.getIdToken(true);
      setState((prev) => ({
        ...prev,
        errorMessage: null,
        errorCategory: null,
        requiresReauth: false,
      }));
    } catch (err: unknown) {
      const mapped = mapAuthError(err);
      setState((prev) => ({
        ...prev,
        status: 'error',
        errorMessage: mapped.userMessage,
        errorCategory: mapped.category,
        requiresReauth: mapped.requiresReauth,
      }));
    }
  }, []);

  const logout = useCallback(async () => {
    const clients = await getFirebaseClients();
    if (!clients) {
      return;
    }
    setState((prev) => ({ ...prev, status: 'loading' }));
    try {
      await signOut(clients.auth);
      setState((prev) => ({
        ...prev,
        status: 'unauthenticated',
        user: null,
        isNewUserSession: false,
        errorMessage: null,
        errorCategory: null,
        requiresReauth: false,
      }));
    } catch (err: unknown) {
      const mapped = mapAuthError(err);
      setState((prev) => ({
        ...prev,
        status: 'error',
        errorMessage: mapped.userMessage,
        errorCategory: mapped.category,
      }));
    }
  }, []);

  const clearAuthError = useCallback(() => {
    setState((prev) => ({
      ...prev,
      errorMessage: null,
      errorCategory: null,
      requiresReauth: false,
      status: prev.user ? 'authenticated' : 'unauthenticated',
    }));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        ...state,
        emailLinkSentTo,
        phoneOtpSentTo,
        signInWithProvider,
        signInWithGoogle,
        signInWithApple,
        signInWithFacebook,
        signInWithMicrosoft,
        switchGoogleAccount,
        sendEmailMagicLink,
        sendPhoneOtp,
        confirmPhoneOtp,
        refreshSession,
        logout,
        clearAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
