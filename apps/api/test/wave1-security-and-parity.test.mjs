import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { UnauthorizedException } from '@nestjs/common';
import { AuthVerificationService } from '../dist/auth/auth-verification.service.js';
import { loadAppConfig } from '../dist/config/app.config.js';

const REPO_ROOT = path.resolve(import.meta.dirname, '..', '..', '..');

test('P0-02: loadAppConfig defaults payments/subscriptions OFF and fails closed in production', () => {
  const devConfig = loadAppConfig({ NODE_ENV: 'development' });
  assert.equal(devConfig.paymentsEnabled, false);
  assert.equal(devConfig.subscriptionsEnforced, false);

  assert.throws(
    () => loadAppConfig({ NODE_ENV: 'production' }),
    /Fail-closed security configuration check failed/,
  );

  assert.throws(
    () =>
      loadAppConfig({
        NODE_ENV: 'production',
        DATABASE_URL: 'postgresql://example/db',
        CORS_ORIGIN: 'http://localhost:3000',
        AUTH_ISSUER: 'https://securetoken.google.com/example',
      }),
    /CORS_ORIGIN/,
  );

  assert.throws(
    () =>
      loadAppConfig({
        NODE_ENV: 'staging',
        DATABASE_URL: 'postgresql://example/db',
        CORS_ORIGIN: 'https://app.example.com',
        AUTH_ISSUER: 'https://securetoken.google.com/example',
        AI_ENCRYPTION_KEY: 'too-short',
      }),
    /AI_ENCRYPTION_KEY/,
  );

  const validProd = loadAppConfig({
    NODE_ENV: 'production',
    DATABASE_URL: 'postgresql://example/db',
    CORS_ORIGIN: 'https://app.example.com',
    AUTH_ISSUER: 'https://securetoken.google.com/example',
    AI_ENCRYPTION_KEY: 'a'.repeat(32),
  });
  assert.equal(validProd.paymentsEnabled, false);
  assert.equal(validProd.subscriptionsEnforced, false);
});

test('P0-01: AuthVerificationService fails closed without an accredited verifier', async () => {
  const service = new AuthVerificationService();
  assert.equal(service.getVerificationMode(), 'FAIL_CLOSED_UNCONFIGURED');
  await assert.rejects(() => service.verifyBearerHeader(undefined), UnauthorizedException);
  await assert.rejects(() => service.verifyBearerHeader('Basic abc'), UnauthorizedException);
  await assert.rejects(() => service.verifyBearerHeader('Bearer '), UnauthorizedException);
  await assert.rejects(
    () => service.verifyBearerHeader('Bearer forged.token.value'),
    UnauthorizedException,
  );
});

test('P0-05: roles.ts reflects OD-P4-02 (WELLNESS_PROVIDER false) and OD-P4-03 (no ambulance claim)', () => {
  const rolesSource = fs.readFileSync(
    path.join(REPO_ROOT, 'packages', 'shared-domain', 'src', 'roles.ts'),
    'utf8',
  );
  const wellnessMatch = rolesSource.match(/role:\s*'WELLNESS_PROVIDER'[\s\S]*?defaultClinicalChartAccess:\s*(true|false)/);
  assert.ok(wellnessMatch, 'WELLNESS_PROVIDER entry must exist');
  assert.equal(wellnessMatch[1], 'false');

  const mobilityMatch = rolesSource.match(/role:\s*'MOBILITY_VENDOR'[\s\S]*?responsibilities:\s*'([^']+)'/);
  assert.ok(mobilityMatch, 'MOBILITY_VENDOR entry must exist');
  assert.equal(/operates ambulances/i.test(mobilityMatch[1]), false);
  assert.match(mobilityMatch[1], /Does not dispatch ambulances/i);
});

test('P0-03: mobile servicesCatalog.ts and more.tsx reflect 18 canonical roles', () => {
  const catalogSource = fs.readFileSync(
    path.join(REPO_ROOT, 'apps', 'mobile', 'src', 'data', 'servicesCatalog.ts'),
    'utf8',
  );
  assert.match(catalogSource, /Healthcare & Service Partners \(7 Roles\)/);
  assert.match(catalogSource, /Doctor Assistant \/ Nurse Coordinator/);
  assert.match(catalogSource, /Wellness, Psychology & Allied Provider/);
  assert.match(catalogSource, /Independent Solo Practitioner/);

  const moreSource = fs.readFileSync(
    path.join(REPO_ROOT, 'apps', 'mobile', 'app', '(tabs)', 'more.tsx'),
    'utf8',
  );
  assert.match(moreSource, /\(18 Roles\)/);
  assert.doesNotMatch(moreSource, /\(17 Roles\)/);
});

test('P0-09: retired infinity SVGs removed and canonical JPGs exist', () => {
  const brandDir = path.join(REPO_ROOT, 'apps', 'web', 'public', 'brand');
  assert.equal(fs.existsSync(path.join(brandDir, 'my-health-icon.jpg')), true);
  assert.equal(fs.existsSync(path.join(brandDir, 'my-health-logo.jpg')), true);
  assert.equal(fs.existsSync(path.join(brandDir, 'app-icon.svg')), false);
  assert.equal(fs.existsSync(path.join(brandDir, 'logo-horizontal.svg')), false);
  assert.equal(fs.existsSync(path.join(brandDir, 'logo-mark.svg')), false);
  assert.equal(fs.existsSync(path.join(brandDir, 'logo-stacked.svg')), false);
});
