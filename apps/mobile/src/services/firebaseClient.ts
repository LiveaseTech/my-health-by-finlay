import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore';

export interface MobileFirebaseConfigStatus {
  configured: boolean;
  missingKeys: string[];
  projectId: string | null;
}

function readPublicFirebaseValues() {
  // Static member access is required so Expo's bundler can inline EXPO_PUBLIC_* values.
  return {
    EXPO_PUBLIC_FIREBASE_API_KEY:
      process.env.EXPO_PUBLIC_FIREBASE_API_KEY?.trim() ?? '',
    EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN:
      process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim() ?? '',
    EXPO_PUBLIC_FIREBASE_PROJECT_ID:
      process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID?.trim() ?? '',
    EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET:
      process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim() ?? '',
    EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID:
      process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID?.trim() ?? '',
    EXPO_PUBLIC_FIREBASE_APP_ID:
      process.env.EXPO_PUBLIC_FIREBASE_APP_ID?.trim() ?? '',
  };
}

function isPlaceholderOrEmpty(value: string): boolean {
  if (!value) {
    return true;
  }
  const normalized = value.toLowerCase();
  return (
    normalized.startsWith('replace_with_') || normalized.startsWith('your_')
  );
}

export function getMobileFirebaseConfigStatus(): MobileFirebaseConfigStatus {
  const values = readPublicFirebaseValues();
  const missingKeys = (
    Object.keys(values) as Array<keyof typeof values>
  ).filter((key) => isPlaceholderOrEmpty(values[key]));

  return {
    configured: missingKeys.length === 0,
    missingKeys,
    projectId: isPlaceholderOrEmpty(values.EXPO_PUBLIC_FIREBASE_PROJECT_ID)
      ? null
      : values.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  };
}

let cachedApp: FirebaseApp | null = null;
let cachedFirestore: Firestore | null = null;

export function getMobileFirebaseApp(): FirebaseApp | null {
  const status = getMobileFirebaseConfigStatus();
  if (!status.configured) {
    return null;
  }
  if (cachedApp) {
    return cachedApp;
  }

  const values = readPublicFirebaseValues();
  cachedApp =
    getApps().length > 0
      ? getApp()
      : initializeApp({
          apiKey: values.EXPO_PUBLIC_FIREBASE_API_KEY,
          authDomain: values.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
          projectId: values.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
          storageBucket: values.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
          messagingSenderId: values.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
          appId: values.EXPO_PUBLIC_FIREBASE_APP_ID,
        });

  return cachedApp;
}

export function getMobileFirestore(): Firestore | null {
  const app = getMobileFirebaseApp();
  if (!app) {
    return null;
  }
  if (!cachedFirestore) {
    cachedFirestore = getFirestore(app);
  }
  return cachedFirestore;
}
