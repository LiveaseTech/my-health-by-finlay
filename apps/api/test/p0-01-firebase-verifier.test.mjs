import assert from 'node:assert/strict';
import test from 'node:test';
import { UnauthorizedException } from '@nestjs/common';
import { PlatformRole } from '@prisma/client';
import { AuditService } from '../dist/audit/audit.service.js';
import { AuthController } from '../dist/auth/auth.controller.js';
import { AuthVerificationService } from '../dist/auth/auth-verification.service.js';
import { FirebaseAdminTokenVerifier } from '../dist/auth/firebase-admin-token-verifier.service.js';

const PROJECT_ID = 'finlay-health-test';
const EXPECTED_ISS = `https://securetoken.google.com/${PROJECT_ID}`;

test('P0-01 FirebaseAdminTokenVerifier stays FAIL_CLOSED when unconfigured', async () => {
  const authVerification = new AuthVerificationService();
  const verifier = new FirebaseAdminTokenVerifier(authVerification);
  assert.equal(authVerification.getVerificationMode(), 'FAIL_CLOSED_UNCONFIGURED');
  await assert.rejects(() => verifier.verifyIdToken('any.token.here'), UnauthorizedException);
});

test('P0-01 FirebaseAdminTokenVerifier verifies valid token with checkRevoked=true and canonical role', async () => {
  const authVerification = new AuthVerificationService();
  const verifier = new FirebaseAdminTokenVerifier(authVerification);
  let capturedCheckRevoked = false;

  verifier.configureAuthForTest(
    {
      async verifyIdToken(_token, checkRevoked) {
        capturedCheckRevoked = Boolean(checkRevoked);
        return {
          uid: 'fb-uid-123',
          iss: EXPECTED_ISS,
          aud: PROJECT_ID,
          role: PlatformRole.PATIENT,
          countryCode: 'ae',
        };
      },
    },
    PROJECT_ID,
  );

  assert.equal(authVerification.getVerificationMode(), 'VERIFIER_CONFIGURED');
  const controller = new AuthController(new AuditService(), authVerification);
  const result = await controller.getSession({
    headers: { authorization: 'Bearer valid.signed.firebase.token' },
  });

  assert.equal(capturedCheckRevoked, true);
  assert.equal(result.authenticated, true);
  assert.equal(result.user.id, 'fb-uid-123');
  assert.equal(result.user.role, PlatformRole.PATIENT);
  assert.equal(result.user.countryCode, 'AE');
  assert.equal(result.user.issuer, EXPECTED_ISS);
});

test('P0-01 FirebaseAdminTokenVerifier rejects revoked, wrong-issuer, missing-uid, and invalid-role tokens', async () => {
  const authVerification = new AuthVerificationService();
  const verifier = new FirebaseAdminTokenVerifier(authVerification);

  // Revoked / expired error from SDK
  verifier.configureAuthForTest(
    {
      async verifyIdToken() {
        throw new Error('auth/id-token-revoked');
      },
    },
    PROJECT_ID,
  );
  await assert.rejects(() => verifier.verifyIdToken('revoked.token'), UnauthorizedException);

  // Issuer mismatch
  verifier.configureAuthForTest(
    {
      async verifyIdToken() {
        return {
          uid: 'u1',
          iss: 'https://securetoken.google.com/wrong-project',
          aud: PROJECT_ID,
          role: PlatformRole.PATIENT,
        };
      },
    },
    PROJECT_ID,
  );
  await assert.rejects(() => verifier.verifyIdToken('wrong-iss.token'), UnauthorizedException);

  // Audience missing
  verifier.configureAuthForTest(
    {
      async verifyIdToken() {
        return {
          uid: 'u1',
          iss: EXPECTED_ISS,
          role: PlatformRole.PATIENT,
        };
      },
    },
    PROJECT_ID,
  );
  await assert.rejects(() => verifier.verifyIdToken('missing-aud.token'), UnauthorizedException);

  // Audience empty
  verifier.configureAuthForTest(
    {
      async verifyIdToken() {
        return {
          uid: 'u1',
          iss: EXPECTED_ISS,
          aud: '   ',
          role: PlatformRole.PATIENT,
        };
      },
    },
    PROJECT_ID,
  );
  await assert.rejects(() => verifier.verifyIdToken('empty-aud.token'), UnauthorizedException);

  // Audience malformed (non-string)
  verifier.configureAuthForTest(
    {
      async verifyIdToken() {
        return {
          uid: 'u1',
          iss: EXPECTED_ISS,
          aud: [PROJECT_ID],
          role: PlatformRole.PATIENT,
        };
      },
    },
    PROJECT_ID,
  );
  await assert.rejects(() => verifier.verifyIdToken('malformed-aud.token'), UnauthorizedException);

  // Audience mismatch
  verifier.configureAuthForTest(
    {
      async verifyIdToken() {
        return {
          uid: 'u1',
          iss: EXPECTED_ISS,
          aud: 'wrong-project-id',
          role: PlatformRole.PATIENT,
        };
      },
    },
    PROJECT_ID,
  );
  await assert.rejects(() => verifier.verifyIdToken('wrong-aud.token'), UnauthorizedException);

  // Missing canonical role claim (never silently defaults to PATIENT)
  verifier.configureAuthForTest(
    {
      async verifyIdToken() {
        return {
          uid: 'u1',
          iss: EXPECTED_ISS,
          aud: PROJECT_ID,
        };
      },
    },
    PROJECT_ID,
  );
  await assert.rejects(() => verifier.verifyIdToken('no-role.token'), UnauthorizedException);

  // Invalid role claim
  verifier.configureAuthForTest(
    {
      async verifyIdToken() {
        return {
          uid: 'u1',
          iss: EXPECTED_ISS,
          aud: PROJECT_ID,
          role: 'SUPER_HACKER',
        };
      },
    },
    PROJECT_ID,
  );
  await assert.rejects(() => verifier.verifyIdToken('bad-role.token'), UnauthorizedException);

  // Missing uid
  verifier.configureAuthForTest(
    {
      async verifyIdToken() {
        return {
          uid: '',
          iss: EXPECTED_ISS,
          aud: PROJECT_ID,
          role: PlatformRole.PATIENT,
        };
      },
    },
    PROJECT_ID,
  );
  await assert.rejects(() => verifier.verifyIdToken('no-uid.token'), UnauthorizedException);
});
