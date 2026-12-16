import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  extractFirebaseErrorCode,
  mapAuthError,
} from '../src/lib/firebase/auth-errors.ts';
import {
  createAppleProvider,
  createFacebookProvider,
  createGoogleProvider,
  createMicrosoftProvider,
  getFirebaseConfigStatus,
} from '../src/lib/firebase/client.ts';
import {
  PUBLIC_USER_PORTALS,
  USER_PORTALS,
} from '../src/features/auth/portals.ts';

test('mapAuthError handles cancelled Google popup without scary crash semantics', () => {
  const cancelled = mapAuthError({ code: 'auth/popup-closed-by-user' });
  assert.equal(cancelled.category, 'cancelled');
  assert.equal(cancelled.canRetry, true);
  assert.equal(cancelled.requiresReauth, false);
});

test('mapAuthError flags expired and invalid credentials for re-authentication', () => {
  const expired = mapAuthError({ code: 'auth/user-token-expired' });
  assert.equal(expired.category, 'expired');
  assert.equal(expired.requiresReauth, true);
  assert.equal(expired.canRetry, true);

  const invalid = mapAuthError({ code: 'auth/invalid-credential' });
  assert.equal(invalid.category, 'expired');
  assert.equal(invalid.requiresReauth, true);
});

test('mapAuthError handles permission-denied and disabled account cleanly', () => {
  const denied = mapAuthError({ code: 'permission-denied' });
  assert.equal(denied.category, 'permission');
  assert.equal(denied.canRetry, false);

  const disabled = mapAuthError({ code: 'auth/user-disabled' });
  assert.equal(disabled.category, 'permission');
  assert.equal(disabled.canRetry, false);
});

test('extractFirebaseErrorCode falls back safely on unknown non-object errors', () => {
  assert.equal(extractFirebaseErrorCode('network crash'), 'auth/unknown');
  assert.equal(extractFirebaseErrorCode(null), 'auth/unknown');
});

test('getFirebaseConfigStatus reports unconfigured placeholders safely', () => {
  const status = getFirebaseConfigStatus();
  assert.equal(typeof status.configured, 'boolean');
  assert.equal(Array.isArray(status.missingKeys), true);
});

test('every user group has a distinct localhost port and Platform Owner stays excluded from public links', () => {
  const allPortals = Object.values(USER_PORTALS);
  const ports = new Set(allPortals.map((p) => p.localhostPort));
  assert.equal(ports.size, 5);
  assert.equal(USER_PORTALS.owner.localhostPort, 3004);
  assert.equal(USER_PORTALS.owner.loginPath, '/owner-console/login');
  assert.equal(USER_PORTALS.owner.showInPublicDirectory, false);
  assert.equal(
    PUBLIC_USER_PORTALS.some((portal) => portal.id === 'owner'),
    false,
  );
});

test('multi-provider auth factory builds Google, Apple, Facebook, and Microsoft providers', () => {
  assert.equal(createGoogleProvider().providerId, 'google.com');
  assert.equal(createAppleProvider().providerId, 'apple.com');
  assert.equal(createFacebookProvider().providerId, 'facebook.com');
  assert.equal(createMicrosoftProvider().providerId, 'microsoft.com');
});

test('AuthPanel stays 100% passwordless with social, SMS OTP, magic link, and biometric UI', () => {
  const authPanelPath = path.resolve(
    process.cwd(),
    'src/features/auth/AuthPanel.tsx',
  );
  const resolvedPath = fs.existsSync(authPanelPath)
    ? authPanelPath
    : path.resolve(process.cwd(), 'apps/web/src/features/auth/AuthPanel.tsx');
  const source = fs.readFileSync(resolvedPath, 'utf8');

  assert.doesNotMatch(source, /type="password"/);
  assert.match(source, /Phone SMS OTP/);
  assert.match(source, /Email Magic Link/);
  assert.match(source, /Face \/ Fingerprint/);
  assert.match(source, /finlay-recaptcha-container/);
  assert.match(source, /Continue with/);
});
