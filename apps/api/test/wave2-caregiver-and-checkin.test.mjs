import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CANONICAL_PERMISSIONS,
  CANONICAL_ROLE_CATALOGUE,
  CANONICAL_ROLES,
} from '../../../packages/shared-domain/dist/roles.js';
import { CheckInEscalationService } from '../dist/care-network/checkin-escalation.service.js';

test('OD-P4-01 / P0-04: 18 canonical roles, 24 permissions, FAMILY_CARER uses 6 dedicated delegated perms', () => {
  assert.equal(CANONICAL_ROLES.length, 18);
  assert.equal(CANONICAL_PERMISSIONS.length, 24);

  const carer = CANONICAL_ROLE_CATALOGUE.find((r) => r.role === 'FAMILY_CARER');
  assert.ok(carer);
  assert.equal(carer.defaultClinicalChartAccess, false);
  assert.equal(carer.defaultPermissions.includes('PATIENT_VAULT_READ_OWN'), false);
  assert.deepEqual([...carer.defaultPermissions], [
    'CAREGIVER_DELEGATED_READ',
    'CAREGIVER_CHECKIN_SUBMIT',
    'CAREGIVER_APPOINTMENT_MANAGE',
    'CAREGIVER_MED_REMINDER_VIEW',
    'CAREGIVER_MOBILITY_REQUEST',
    'CAREGIVER_SOS_TRIGGER',
  ]);

  const patient = CANONICAL_ROLE_CATALOGUE.find((r) => r.role === 'PATIENT');
  assert.ok(patient);
  assert.equal(patient.defaultPermissions.includes('CAREGIVER_CONSENT_MANAGE'), true);
});

test('CheckInEscalationService: med responses count as recent activity; no-meds checks every 48h', () => {
  const svc = new CheckInEscalationService();

  const sig = svc.recordMedicationActivitySignal('TAKEN', '2026-12-28T08:00:00Z');
  assert.equal(sig.countsAsCheckInActivity, true);
  assert.equal(sig.immediateHelpRequested, false);

  const help = svc.recordMedicationActivitySignal('NEED_ASSISTANCE', '2026-12-28T08:00:00Z');
  assert.equal(help.immediateHelpRequested, true);

  // With meds: 10h elapsed < 24h -> sufficient
  const medOk = svc.evaluateEscalation({
    patientDisplayName: 'Amina',
    hasActiveConfirmedMedications: true,
    lastActivityAtIso: '2026-12-28T00:00:00Z',
    nowIso: '2026-12-28T10:00:00Z',
    consentedRelativeIds: ['rel-1'],
    doctorOptInPatient: true,
    doctorClinicAccepted: true,
    welfarePartnerContracted: true,
    welfareOptInPatient: true,
    retryCount: 0,
    graceMinutesElapsed: 0,
  });
  assert.equal(medOk.stage, 'MEDICATION_ACTIVITY_SUFFICIENT');
  assert.equal(medOk.checkInIntervalHours, 24);
  assert.equal(medOk.notifyRelativeIds.length, 0);

  // Without meds: 30h elapsed < 48h -> sufficient (2-day cycle)
  const noMedOk = svc.evaluateEscalation({
    patientDisplayName: 'Tariq',
    hasActiveConfirmedMedications: false,
    lastActivityAtIso: '2026-12-27T00:00:00Z',
    nowIso: '2026-12-28T06:00:00Z',
    consentedRelativeIds: ['rel-1'],
    doctorOptInPatient: false,
    doctorClinicAccepted: false,
    welfarePartnerContracted: false,
    welfareOptInPatient: false,
    retryCount: 0,
    graceMinutesElapsed: 0,
  });
  assert.equal(noMedOk.stage, 'MEDICATION_ACTIVITY_SUFFICIENT');
  assert.equal(noMedOk.checkInIntervalHours, 48);

  // Without meds: 50h elapsed >= 48h -> retry reminder first
  const retry = svc.evaluateEscalation({
    patientDisplayName: 'Tariq',
    hasActiveConfirmedMedications: false,
    lastActivityAtIso: '2026-12-26T00:00:00Z',
    nowIso: '2026-12-28T02:00:00Z',
    consentedRelativeIds: ['rel-1'],
    doctorOptInPatient: false,
    doctorClinicAccepted: false,
    welfarePartnerContracted: false,
    welfareOptInPatient: false,
    retryCount: 0,
    graceMinutesElapsed: 0,
  });
  assert.equal(retry.stage, 'RETRY_PATIENT_REMINDER');
  assert.match(retry.disclaimer, /does NOT confirm an emergency/);
});

test('CheckInEscalationService: respects pause, consent, clinic acceptance and partner contracts', () => {
  const svc = new CheckInEscalationService();

  // Paused by user -> zero alerts
  const paused = svc.evaluateEscalation({
    patientDisplayName: 'Amina',
    hasActiveConfirmedMedications: false,
    lastActivityAtIso: '2026-12-20T00:00:00Z',
    nowIso: '2026-12-28T10:00:00Z',
    pausedUntilIso: '2026-12-30T00:00:00Z',
    consentedRelativeIds: ['rel-1'],
    doctorOptInPatient: true,
    doctorClinicAccepted: true,
    welfarePartnerContracted: true,
    welfareOptInPatient: true,
    retryCount: 3,
    graceMinutesElapsed: 500,
  });
  assert.equal(paused.stage, 'PAUSED_BY_USER');
  assert.equal(paused.notifyRelativeIds.length, 0);
  assert.equal(paused.notifyFavouriteDoctor, false);
  assert.equal(paused.notifyWelfarePartner, false);

  // Doctor opted in by patient BUT clinic not accepted -> does NOT notify doctor
  const relOnly = svc.evaluateEscalation({
    patientDisplayName: 'Amina',
    hasActiveConfirmedMedications: false,
    lastActivityAtIso: '2026-12-25T00:00:00Z',
    nowIso: '2026-12-28T10:00:00Z',
    consentedRelativeIds: ['rel-1', 'rel-2'],
    doctorOptInPatient: true,
    doctorClinicAccepted: false,
    welfarePartnerContracted: false,
    welfareOptInPatient: true,
    retryCount: 2,
    graceMinutesElapsed: 400,
  });
  assert.equal(relOnly.stage, 'ESCALATE_CONSENTED_RELATIVES');
  assert.deepEqual(relOnly.notifyRelativeIds, ['rel-1', 'rel-2']);
  assert.equal(relOnly.notifyFavouriteDoctor, false);
  assert.equal(relOnly.notifyWelfarePartner, false);

  // Full opt-in + accepted clinic + contracted welfare partner -> all notified honestly
  const full = svc.evaluateEscalation({
    patientDisplayName: 'Amina',
    hasActiveConfirmedMedications: true,
    lastActivityAtIso: '2026-12-27T00:00:00Z',
    nowIso: '2026-12-28T10:00:00Z',
    consentedRelativeIds: ['rel-1'],
    doctorOptInPatient: true,
    doctorClinicAccepted: true,
    welfarePartnerContracted: true,
    welfareOptInPatient: true,
    retryCount: 2,
    graceMinutesElapsed: 360,
  });
  assert.equal(full.stage, 'ESCALATE_CONTRACTED_WELFARE_PARTNER');
  assert.equal(full.notifyFavouriteDoctor, true);
  assert.equal(full.notifyWelfarePartner, true);
  assert.match(full.disclaimer, /does not dispatch ambulances/i);
});
