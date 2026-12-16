import { getApps, initializeApp, type FirebaseApp, type FirebaseOptions } from 'firebase/app';
import {
  browserLocalPersistence,
  connectAuthEmulator,
  FacebookAuthProvider,
  getAuth,
  GoogleAuthProvider,
  OAuthProvider,
  setPersistence,
  type Auth,
} from 'firebase/auth';
import {
  connectFirestoreEmulator,
  getFirestore,
  type Firestore,
} from 'firebase/firestore';

export interface FirebaseConfigStatus {
  configured: boolean;
  missingKeys: string[];
  useEmulator: boolean;
}

export interface FirebaseClients {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
}

let cachedClients: FirebaseClients | null = null;
let emulatorsConnected = false;

export function getFirebaseConfigStatus(): FirebaseConfigStatus {
  const entries: Array<[string, string | undefined]> = [
    ['NEXT_PUBLIC_FIREBASE_API_KEY', process.env.NEXT_PUBLIC_FIREBASE_API_KEY],
    ['NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN', process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN],
    ['NEXT_PUBLIC_FIREBASE_PROJECT_ID', process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID],
    ['NEXT_PUBLIC_FIREBASE_APP_ID', process.env.NEXT_PUBLIC_FIREBASE_APP_ID],
  ];

  const missingKeys = entries
    .filter(([, value]) => !value || value.includes('REPLACE_WITH') || value === 'your-project-id')
    .map(([key]) => key);

  return {
    configured: missingKeys.length === 0,
    missingKeys,
    useEmulator: process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true',
  };
}

function readFirebaseOptions(): FirebaseOptions {
  return {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };
}

/**
 * Single browser-safe Firebase client accessor (Auth + Cloud Firestore).
 * Returns null when Firebase environment variables are not yet configured.
 */
export async function getFirebaseClients(): Promise<FirebaseClients | null> {
  if (typeof window === 'undefined') {
    return null;
  }

  const status = getFirebaseConfigStatus();
  if (!status.configured) {
    return null;
  }

  if (!cachedClients) {
    const app = getApps().length > 0 ? getApps()[0] : initializeApp(readFirebaseOptions());
    const auth = getAuth(app);
    const db = getFirestore(app);

    await setPersistence(auth, browserLocalPersistence);

    if (status.useEmulator && !emulatorsConnected) {
      connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
      connectFirestoreEmulator(db, '127.0.0.1', 8080);
      emulatorsConnected = true;
    }

    cachedClients = { app, auth, db };
  }

  return cachedClients;
}

export function createGoogleProvider(forceAccountPicker = false): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  provider.addScope('email');
  provider.addScope('profile');
  if (forceAccountPicker) {
    provider.setCustomParameters({ prompt: 'select_account' });
  }
  return provider;
}

export function createAppleProvider(): OAuthProvider {
  const provider = new OAuthProvider('apple.com');
  provider.addScope('email');
  provider.addScope('name');
  return provider;
}

export function createFacebookProvider(): FacebookAuthProvider {
  const provider = new FacebookAuthProvider();
  provider.addScope('email');
  provider.addScope('public_profile');
  return provider;
}

export function createMicrosoftProvider(forceAccountPicker = false): OAuthProvider {
  const provider = new OAuthProvider('microsoft.com');
  provider.addScope('email');
  provider.addScope('profile');
  if (forceAccountPicker) {
    provider.setCustomParameters({ prompt: 'select_account' });
  }
  return provider;
}
