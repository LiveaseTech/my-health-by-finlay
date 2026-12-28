import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import {
  AllergyKind,
  AllergySeverity,
  AppointmentStatus,
  MembershipStatus,
  MobilityDispatchStatus,
  MobilityServiceType,
  OrganisationType,
  PharmacyFulfilmentStatus,
  PlatformRole,
  PrismaClient,
} from '@prisma/client';
import {
  LiveWorkflowsService,
  NON_CLINICAL_MOBILITY_NOTICE,
} from '../dist/care-network/live-workflows.service.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ENV_PATH = path.resolve(__dirname, '../.env');

function loadTestAppDatabaseUrl() {
  if (process.env.TEST_APP_DATABASE_URL) {
    return process.env.TEST_APP_DATABASE_URL;
  }
  if (!fs.existsSync(ENV_PATH)) {
    throw new Error('Missing apps/api/.env for live PostgreSQL workflow tests.');
  }
  const lines = fs.readFileSync(ENV_PATH, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const match = /^\s*TEST_APP_DATABASE_URL=(.*)$/.exec(line);
    if (match) {
      return match[1].trim();
    }
  }
  throw new Error('Missing TEST_APP_DATABASE_URL in apps/api/.env');
}

function createTestPrisma() {
  const url = loadTestAppDatabaseUrl();
  const parsed = new URL(url);
  assert.equal(parsed.pathname.replace(/^\//, ''), 'my_health_finlay_test');
  return new PrismaClient({
    datasources: { db: { url } },
  });
}

test('Live DB workflows: Appointments lifecycle, ownership isolation, and atomic audit + outbox', async () => {
  const prisma = createTestPrisma();
  const service = new LiveWorkflowsService(prisma);
  const runId = randomUUID().slice(0, 8);
  const createdUserIds = [];

  try {
    const patientA = await prisma.user.create({
      data: {
        email: `wf-patient-a-${runId}@example.invalid`,
        fullName: 'Test Patient A',
        primaryRole: PlatformRole.PATIENT,
        countryCode: 'AE',
      },
    });
    createdUserIds.push(patientA.id);

    const patientB = await prisma.user.create({
      data: {
        email: `wf-patient-b-${runId}@example.invalid`,
        fullName: 'Test Patient B',
        primaryRole: PlatformRole.PATIENT,
        countryCode: 'AE',
      },
    });
    createdUserIds.push(patientB.id);

    const clinician = await prisma.user.create({
      data: {
        email: `wf-clinician-${runId}@example.invalid`,
        fullName: 'Dr. Test Clinician',
        primaryRole: PlatformRole.CLINICIAN,
        countryCode: 'AE',
      },
    });
    createdUserIds.push(clinician.id);

    const actorA = { id: patientA.id, role: PlatformRole.PATIENT, countryCode: 'AE' };
    const actorB = { id: patientB.id, role: PlatformRole.PATIENT, countryCode: 'AE' };
    const actorDoc = { id: clinician.id, role: PlatformRole.CLINICIAN, countryCode: 'AE' };

    // Patient A creates appointment
    const appt = await service.createAppointment(actorA, {
      facilityName: 'Finlay Clinic Dubai',
      clinician: 'Dr. Test Clinician',
      countryCode: 'ae',
      scheduledFor: '2027-01-15T10:00:00.000Z',
    });
    assert.equal(appt.status, AppointmentStatus.REQUESTED);
    assert.equal(appt.countryCode, 'AE');
    assert.equal(appt.userId, patientA.id);

    // Patient B cannot see or cancel Patient A's appointment
    const listB = await service.listAppointments(actorB);
    assert.equal(listB.some((row) => row.id === appt.id), false);
    await assert.rejects(
      () =>
        service.transitionAppointmentStatus(actorB, appt.id, {
          status: AppointmentStatus.CANCELLED,
        }),
      ForbiddenException,
    );

    // Patient A cannot self-confirm
    await assert.rejects(
      () =>
        service.transitionAppointmentStatus(actorA, appt.id, {
          status: AppointmentStatus.CONFIRMED,
        }),
      ForbiddenException,
    );

    // Invalid transition: REQUESTED -> COMPLETED must fail
    await assert.rejects(
      () =>
        service.transitionAppointmentStatus(actorDoc, appt.id, {
          status: AppointmentStatus.COMPLETED,
        }),
      BadRequestException,
    );

    // Valid flow: REQUESTED -> CONFIRMED -> COMPLETED
    const confirmed = await service.transitionAppointmentStatus(actorDoc, appt.id, {
      status: AppointmentStatus.CONFIRMED,
    });
    assert.equal(confirmed.status, AppointmentStatus.CONFIRMED);

    const completed = await service.transitionAppointmentStatus(actorDoc, appt.id, {
      status: AppointmentStatus.COMPLETED,
    });
    assert.equal(completed.status, AppointmentStatus.COMPLETED);

    // Verify atomic AuditRecord + NotificationOutbox rows exist for all 3 transitions
    const audits = await prisma.auditRecord.findMany({
      where: { resourceType: 'Appointment', resourceId: appt.id },
    });
    assert.equal(audits.length, 3);

    const outbox = await prisma.notificationOutbox.findMany({
      where: { deduplicationKey: { startsWith: `appt:${appt.id}:` } },
    });
    assert.equal(outbox.length, 3);
  } finally {
    await prisma.notificationOutbox.deleteMany({
      where: { deduplicationKey: { startsWith: 'appt:' }, recipientUserId: { in: createdUserIds } },
    });
    await prisma.appointment.deleteMany({ where: { userId: { in: createdUserIds } } });
    await prisma.$disconnect();
  }
});

test('Live DB workflows: Pharmacy fulfilment exposes MEDICINE allergies only, enforces tenant isolation and transitions', async () => {
  const prisma = createTestPrisma();
  const service = new LiveWorkflowsService(prisma);
  const runId = randomUUID().slice(0, 8);
  let orgAId = null;
  let orgBId = null;
  let patientUserId = null;
  let clinicianUserId = null;
  let pharmAUserId = null;
  let pharmBUserId = null;
  let fulfilmentId = null;

  try {
    const orgA = await prisma.organisation.create({
      data: {
        name: `Pharmacy A ${runId}`,
        organisationType: OrganisationType.PHARMACY,
        countryCode: 'AE',
      },
    });
    orgAId = orgA.id;

    const orgB = await prisma.organisation.create({
      data: {
        name: `Pharmacy B ${runId}`,
        organisationType: OrganisationType.PHARMACY,
        countryCode: 'AE',
      },
    });
    orgBId = orgB.id;

    const patientUser = await prisma.user.create({
      data: {
        email: `wf-rx-patient-${runId}@example.invalid`,
        fullName: 'Rx Patient',
        primaryRole: PlatformRole.PATIENT,
        countryCode: 'AE',
      },
    });
    patientUserId = patientUser.id;

    const clinicianUser = await prisma.user.create({
      data: {
        email: `wf-rx-doc-${runId}@example.invalid`,
        fullName: 'Rx Clinician',
        primaryRole: PlatformRole.CLINICIAN,
        countryCode: 'AE',
      },
    });
    clinicianUserId = clinicianUser.id;

    const pharmAUser = await prisma.user.create({
      data: {
        email: `wf-pharm-a-${runId}@example.invalid`,
        fullName: 'Pharmacist A',
        primaryRole: PlatformRole.PHARMACY_VENDOR,
        countryCode: 'AE',
      },
    });
    pharmAUserId = pharmAUser.id;

    const pharmBUser = await prisma.user.create({
      data: {
        email: `wf-pharm-b-${runId}@example.invalid`,
        fullName: 'Pharmacist B',
        primaryRole: PlatformRole.PHARMACY_VENDOR,
        countryCode: 'AE',
      },
    });
    pharmBUserId = pharmBUser.id;

    await prisma.organisationMembership.createMany({
      data: [
        { userId: pharmAUser.id, organisationId: orgA.id, status: MembershipStatus.ACTIVE },
        { userId: pharmBUser.id, organisationId: orgB.id, status: MembershipStatus.ACTIVE },
      ],
    });

    const profile = await prisma.patientProfile.create({
      data: {
        userId: patientUser.id,
        healthId: `HLTH-WF-${runId}`,
        countryCode: 'AE',
        bloodGroup: 'O+',
      },
    });

    // Seed BOTH a MEDICINE allergy (must be visible) and a FOOD allergy (must NEVER be visible)
    await prisma.allergy.createMany({
      data: [
        {
          patientProfileId: profile.id,
          kind: AllergyKind.MEDICINE,
          allergenName: 'Penicillin',
          severity: AllergySeverity.SEVERE,
          reactionNote: 'Confidential reaction note — must not leak',
        },
        {
          patientProfileId: profile.id,
          kind: AllergyKind.FOOD,
          allergenName: 'Peanuts',
          severity: AllergySeverity.MODERATE,
          reactionNote: 'Food allergy — must never appear to pharmacy',
        },
      ],
    });

    const concern = await prisma.healthConcern.create({
      data: {
        patientProfileId: profile.id,
        title: 'Test Concern',
        primaryBodyZone: 'THROAT',
      },
    });

    const consultation = await prisma.consultation.create({
      data: {
        patientProfileId: profile.id,
        clinicianUserId: clinicianUser.id,
        clinicalNotes: 'Secret clinical note — must not leak to pharmacy',
        startedAt: new Date(),
      },
    });

    const plan = await prisma.treatmentPlan.create({
      data: {
        patientProfileId: profile.id,
        consultationId: consultation.id,
        healthConcernId: concern.id,
        planSummary: 'Secret treatment plan summary',
      },
    });

    const rx = await prisma.prescription.create({
      data: {
        patientProfileId: profile.id,
        treatmentPlanId: plan.id,
        signedByUserId: clinicianUser.id,
        medicineName: 'Demo Amoxicillin 500mg',
        dosageSchedule: 'Demo instruction only',
        courseDays: 5,
        countryCode: 'AE',
      },
    });

    const fulfilment = await prisma.pharmacyFulfilment.create({
      data: {
        prescriptionId: rx.id,
        pharmacyOrganisationId: orgA.id,
        status: PharmacyFulfilmentStatus.QUEUED,
      },
    });
    fulfilmentId = fulfilment.id;

    const actorPharmA = { id: pharmAUser.id, role: PlatformRole.PHARMACY_VENDOR, countryCode: 'AE' };
    const actorPharmB = { id: pharmBUser.id, role: PlatformRole.PHARMACY_VENDOR, countryCode: 'AE' };

    // Tenant isolation: Pharmacy B cannot see or mutate Pharmacy A's fulfilment
    const listB = await service.listFulfilments(actorPharmB);
    assert.equal(listB.some((row) => row.id === fulfilment.id), false);
    await assert.rejects(
      () =>
        service.transitionFulfilmentStatus(actorPharmB, fulfilment.id, {
          status: PharmacyFulfilmentStatus.PREPARING,
        }),
      ForbiddenException,
    );

    // Strict DTO allowlist: ONLY MEDICINE allergy allergenName & severity, ZERO food allergy or notes
    const listA = await service.listFulfilments(actorPharmA);
    const mine = listA.find((row) => row.id === fulfilment.id);
    assert.ok(mine);
    assert.deepEqual(mine.medicineAllergies, [
      { allergenName: 'Penicillin', severity: 'SEVERE' },
    ]);
    const serialized = JSON.stringify(mine);
    assert.equal(serialized.includes('Peanuts'), false);
    assert.equal(serialized.includes('Confidential reaction note'), false);
    assert.equal(serialized.includes('Secret clinical note'), false);
    assert.equal(serialized.includes('bloodGroup'), false);

    // Invalid jump QUEUED -> DELIVERED rejected
    await assert.rejects(
      () =>
        service.transitionFulfilmentStatus(actorPharmA, fulfilment.id, {
          status: PharmacyFulfilmentStatus.DELIVERED,
        }),
      BadRequestException,
    );

    // Valid flow: QUEUED -> ALLERGY_CHECK_HOLD -> PREPARING -> OUT_FOR_DELIVERY -> DELIVERED
    const held = await service.transitionFulfilmentStatus(actorPharmA, fulfilment.id, {
      status: PharmacyFulfilmentStatus.ALLERGY_CHECK_HOLD,
      allergyConflictFlag: 'PENICILLIN_CLASS_REVIEW',
    });
    assert.equal(held.status, PharmacyFulfilmentStatus.ALLERGY_CHECK_HOLD);

    const prep = await service.transitionFulfilmentStatus(actorPharmA, fulfilment.id, {
      status: PharmacyFulfilmentStatus.PREPARING,
      batchNumber: 'DEMO-BATCH-1',
    });
    assert.equal(prep.status, PharmacyFulfilmentStatus.PREPARING);

    const out = await service.transitionFulfilmentStatus(actorPharmA, fulfilment.id, {
      status: PharmacyFulfilmentStatus.OUT_FOR_DELIVERY,
      externalCourierRef: 'COURIER-42',
    });
    assert.equal(out.status, PharmacyFulfilmentStatus.OUT_FOR_DELIVERY);
    assert.ok(out.dispatchedAt);

    const done = await service.transitionFulfilmentStatus(actorPharmA, fulfilment.id, {
      status: PharmacyFulfilmentStatus.DELIVERED,
    });
    assert.equal(done.status, PharmacyFulfilmentStatus.DELIVERED);

    const audits = await prisma.auditRecord.findMany({
      where: { resourceType: 'PharmacyFulfilment', resourceId: fulfilment.id },
    });
    assert.equal(audits.length, 4);

    const outbox = await prisma.notificationOutbox.findMany({
      where: { deduplicationKey: { startsWith: `pharm:${fulfilment.id}:` } },
    });
    assert.equal(outbox.length, 4);
  } finally {
    if (fulfilmentId) {
      await prisma.notificationOutbox.deleteMany({
        where: { deduplicationKey: { startsWith: `pharm:${fulfilmentId}:` } },
      });
    }
    const orgIds = [orgAId, orgBId].filter(Boolean);
    if (orgIds.length) {
      await prisma.organisation.deleteMany({ where: { id: { in: orgIds } } });
    }
    await prisma.$disconnect();
  }
});

test('Live DB workflows: Mobility rejects AMBULANCE (OD-P4-03), enforces zero PHI, and audits transitions', async () => {
  const prisma = createTestPrisma();
  const service = new LiveWorkflowsService(prisma);
  const runId = randomUUID().slice(0, 8);
  let orgId = null;
  let patientUserId = null;
  let vendorUserId = null;
  let orderId = null;

  try {
    const org = await prisma.organisation.create({
      data: {
        name: `Mobility Fleet ${runId}`,
        organisationType: OrganisationType.MOBILITY_FLEET,
        countryCode: 'AE',
      },
    });
    orgId = org.id;

    const patientUser = await prisma.user.create({
      data: {
        email: `wf-mob-patient-${runId}@example.invalid`,
        fullName: 'Mobility Patient',
        primaryRole: PlatformRole.PATIENT,
        countryCode: 'AE',
      },
    });
    patientUserId = patientUser.id;

    const vendorUser = await prisma.user.create({
      data: {
        email: `wf-mob-vendor-${runId}@example.invalid`,
        fullName: 'Mobility Coordinator',
        primaryRole: PlatformRole.MOBILITY_VENDOR,
        countryCode: 'AE',
      },
    });
    vendorUserId = vendorUser.id;

    await prisma.organisationMembership.create({
      data: {
        userId: vendorUser.id,
        organisationId: org.id,
        status: MembershipStatus.ACTIVE,
      },
    });

    await prisma.patientProfile.create({
      data: {
        userId: patientUser.id,
        healthId: `HLTH-MOB-${runId}`,
        countryCode: 'AE',
        bloodGroup: 'AB-',
      },
    });

    const actorPatient = { id: patientUser.id, role: PlatformRole.PATIENT, countryCode: 'AE' };
    const actorVendor = { id: vendorUser.id, role: PlatformRole.MOBILITY_VENDOR, countryCode: 'AE' };

    // OD-P4-03: AMBULANCE MUST be rejected
    await assert.rejects(
      () =>
        service.createMobilityOrder(actorPatient, {
          serviceType: MobilityServiceType.AMBULANCE,
          countryCode: 'AE',
          pickupSummary: 'Home gate',
          destinationSummary: 'Clinic entrance',
        }),
      BadRequestException,
    );

    // Valid WHEELCHAIR_CAR order created
    const created = await service.createMobilityOrder(actorPatient, {
      serviceType: MobilityServiceType.WHEELCHAIR_CAR,
      countryCode: 'AE',
      pickupSummary: 'Building 4 lobby',
      destinationSummary: 'Outpatient Clinic Gate 2',
    });
    orderId = created.id;
    assert.equal(created.status, MobilityDispatchStatus.REQUESTED);
    assert.equal(created.nonClinicalNotice, NON_CLINICAL_MOBILITY_NOTICE);

    // Assign vendor org (simulating dispatch router)
    await prisma.mobilityDispatchOrder.update({
      where: { id: created.id },
      data: { mobilityOrganisationId: org.id },
    });

    // Zero PHI check on vendor view
    const vendorList = await service.listMobilityOrders(actorVendor);
    const assigned = vendorList.find((row) => row.id === created.id);
    assert.ok(assigned);
    const serialized = JSON.stringify(assigned);
    assert.equal(serialized.includes('patientProfileId'), false);
    assert.equal(serialized.includes('AB-'), false);
    assert.equal(serialized.includes('bloodGroup'), false);
    assert.equal(serialized.includes(`HLTH-MOB-${runId}`), false);

    // Valid transitions: REQUESTED -> ACCEPTED -> EN_ROUTE -> ARRIVED -> COMPLETED
    const accepted = await service.transitionMobilityOrderStatus(actorVendor, created.id, {
      status: MobilityDispatchStatus.ACCEPTED,
      externalPartnerRef: 'FLEET-001',
    });
    assert.equal(accepted.status, MobilityDispatchStatus.ACCEPTED);

    const enRoute = await service.transitionMobilityOrderStatus(actorVendor, created.id, {
      status: MobilityDispatchStatus.EN_ROUTE,
    });
    assert.equal(enRoute.status, MobilityDispatchStatus.EN_ROUTE);

    const arrived = await service.transitionMobilityOrderStatus(actorVendor, created.id, {
      status: MobilityDispatchStatus.ARRIVED,
    });
    assert.equal(arrived.status, MobilityDispatchStatus.ARRIVED);

    const completed = await service.transitionMobilityOrderStatus(actorVendor, created.id, {
      status: MobilityDispatchStatus.COMPLETED,
    });
    assert.equal(completed.status, MobilityDispatchStatus.COMPLETED);

    // Verify 5 AuditRecord + 5 NotificationOutbox rows (1 create + 4 transitions)
    const audits = await prisma.auditRecord.findMany({
      where: { resourceType: 'MobilityDispatchOrder', resourceId: created.id },
    });
    assert.equal(audits.length, 5);

    const outbox = await prisma.notificationOutbox.findMany({
      where: { deduplicationKey: { startsWith: `mob:${created.id}:` } },
    });
    assert.equal(outbox.length, 5);
  } finally {
    if (orderId) {
      await prisma.notificationOutbox.deleteMany({
        where: { deduplicationKey: { startsWith: `mob:${orderId}:` } },
      });
      await prisma.mobilityDispatchOrder.deleteMany({ where: { id: orderId } });
    }
    if (orgId) {
      await prisma.organisation.deleteMany({ where: { id: orgId } });
    }
    await prisma.$disconnect();
  }
});
