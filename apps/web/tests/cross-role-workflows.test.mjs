import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  advanceMobilityDispatchStatus,
  advancePrescriptionStatus,
  advanceWellnessReferralStatus,
  approveOrSuspendPartner,
  checkPrescriptionAllergyConflicts,
  createPrescriptionFromDoctor,
  createWellnessReferral,
  dispatchFromEmergencySos,
  loadPartnerRegistry,
} from '../src/lib/cross-role-workflows.ts';
import { USER_PORTALS, PUBLIC_USER_PORTALS } from '../src/features/auth/portals.ts';
import { getWebScreenGuide } from '../src/lib/screen-guides.ts';

const REPO_ROOT = path.resolve(process.cwd());
const WEB_SRC = fs.existsSync(path.join(REPO_ROOT, 'src'))
  ? path.join(REPO_ROOT, 'src')
  : path.join(REPO_ROOT, 'apps/web/src');

test('Prescription allergy screening blocks allergen classes and allows clean Pharmacy dispatch', () => {
  const allergyConflict = checkPrescriptionAllergyConflicts('Amoxicillin 500mg', [
    {
      id: 'med-1',
      classId: 'penicillin',
      medicineName: 'Penicillin / Amoxicillin',
      reactions: ['Hives', 'Rash'],
      status: 'avoid_forever',
      notedDate: '2026-12-16',
    },
  ]);
  assert.ok(allergyConflict?.includes('Penicillin'));

  const ordersWithWarning = createPrescriptionFromDoctor({
    patientName: 'Sabarish Nair',
    patientId: 'FIN-PT-1042',
    doctorName: 'Dr. Amina Al-Mansoor',
    medicineName: 'Amoxicillin 500mg',
    courseDays: 7,
    medicineAllergies: [
      {
        id: 'med-1',
        classId: 'penicillin',
        medicineName: 'Penicillin / Amoxicillin',
        reactions: ['Hives'],
        status: 'avoid_forever',
        notedDate: '2026-12-16',
      },
    ],
  });
  assert.equal(ordersWithWarning[0].status, 'PRESCRIBED');
  assert.ok(ordersWithWarning[0].allergyConflictWarning);

  const safeOrders = createPrescriptionFromDoctor({
    patientName: 'Sabarish Nair',
    patientId: 'FIN-PT-1042',
    doctorName: 'Dr. Amina Al-Mansoor',
    medicineName: 'Omeprazole 20mg',
    courseDays: 7,
    medicineAllergies: [],
  });
  assert.equal(safeOrders[0].status, 'ALLERGY_VERIFIED');
  assert.equal(safeOrders[0].allergyConflictWarning, undefined);

  const packed = advancePrescriptionStatus(safeOrders, safeOrders[0].id, 'PACKING');
  assert.equal(packed[0].status, 'PACKING');
  const delivered = advancePrescriptionStatus(packed, safeOrders[0].id, 'DELIVERED');
  assert.equal(delivered[0].status, 'DELIVERED');
});

test('Silent SOS broadcast routes into Mobility Dispatch and advances through trip stages', () => {
  const dispatches = dispatchFromEmergencySos({
    id: 'sos-1',
    patientId: 'pat-1',
    healthId: 'FIN-PT-1042',
    patientName: 'Sabarish Nair',
    reason: 'unresponsive_unconscious',
    triggeredAt: '10:15 AM',
    notifiedRelatives: ['Anita (+971 50 555 0102)'],
    notifiedDoctor: 'Dr. Amina',
    notifiedMobility: 'RapidCare EMS',
    silentNoCall: true,
  });

  assert.equal(dispatches[0].priority, 'EMERGENCY_SOS');
  assert.equal(dispatches[0].status, 'SOS_ALERT');

  const enRoute = advanceMobilityDispatchStatus(dispatches, dispatches[0].id, 'EN_ROUTE');
  assert.equal(enRoute[0].status, 'EN_ROUTE');
  const completed = advanceMobilityDispatchStatus(enRoute, dispatches[0].id, 'COMPLETED');
  assert.equal(completed[0].status, 'COMPLETED');
});

test('Wellness referral supports holistic flow and escalation back to Doctor, and Owner approves partner workspaces', () => {
  const referrals = createWellnessReferral({
    patientName: 'Sabarish Nair',
    patientId: 'FIN-PT-1042',
    category: 'Psychologist',
    referredBy: 'Dr. Amina',
    reasonSummary: 'Sleep recovery support',
  });
  assert.equal(referrals[0].status, 'REFERRED');

  const escalated = advanceWellnessReferralStatus(
    referrals,
    referrals[0].id,
    'ESCALATED_TO_DOCTOR',
    'New warning symptom',
  );
  assert.equal(escalated[0].status, 'ESCALATED_TO_DOCTOR');

  const initialPartners = loadPartnerRegistry();
  const pending = initialPartners.find((p) => p.status === 'PENDING');
  assert.ok(pending);
  const approved = approveOrSuspendPartner(initialPartners, pending.id, 'APPROVED', 'wellness-02');
  assert.equal(approved.find((p) => p.id === pending.id)?.status, 'APPROVED');
});

test('All dedicated role web routes, guides, and portal isolation exist without password fields', () => {
  const requiredRoutes = [
    'app/caregiver/page.tsx',
    'app/partner/clinician/page.tsx',
    'app/partner/pharmacy/page.tsx',
    'app/partner/mobility/page.tsx',
    'app/partner/wellness/page.tsx',
    'app/admin/page.tsx',
  ];

  for (const rel of requiredRoutes) {
    assert.equal(fs.existsSync(path.join(WEB_SRC, rel)), true, `Missing route: ${rel}`);
  }

  assert.equal(USER_PORTALS.clinician.destinationPath, '/partner/clinician');
  assert.equal(USER_PORTALS.pharmacy.destinationPath, '/partner/pharmacy');
  assert.equal(USER_PORTALS.mobility.destinationPath, '/partner/mobility');
  assert.equal(USER_PORTALS.owner.showInPublicDirectory, false);
  assert.equal(PUBLIC_USER_PORTALS.some((p) => p.id === 'owner'), false);

  for (const route of ['/caregiver', '/partner/clinician', '/partner/pharmacy', '/partner/mobility', '/partner/wellness']) {
    const guide = getWebScreenGuide(route);
    assert.ok(guide.screenTitle.length > 0);
  }

  const authPanelSource = fs.readFileSync(path.join(WEB_SRC, 'features/auth/AuthPanel.tsx'), 'utf8');
  assert.doesNotMatch(authPanelSource, /type="password"/);
});
