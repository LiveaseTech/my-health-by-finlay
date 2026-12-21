import assert from 'node:assert/strict';
import test from 'node:test';
import {
  assertWorkspaceScope,
  clampPageSize,
  DEFAULT_FIRESTORE_PAGE_SIZE,
  extractAccreditedOfficialDomain,
  mapFirestoreOperationError,
  MAX_FIRESTORE_PAGE_SIZE,
  validateOfficialSchemeUrl,
} from '../src/lib/firebase/query-guards.ts';

test('clampPageSize enforces paginated Firestore query bounds', () => {
  assert.equal(clampPageSize(undefined), DEFAULT_FIRESTORE_PAGE_SIZE);
  assert.equal(clampPageSize(-5), DEFAULT_FIRESTORE_PAGE_SIZE);
  assert.equal(clampPageSize(10), 10);
  assert.equal(clampPageSize(500), MAX_FIRESTORE_PAGE_SIZE);
});

test('assertWorkspaceScope fails closed when workspaceId is missing', () => {
  assert.throws(() => assertWorkspaceScope(undefined), /Workspace assignment is required/);
  assert.throws(() => assertWorkspaceScope('   '), /Workspace assignment is required/);
  assert.equal(assertWorkspaceScope(' clinic-uk-01 '), 'clinic-uk-01');
});

test('validateOfficialSchemeUrl rejects insecure or spoofed domains and allows HTTPS accredited sites', () => {
  assert.equal(extractAccreditedOfficialDomain('http://www.nhs.uk/'), null);
  assert.equal(
    extractAccreditedOfficialDomain('https://nhs.uk.attacker.com/'),
    null,
  );
  assert.throws(
    () => validateOfficialSchemeUrl('https://evil.gov.example.com/scheme'),
    /accredited government/,
  );

  const valid = validateOfficialSchemeUrl('https://www.nhs.uk/healthy-start');
  assert.equal(valid.officialDomain, 'www.nhs.uk');
  assert.equal(valid.normalizedUrl, 'https://www.nhs.uk/healthy-start');
});

test('mapFirestoreOperationError identifies permission-denied, offline, and missing-index states', () => {
  const denied = mapFirestoreOperationError({ code: 'permission-denied' });
  assert.equal(denied.isPermissionDenied, true);
  assert.equal(denied.isOffline, false);

  const offline = mapFirestoreOperationError({ code: 'unavailable' });
  assert.equal(offline.isOffline, true);
  assert.equal(offline.isPermissionDenied, false);

  const indexErr = mapFirestoreOperationError({ code: 'failed-precondition' });
  assert.match(indexErr.message, /composite index/i);
});
