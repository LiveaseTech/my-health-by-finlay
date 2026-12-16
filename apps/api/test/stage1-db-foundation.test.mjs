import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { NestFactory } from '@nestjs/core';
import { PrismaClient } from '@prisma/client';
import request from 'supertest';
import { AppModule } from '../dist/app.module.js';
import { PrismaService } from '../dist/prisma/prisma.service.js';
import { runDemoSeed } from '../prisma/seed.demo.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const API_ROOT = path.resolve(__dirname, '..');
const ENV_PATH = path.join(API_ROOT, '.env');

const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '::1']);

const EXPECTED_CONNECTIONS = {
  DATABASE_URL: {
    expectedRole: 'finlay_app',
    expectedDb: 'my_health_finlay_dev',
    purpose: 'runtime-dev',
  },
  MIGRATION_DATABASE_URL: {
    expectedRole: 'finlay_migrator',
    expectedDb: 'my_health_finlay_dev',
    purpose: 'migration-dev',
  },
  TEST_APP_DATABASE_URL: {
    expectedRole: 'finlay_app',
    expectedDb: 'my_health_finlay_test',
    purpose: 'runtime-test',
  },
  TEST_DATABASE_URL: {
    expectedRole: 'finlay_migrator',
    expectedDb: 'my_health_finlay_test',
    purpose: 'migration-test',
  },
};

function loadPrivateEnvMap() {
  if (!fs.existsSync(ENV_PATH)) {
    throw new Error('Missing private apps/api/.env required for local Stage 1 verification.');
  }
  const map = {};
  const lines = fs.readFileSync(ENV_PATH, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const match = /^\s*([A-Z0-9_]+)=(.*)$/.exec(line);
    if (match) {
      map[match[1]] = match[2].trim();
    }
  }
  return map;
}

function validateDbConnectionSpec(key, rawUrl) {
  const rule = EXPECTED_CONNECTIONS[key];
  if (!rule) {
    throw new Error(`Unknown DB connection key: ${key}`);
  }
  if (!rawUrl) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error(`Invalid database URL format for ${key}`);
  }
  const dbName = parsed.pathname.replace(/^\//, '');
  if (!LOOPBACK_HOSTS.has(parsed.hostname)) {
    throw new Error(
      `${key} must target loopback only (127.0.0.1, localhost, or ::1); got ${parsed.hostname}`,
    );
  }
  if (parsed.username !== rule.expectedRole) {
    throw new Error(
      `${key} must use role ${rule.expectedRole}; got ${parsed.username || '<empty>'}`,
    );
  }
  if (dbName !== rule.expectedDb) {
    throw new Error(
      `${key} must target database ${rule.expectedDb}; got ${dbName || '<empty>'}`,
    );
  }
  return {
    key,
    host: parsed.hostname,
    role: parsed.username,
    dbName,
    rawUrl,
  };
}

function validateAllFourConnections(envMap) {
  const validated = {};
  for (const key of Object.keys(EXPECTED_CONNECTIONS)) {
    validated[key] = validateDbConnectionSpec(key, envMap[key]);
  }
  return validated;
}

function getErrorSignature(err) {
  const metaCode = err && typeof err === 'object' && err.meta ? String(err.meta.code ?? '') : '';
  const metaMsg = err && typeof err === 'object' && err.meta ? String(err.meta.message ?? '') : '';
  const msg = err instanceof Error ? err.message : String(err);
  return `${metaCode} ${metaMsg} ${msg}`;
}

const envMap = loadPrivateEnvMap();
const validated = validateAllFourConnections(envMap);

test('Fail-closed preflight validates all 4 DB connections and rejects invalid/cross-wired URLs', async () => {
  // Missing variable
  assert.throws(
    () => validateAllFourConnections({ ...envMap, TEST_APP_DATABASE_URL: '' }),
    /Missing required environment variable: TEST_APP_DATABASE_URL/,
  );

  // Non-loopback host rejected
  assert.throws(
    () =>
      validateDbConnectionSpec(
        'TEST_APP_DATABASE_URL',
        'postgresql://finlay_app:placeholder@db.prod.example.com:5432/my_health_finlay_test',
      ),
    /must target loopback only/,
  );

  // Development URL targeting test DB rejected
  assert.throws(
    () =>
      validateDbConnectionSpec(
        'DATABASE_URL',
        'postgresql://finlay_app:placeholder@127.0.0.1:5432/my_health_finlay_test',
      ),
    /must target database my_health_finlay_dev/,
  );

  // Test URL targeting dev DB rejected
  assert.throws(
    () =>
      validateDbConnectionSpec(
        'TEST_APP_DATABASE_URL',
        'postgresql://finlay_app:placeholder@127.0.0.1:5432/my_health_finlay_dev',
      ),
    /must target database my_health_finlay_test/,
  );

  // Runtime URL using migrator role rejected
  assert.throws(
    () =>
      validateDbConnectionSpec(
        'TEST_APP_DATABASE_URL',
        'postgresql://finlay_migrator:placeholder@127.0.0.1:5432/my_health_finlay_test',
      ),
    /must use role finlay_app/,
  );

  // Live SELECT current_user, current_database() verification for all 4 URLs
  for (const spec of Object.values(validated)) {
    const client = new PrismaClient({ datasourceUrl: spec.rawUrl });
    try {
      const rows = await client.$queryRawUnsafe(
        'SELECT current_user AS usr, current_database() AS db',
      );
      assert.equal(rows[0].usr, spec.role, `${spec.key} live user mismatch`);
      assert.equal(rows[0].db, spec.dbName, `${spec.key} live database mismatch`);
    } finally {
      await client.$disconnect();
    }
  }
});

test('Application role (finlay_app) is blocked from DDL, audit mutations, and trigger tampering on my_health_finlay_test', async () => {
  const appTestClient = new PrismaClient({
    datasourceUrl: validated.TEST_APP_DATABASE_URL.rawUrl,
  });

  try {
    // 1. Forbidden schema DDL must fail with insufficient privilege (42501)
    await assert.rejects(
      () =>
        appTestClient.$executeRawUnsafe(
          'CREATE TABLE public._stage1_forbidden_ddl_test (id int)',
        ),
      (err) => {
        const sig = getErrorSignature(err);
        return sig.includes('42501') || /permission denied/i.test(sig);
      },
    );

    // 2. Append-only audit INSERT + SELECT must succeed for finlay_app
    const inserted = await appTestClient.auditRecord.create({
      data: {
        action: 'STAGE1_APP_ROLE_APPEND_TEST',
        resourceType: 'SecurityVerification',
        metadataJson: { testCase: 'append_allowed' },
      },
    });
    const fetched = await appTestClient.auditRecord.findUnique({
      where: { id: inserted.id },
    });
    assert.equal(fetched?.id, inserted.id);

    // 3. UPDATE, DELETE, TRUNCATE must be denied for finlay_app (42501)
    await assert.rejects(
      () =>
        appTestClient.$executeRawUnsafe(
          `UPDATE "audit_records" SET action = 'TAMPERED' WHERE id = '${inserted.id}'`,
        ),
      (err) => {
        const sig = getErrorSignature(err);
        return sig.includes('42501') || /permission denied/i.test(sig);
      },
    );

    await assert.rejects(
      () =>
        appTestClient.$executeRawUnsafe(
          `DELETE FROM "audit_records" WHERE id = '${inserted.id}'`,
        ),
      (err) => {
        const sig = getErrorSignature(err);
        return sig.includes('42501') || /permission denied/i.test(sig);
      },
    );

    await assert.rejects(
      () => appTestClient.$executeRawUnsafe('TRUNCATE TABLE "audit_records"'),
      (err) => {
        const sig = getErrorSignature(err);
        return sig.includes('42501') || /permission denied/i.test(sig);
      },
    );

    // 4. All four trigger disable/drop tampering commands must fail with insufficient privilege (42501)
    const triggerTamperSqls = [
      'ALTER TABLE "audit_records" DISABLE TRIGGER trg_audit_records_no_update_delete',
      'DROP TRIGGER trg_audit_records_no_update_delete ON "audit_records"',
      'ALTER TABLE "audit_records" DISABLE TRIGGER trg_audit_records_no_truncate',
      'DROP TRIGGER trg_audit_records_no_truncate ON "audit_records"',
    ];
    for (const sql of triggerTamperSqls) {
      await assert.rejects(
        () => appTestClient.$executeRawUnsafe(sql),
        (err) => {
          const sig = getErrorSignature(err);
          return sig.includes('42501') || /must be owner|permission denied/i.test(sig);
        },
        `Expected insufficient privilege rejection for: ${sql}`,
      );
    }
  } finally {
    await appTestClient.$disconnect();
  }
});

test('Migration role (finlay_migrator) is blocked from UPDATE, DELETE, and TRUNCATE by enabled PostgreSQL triggers', async () => {
  const migTestClient = new PrismaClient({
    datasourceUrl: validated.TEST_DATABASE_URL.rawUrl,
  });

  try {
    const triggers = await migTestClient.$queryRawUnsafe(
      `SELECT tgname, tgenabled::text AS enabled
       FROM pg_trigger
       WHERE tgrelid = 'public.audit_records'::regclass AND NOT tgisinternal
       ORDER BY tgname`,
    );
    assert.deepEqual(triggers, [
      { tgname: 'trg_audit_records_no_truncate', enabled: 'O' },
      { tgname: 'trg_audit_records_no_update_delete', enabled: 'O' },
    ]);

    const anyAudit = await migTestClient.auditRecord.findFirst();
    assert.ok(anyAudit?.id, 'Expected at least one audit_records row to verify trigger');

    await assert.rejects(
      () =>
        migTestClient.$executeRawUnsafe(
          `UPDATE "audit_records" SET action = 'TAMPERED_BY_MIGRATOR' WHERE id = '${anyAudit.id}'`,
        ),
      (err) => {
        const sig = getErrorSignature(err);
        return sig.includes('55000') || /audit_records is append-only/i.test(sig);
      },
    );

    await assert.rejects(
      () =>
        migTestClient.$executeRawUnsafe(
          `DELETE FROM "audit_records" WHERE id = '${anyAudit.id}'`,
        ),
      (err) => {
        const sig = getErrorSignature(err);
        return sig.includes('55000') || /audit_records is append-only/i.test(sig);
      },
    );

    await assert.rejects(
      () => migTestClient.$executeRawUnsafe('TRUNCATE TABLE "audit_records"'),
      (err) => {
        const sig = getErrorSignature(err);
        return sig.includes('55000') || /audit_records is append-only/i.test(sig);
      },
    );
  } finally {
    await migTestClient.$disconnect();
  }
});

test('Idempotent fictional demo seed and finlay_app relational persistence on my_health_finlay_test', async () => {
  const run1 = await runDemoSeed(validated.TEST_DATABASE_URL.rawUrl);
  const run2 = await runDemoSeed(validated.TEST_DATABASE_URL.rawUrl);
  assert.deepEqual(run1, run2);
  assert.equal(run1.roles, 18);

  const appClient = new PrismaClient({
    datasourceUrl: validated.TEST_APP_DATABASE_URL.rawUrl,
  });
  let createdUserId = null;
  let createdSosId = null;
  let createdProfileId = null;

  try {
    const users = await appClient.user.findMany({ select: { email: true } });
    for (const u of users) {
      assert.equal(
        u.email.endsWith('@example.invalid'),
        true,
        `Seed/test users must use fictional @example.invalid domain, found ${u.email}`,
      );
    }

    const tempUser = await appClient.user.create({
      data: {
        email: `stage1.verify.${Date.now()}@example.invalid`,
        fullName: 'Stage 1 Verification Patient',
        primaryRole: 'PATIENT',
        countryCode: 'AE',
      },
    });
    createdUserId = tempUser.id;

    const tempProfile = await appClient.patientProfile.create({
      data: {
        userId: tempUser.id,
        healthId: `FNL-TEST-${Date.now()}`,
        countryCode: 'AE',
        emergencyContactPreference: 'LIVING_ALONE_ADD_LATER',
      },
    });
    createdProfileId = tempProfile.id;

    const concern = await appClient.healthConcern.create({
      data: {
        patientProfileId: tempProfile.id,
        title: 'Concurrent Verification Concern',
        primaryBodyZone: 'HEAD_NECK',
        priority: 'MILD',
      },
    });

    const symptom = await appClient.symptomRecord.create({
      data: {
        patientProfileId: tempProfile.id,
        healthConcernId: concern.id,
        bodyZone: 'HEAD_NECK',
        painType: 'THROBBING',
        severity: 'MILD',
        durationLabel: 'TODAY',
        answersJson: { triggeredByScreenTime: true },
        sourceType: 'PATIENT_REPORTED',
        verificationStatus: 'UNVERIFIED',
      },
    });

    const revision = await appClient.symptomRecordRevision.create({
      data: {
        symptomRecordId: symptom.id,
        versionNo: 1,
        editedByUserId: tempUser.id,
        changeReason: 'Test persistence check',
        snapshotJson: { severity: 'MILD' },
      },
    });
    assert.equal(revision.versionNo, 1);

    const sos = await appClient.patientSosEvent.create({
      data: {
        patientProfileId: tempProfile.id,
        dispatchMode: 'DISCREET_SILENT_ALERT',
        status: 'SOS_ALERT',
      },
    });
    createdSosId = sos.id;

    const readBack = await appClient.patientProfile.findUnique({
      where: { id: createdProfileId },
      include: { healthConcerns: true, patientSosEvents: true },
    });
    assert.equal(readBack?.healthConcerns.length, 1);
    assert.equal(readBack?.patientSosEvents[0]?.dispatchMode, 'DISCREET_SILENT_ALERT');
  } finally {
    if (createdSosId) {
      await appClient.patientSosEvent.deleteMany({ where: { id: createdSosId } });
    }
    if (createdUserId) {
      await appClient.user.deleteMany({ where: { id: createdUserId } });
    }
    await appClient.$disconnect();
  }
});

test('NestJS AppModule boots with TEST_APP_DATABASE_URL (finlay_app) and passes supertest HTTP health check', async () => {
  const prevDbUrl = process.env.DATABASE_URL;
  const prevMigUrl = process.env.MIGRATION_DATABASE_URL;
  process.env.DATABASE_URL = validated.TEST_APP_DATABASE_URL.rawUrl;
  delete process.env.MIGRATION_DATABASE_URL;

  const app = await NestFactory.create(AppModule, { logger: false });
  await app.init();

  try {
    const prismaService = app.get(PrismaService);
    const live = await prismaService.$queryRawUnsafe(
      'SELECT current_user AS usr, current_database() AS db',
    );
    assert.equal(live[0].usr, 'finlay_app');
    assert.equal(live[0].db, 'my_health_finlay_test');

    const res = await request(app.getHttpServer()).get('/health').expect(200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.service, 'my-health-by-finlay-api');
    assert.equal(res.body.apiVersion, 'v1');
    assert.equal(res.body.launchAccess, 'FREE');
  } finally {
    await app.close();
    if (prevDbUrl === undefined) {
      delete process.env.DATABASE_URL;
    } else {
      process.env.DATABASE_URL = prevDbUrl;
    }
    if (prevMigUrl !== undefined) {
      process.env.MIGRATION_DATABASE_URL = prevMigUrl;
    }
  }
});
