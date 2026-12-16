import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const REPO_ROOT = path.resolve(process.cwd());

test('apps/mobile/.env.example contains required EXPO_PUBLIC_FIREBASE_* keys and free-launch flags', () => {
  const envExample = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/mobile/.env.example'),
    'utf8',
  );

  for (const key of [
    'EXPO_PUBLIC_FIREBASE_API_KEY=',
    'EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=',
    'EXPO_PUBLIC_FIREBASE_PROJECT_ID=',
    'EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=',
    'EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=',
    'EXPO_PUBLIC_FIREBASE_APP_ID=',
    'EXPO_PUBLIC_PAYMENTS_ENABLED=false',
    'EXPO_PUBLIC_SUBSCRIPTIONS_ENFORCED=false',
  ]) {
    assert.equal(envExample.includes(key), true, `Missing mobile env template key: ${key}`);
  }
});

test('firebase/app and firebase/firestore resolve cleanly for mobile client usage', async () => {
  const firebaseApp = await import('firebase/app');
  const firebaseFirestore = await import('firebase/firestore');

  assert.equal(typeof firebaseApp.initializeApp, 'function');
  assert.equal(typeof firebaseApp.getApps, 'function');
  assert.equal(typeof firebaseFirestore.getFirestore, 'function');
  assert.equal(typeof firebaseFirestore.limit, 'function');
});

test('apps/mobile/src/services/firebaseClient.ts enforces singleton initialization and placeholder safety', () => {
  const source = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/mobile/src/services/firebaseClient.ts'),
    'utf8',
  );

  assert.match(source, /getApps\(\)\.length\s*>\s*0/);
  assert.match(source, /replace_with_/);
  assert.match(source, /your_/);
  assert.doesNotMatch(source, /AIza[0-9A-Za-z_-]{20,}/);
});

test('apps/mobile/src/services/firestoreMobileService.ts enforces limit(20), VERIFIED_OFFICIAL filter, HTTPS validation, and fallback', () => {
  const source = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/mobile/src/services/firestoreMobileService.ts'),
    'utf8',
  );

  assert.match(source, /limit\(20\)/);
  assert.match(source, /where\('reviewStatus',\s*'==',\s*'VERIFIED_OFFICIAL'\)/);
  assert.match(source, /startsWith\('https:\/\/'\)/);
  assert.match(source, /offline-fallback/);
});

test('StepGuideBanner and StepGuide are wired into mobile screens and web auth/admin/partner pages', () => {
  const mobileScreens = [
    'apps/mobile/app/index.tsx',
    'apps/mobile/app/services/schemes.tsx',
    'apps/mobile/app/services/pharmacy.tsx',
    'apps/mobile/app/services/family-doctor.tsx',
    'apps/mobile/app/services/mobility.tsx',
    'apps/mobile/app/services/records.tsx',
    'apps/mobile/app/services/appointments.tsx',
    'apps/mobile/app/services/family.tsx',
  ];

  for (const relPath of mobileScreens) {
    const content = fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8');
    assert.match(
      content,
      /<StepGuideBanner\b/,
      `Expected StepGuideBanner in ${relPath}`,
    );
  }

  const webPages = [
    'apps/web/src/features/auth/AuthPanel.tsx',
    'apps/web/src/features/auth/AuthGuard.tsx',
    'apps/web/src/app/admin/page.tsx',
    'apps/web/src/app/partners/page.tsx',
  ];

  for (const relPath of webPages) {
    const content = fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8');
    assert.match(
      content,
      /<StepGuide\b/,
      `Expected StepGuide in ${relPath}`,
    );
  }
});

test('mobile app.json configures native iOS Face ID, Apple Sign-In, and Android biometric permissions', () => {
  const appJson = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'apps/mobile/app.json'), 'utf8'),
  );

  assert.equal(appJson.expo.ios.usesAppleSignIn, true);
  assert.equal(typeof appJson.expo.ios.infoPlist.NSFaceIDUsageDescription, 'string');
  assert.equal(appJson.expo.android.permissions.includes('USE_BIOMETRIC'), true);
  assert.equal(appJson.expo.android.permissions.includes('USE_FINGERPRINT'), true);
  assert.equal(
    appJson.expo.plugins.includes('expo-apple-authentication'),
    true,
  );
});

test('mobile onboarding and biometric services stay passwordless and wire native SDKs', () => {
  const indexSource = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/mobile/app/index.tsx'),
    'utf8',
  );
  const biometricSource = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/mobile/src/services/biometricAuth.ts'),
    'utf8',
  );
  const socialSource = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/mobile/src/services/socialAuth.ts'),
    'utf8',
  );

  assert.doesNotMatch(indexSource, /secureTextEntry/);
  assert.match(indexSource, /promptBiometricUnlock/);
  assert.match(indexSource, /MOBILE_AUTH_PROVIDERS/);
  assert.match(biometricSource, /expo-local-authentication/);
  assert.match(socialSource, /expo-apple-authentication/);
});
