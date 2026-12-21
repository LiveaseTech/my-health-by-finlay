import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BREAK_GLASS_ELIGIBLE_ROLES,
  BREAK_GLASS_MODES,
  CANONICAL_PERMISSIONS,
  CANONICAL_ROLE_CATALOGUE,
  CANONICAL_ROLES,
  CLINICAL_OUTCOME_STATUSES,
  EMERGENCY_DISPATCH_MODES,
  PATIENT_RECOVERY_STATUSES,
  RECORD_SOURCE_TYPES,
  hasDefaultClinicalAccess,
} from '../dist/index.js';

test('CANONICAL_ROLES defines exactly 18 distinct canonical roles with INDEPENDENT_PRACTITIONER', () => {
  assert.equal(CANONICAL_ROLES.length, 18);
  assert.equal(CANONICAL_ROLE_CATALOGUE.length, 18);
  assert.equal(new Set(CANONICAL_ROLES).size, 18);
  assert.equal(CANONICAL_ROLES.includes('INDEPENDENT_PRACTITIONER'), true);
  for (const role of CANONICAL_ROLES) {
    assert.equal(
      CANONICAL_ROLE_CATALOGUE.some((item) => item.role === role),
      true,
      `Missing role catalogue metadata for ${role}`,
    );
  }
});

test('Admin, engineering, hospital ops, pharmacy, and mobility roles never hold default clinical chart access', () => {
  const deniedRoles = [
    'SUPER_ADMIN',
    'OPS_ADMIN',
    'COMPLIANCE_ADMIN',
    'FINANCE_ADMIN',
    'SUPPORT_ADMIN',
    'LEAD_ARCHITECT',
    'BACKEND_ENGINEER',
    'APP_ENGINEER',
    'DEVOPS_SRE',
    'HOSPITAL_ADMIN',
    'PHARMACY_VENDOR',
    'MOBILITY_VENDOR',
  ];
  for (const role of deniedRoles) {
    assert.equal(hasDefaultClinicalAccess(role), false, `${role} must not have default clinical access`);
  }
  assert.equal(hasDefaultClinicalAccess('CLINICIAN'), true);
  assert.equal(hasDefaultClinicalAccess('INDEPENDENT_PRACTITIONER'), true);
});

test('Patient recovery states never include patient-asserted CURED and clinical outcomes remain separate', () => {
  assert.equal(PATIENT_RECOVERY_STATUSES.includes('CURED'), false);
  assert.equal(PATIENT_RECOVERY_STATUSES.includes('WORSENING'), true);
  assert.equal(PATIENT_RECOVERY_STATUSES.includes('SIDE_EFFECTS_REPORTED'), true);
  assert.equal(CLINICAL_OUTCOME_STATUSES.includes('CLINICALLY_RESOLVED'), true);
  assert.equal(RECORD_SOURCE_TYPES.includes('CLINICIAN_VERIFIED'), true);
});

test('Break-Glass eligibility restricts emergency clinical access strictly to licensed clinicians', () => {
  assert.deepEqual(BREAK_GLASS_MODES, ['APP_SOS_TRIGGERED', 'CLINICAL_EMERGENCY_NO_SOS']);
  assert.deepEqual(BREAK_GLASS_ELIGIBLE_ROLES, ['CLINICIAN', 'INDEPENDENT_PRACTITIONER']);
  assert.equal(EMERGENCY_DISPATCH_MODES.includes('DISCREET_SILENT_ALERT'), true);
  assert.equal(CANONICAL_PERMISSIONS.includes('PHARMACY_MEDICINE_ALLERGY_VIEW'), true);
});
