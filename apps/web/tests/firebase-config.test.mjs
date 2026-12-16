import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const REPO_ROOT = path.resolve(process.cwd());

test('firebase.json configures firestore rules, indexes, and local auth/firestore emulators', () => {
  const raw = fs.readFileSync(path.join(REPO_ROOT, 'firebase.json'), 'utf8');
  const config = JSON.parse(raw);

  assert.equal(config.firestore?.rules, 'firestore.rules');
  assert.equal(config.firestore?.indexes, 'firestore.indexes.json');
  assert.equal(config.emulators?.auth?.port, 9099);
  assert.equal(config.emulators?.firestore?.port, 8080);
});

test('firestore.indexes.json defines required composite indexes for paginated queries', () => {
  const raw = fs.readFileSync(
    path.join(REPO_ROOT, 'firestore.indexes.json'),
    'utf8',
  );
  const parsed = JSON.parse(raw);
  assert.equal(Array.isArray(parsed.indexes), true);

  const groups = new Set(parsed.indexes.map((item) => item.collectionGroup));
  for (const required of [
    'healthRecords',
    'appointments',
    'refillRequests',
    'mobilityRequests',
    'governmentSchemes',
  ]) {
    assert.equal(
      groups.has(required),
      true,
      `Missing composite index definition for ${required}`,
    );
  }
});

test('firestore.rules enforces default-deny, tenant isolation, and blocks self role escalation', () => {
  const rules = fs.readFileSync(path.join(REPO_ROOT, 'firestore.rules'), 'utf8');

  assert.match(rules, /rules_version\s*=\s*'2';/);
  assert.doesNotMatch(rules, /allow\s+read\s*,\s*write\s*:\s*if\s+true/);
  assert.match(rules, /match\s+\/\{document=\*\*\}\s*\{\s*allow\s+read,\s*write:\s*if\s+false;\s*\}/);
  assert.match(rules, /request\.resource\.data\.role\s+in\s+\['PATIENT',\s*'FAMILY_CARER'\]/);
  assert.match(rules, /affectedKeys\(\)\.hasAny\(\[/);
  assert.match(rules, /isWorkspaceMember\(/);
  assert.match(rules, /officialSourceUrl\.matches\('\^https:\/\/\.\*'\)/);
  assert.match(rules, /allow\s+update,\s*delete:\s*if\s+false;/);
});

test('apps/web/.env.local.example contains only non-secret Firebase keys and free-launch flags', () => {
  const envExample = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/web/.env.local.example'),
    'utf8',
  );

  for (const key of [
    'NEXT_PUBLIC_FIREBASE_API_KEY=',
    'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=',
    'NEXT_PUBLIC_FIREBASE_PROJECT_ID=',
    'NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=',
    'NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=',
    'NEXT_PUBLIC_FIREBASE_APP_ID=',
    'NEXT_PUBLIC_PAYMENTS_ENABLED=false',
    'NEXT_PUBLIC_SUBSCRIPTIONS_ENFORCED=false',
  ]) {
    assert.equal(envExample.includes(key), true, `Missing env template entry: ${key}`);
  }
});

test('firebase web SDK modules resolve cleanly without missing exports', async () => {
  const firebaseApp = await import('firebase/app');
  const firebaseAuth = await import('firebase/auth');
  const firebaseFirestore = await import('firebase/firestore');

  assert.equal(typeof firebaseApp.initializeApp, 'function');
  assert.equal(typeof firebaseAuth.GoogleAuthProvider, 'function');
  assert.equal(typeof firebaseFirestore.getFirestore, 'function');
});
