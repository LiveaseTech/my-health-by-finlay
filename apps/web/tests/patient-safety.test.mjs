import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  applySymptomRecordEdit,
  canModifySymptomRecord,
  deleteSymptomRecord,
  getBodyZoneRecommendations,
} from '../src/lib/daily-checkin.ts';
import {
  DEFAULT_REGISTERED_PATIENTS,
  addEmergencyContactToPatient,
  buildSilentEmergencyBroadcast,
  evaluateWellbeingCheckInStatus,
  generateSixDigitOtp,
  registerNewPatient,
  removeEmergencyContactFromPatient,
} from '../src/lib/patient-safety.ts';
import {
  PATIENT_COMMUNICATION_NOTICE,
  ZONE_INTERVIEW_CONFIG,
  buildGuidedAssessmentReport,
  buildProblemReportLine,
  buildStructuredCommunicationReport,
  getDoctorAnonymizedReferences,
  groupProblemLinesByPriority,
} from '../src/lib/guided-assessment.ts';

const REPO_ROOT = path.resolve(process.cwd());

function makeDailyEntry(overrides = {}) {
  return {
    id: `dci-${Math.random()}`,
    timestamp: '09:00 AM',
    dateKey: '2026-12-16',
    responder: 'patient',
    windowId: 'wake_up',
    symptomIds: ['headache'],
    feelingGood: false,
    resolution: 'still_present',
    medicalCareRequired: 'not_required',
    outcomeStatus: 'ongoing',
    foodIds: [],
    carePreference: 'medical_doctor',
    optionalNote: '',
    ...overrides,
  };
}

test('canModifySymptomRecord enforces 7-day edit/delete limit and locks older records permanently', () => {
  const nowMs = Date.parse('2026-12-16T12:00:00Z');
  const threeDaysOld = makeDailyEntry({
    id: 'recent-1',
    createdAtMs: nowMs - 3 * 24 * 60 * 60 * 1000,
  });
  const tenDaysOld = makeDailyEntry({
    id: 'locked-1',
    dateKey: '2026-12-01',
    createdAtMs: nowMs - 10 * 24 * 60 * 60 * 1000,
  });

  assert.equal(canModifySymptomRecord(threeDaysOld, nowMs).editable, true);
  assert.equal(canModifySymptomRecord(tenDaysOld, nowMs).editable, false);

  const afterEdit = applySymptomRecordEdit(
    [threeDaysOld, tenDaysOld],
    'locked-1',
    { outcomeStatus: 'cured' },
    nowMs,
  );
  assert.equal(
    afterEdit.find((e) => e.id === 'locked-1')?.outcomeStatus,
    'ongoing',
  );

  const afterDeleteAttempt = deleteSymptomRecord(
    [threeDaysOld, tenDaysOld],
    'locked-1',
    nowMs,
  );
  assert.equal(afterDeleteAttempt.length, 2);

  const afterRecentDelete = deleteSymptomRecord(
    [threeDaysOld, tenDaysOld],
    'recent-1',
    nowMs,
  );
  assert.equal(afterRecentDelete.length, 1);
  assert.equal(afterRecentDelete[0].id, 'locked-1');
});

test('getBodyZoneRecommendations keeps doctor optional for mild abdominal pain and requires doctor on Strong pain or Chest zone', () => {
  const mildAbdomen = getBodyZoneRecommendations('abdomen', 'Mild');
  assert.equal(mildAbdomen.visitDoctorRecommended, false);
  assert.equal(mildAbdomen.selfCareSteps.length >= 3, true);

  const strongAbdomen = getBodyZoneRecommendations('abdomen', 'Strong');
  assert.equal(strongAbdomen.visitDoctorRecommended, true);

  const mildChest = getBodyZoneRecommendations('chest', 'Mild');
  assert.equal(mildChest.visitDoctorRecommended, true);
});

test('registerNewPatient requires emergency contacts, generates unique ID, and silent SOS broadcasts to all care roles without calls', () => {
  assert.throws(
    () =>
      registerNewPatient(DEFAULT_REGISTERED_PATIENTS, {
        fullName: 'Riya Sharma',
        age: 29,
        gender: 'female',
        bloodGroup: 'B+',
        emergencyContacts: [],
      }),
    /emergency/i,
  );

  const { profile } = registerNewPatient(DEFAULT_REGISTERED_PATIENTS, {
    fullName: 'Riya Sharma',
    age: 29,
    gender: 'female',
    bloodGroup: 'B+',
    emergencyContacts: [
      { name: 'Vikram Sharma', relation: 'Sibling', phone: '+91-9876543210' },
    ],
  });
  assert.match(profile.healthId, /^FIN-PT-\d+/);
  assert.equal(profile.emergencyContacts.length, 1);

  const otp = generateSixDigitOtp();
  assert.equal(/^\d{6}$/.test(otp), true);

  const sos = buildSilentEmergencyBroadcast(profile, 'unresponsive_unconscious');
  assert.equal(sos.silentNoCall, true);
  assert.equal(sos.notifiedRelatives.length, 1);
  assert.ok(sos.notifiedDoctor.length > 0);
  assert.ok(sos.notifiedMobility.length > 0);
});

test('evaluateWellbeingCheckInStatus notifies relatives after 7 days inactive, respects voluntary pause, and stays compassionate', () => {
  const patient = DEFAULT_REGISTERED_PATIENTS[0];
  const staleEntry = makeDailyEntry({
    patientId: patient.id,
    dateKey: '2026-12-05',
  });

  const missed = evaluateWellbeingCheckInStatus(
    [staleEntry],
    patient,
    '2026-12-16',
  );
  assert.equal(missed.daysSinceLastRecord, 11);
  assert.equal(missed.notifyRelativesFor7DayGap, true);

  const pausedPatient = { ...patient, voluntaryPauseLogs: true };
  const paused = evaluateWellbeingCheckInStatus(
    [staleEntry],
    pausedPatient,
    '2026-12-16',
  );
  assert.equal(paused.notifyRelativesFor7DayGap, false);
  assert.equal(paused.voluntaryPaused, true);
  assert.match(paused.companionMessage, /Sister|Brother|Parent/i);
});

test('BodyExplorer3D prevents page scroll on wheel zoom and records page marks records permanent', () => {
  const explorer = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/web/src/components/care/BodyExplorer3D.tsx'),
    'utf8',
  );
  assert.match(explorer, /passive:\s*false/);
  assert.match(explorer, /overscroll-contain/);

  const recordsPage = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/web/src/app/records/page.tsx'),
    'utf8',
  );
  assert.match(recordsPage, /Permanent/);
});

test('3D Body Check and Daily Check-In provide 3x deeper zoom, drawing, 3-tab layout, and step-by-step guided interview', () => {
  const explorer = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/web/src/components/care/BodyExplorer3D.tsx'),
    'utf8',
  );
  assert.match(explorer, /MAX_ZOOM\s*=\s*7\.5/);
  assert.match(explorer, /Draw Pain/);
  assert.match(explorer, /Draw Swelling/);
  assert.match(explorer, /<polyline\b/);

  const interview = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/web/src/components/care/GuidedDoctorInterview.tsx'),
    'utf8',
  );
  assert.match(interview, /PAIN_TYPE_OPTIONS/);
  assert.match(interview, /2-3 Days/);

  const careLoop = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/web/src/components/care/PatientCareLoop.tsx'),
    'utf8',
  );
  assert.match(careLoop, /<GuidedDoctorInterview\b/);

  const dailyHub = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/web/src/components/care/DailyCheckInHub.tsx'),
    'utf8',
  );
  assert.match(dailyHub, /<GuidedDoctorInterview\b/);
  assert.match(dailyHub, /Body Check & Symptoms/);
  assert.match(dailyHub, /Foods & Allergies/);
  assert.match(dailyHub, /Duration & History/);

  const mobileStage = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/mobile/src/components/MobileBodyStage.tsx'),
    'utf8',
  );
  assert.match(mobileStage, /MAX_MOBILE_ZOOM\s*=\s*6/);
  assert.match(mobileStage, /Draw Pain/);
  assert.match(mobileStage, /Draw Swelling/);
  assert.match(mobileStage, /<Polyline\b/);

  const mobileInterview = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/mobile/src/components/MobileGuidedInterview.tsx'),
    'utf8',
  );
  assert.match(mobileInterview, /2-3 Days/);

  const mobileLib = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/mobile/src/lib/guided-body.ts'),
    'utf8',
  );
  assert.match(mobileLib, /Sharp \/ Stab/);
  assert.match(mobileLib, /Burning \/ Acid/);
});

test('ZONE_INTERVIEW_CONFIG and buildGuidedAssessmentReport ask case-by-case doctor questions and compute clear triage', () => {
  const backConfig = ZONE_INTERVIEW_CONFIG.back_spine;
  assert.match(backConfig.triggerQuestion, /back hurt most/i);
  assert.equal(backConfig.triggerOptions.some((o) => o.id === 'while_sitting'), true);
  assert.equal(backConfig.triggerOptions.some((o) => o.id === 'while_standing'), true);
  assert.equal(backConfig.triggerOptions.some((o) => o.id === 'when_moving'), true);

  const mildReport = buildGuidedAssessmentReport({
    zoneId: 'back_spine',
    layerId: 'muscle',
    triggerId: 'while_sitting',
    painTypeIds: ['cramp'],
    severity: 'Mild',
    duration: 'Today',
  });
  assert.equal(mildReport.triageLevel, 'self_care');
  assert.equal(mildReport.doctorOptional, true);
  assert.match(mildReport.summaryLine, /Back & Spine/);
  assert.match(mildReport.summaryLine, /While Sitting/);

  const urgentReport = buildGuidedAssessmentReport({
    zoneId: 'back_spine',
    layerId: 'bone_joint',
    triggerId: 'constant_numb',
    painTypeIds: ['tingling', 'sharp'],
    severity: 'Strong',
    duration: '1+ Week',
    hasSwellingDrawn: true,
  });
  assert.equal(urgentReport.triageLevel, 'visit_doctor_now');
  assert.equal(urgentReport.doctorOptional, false);
  assert.match(urgentReport.summaryLine, /Swelling Drawn/);
});

test('DoctorFollowUpPanel wires SOS alerts, medicine allergy prescription conflicts, separated problemLines, and per-line Doctor solutions/referrals', () => {
  const doctorPanel = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/web/src/components/care/DoctorFollowUpPanel.tsx'),
    'utf8',
  );
  assert.match(doctorPanel, /loadEmergencyBroadcasts/);
  assert.match(doctorPanel, /loadMedicineAllergies/);
  assert.match(doctorPanel, /analyzeSymptomPersistence/);
  assert.match(doctorPanel, /findMedicineAllergyConflicts/);
  assert.match(doctorPanel, /WARNING: Patient recorded an allergy/);
  assert.match(doctorPanel, /problemLines/);
  assert.match(doctorPanel, /getDoctorAnonymizedReferences/);
  assert.match(doctorPanel, /doctorResponse/);
  assert.match(doctorPanel, /referredSpecialty/);
  assert.match(doctorPanel, /DOCTOR_SPECIALTY_OPTIONS/);
});

test('Multi-problem communication reports keep concerns on separate lines, avoid conclusions, and link de-identified doctor pattern insights', () => {
  const line1 = buildProblemReportLine(
    {
      zoneId: 'back_spine',
      layerId: 'muscle',
      triggerId: 'while_sitting',
      painTypeIds: ['cramp'],
      severity: 'Moderate',
      duration: '2-3 Days',
      humanContextIds: ['eased_stretch'],
    },
    1,
  );
  const line2 = buildProblemReportLine(
    {
      zoneId: 'abdomen',
      layerId: 'internal',
      triggerId: 'after_meals',
      painTypeIds: ['burning'],
      severity: 'Mild',
      duration: 'Today',
      humanContextIds: ['after_food_med'],
    },
    2,
  );

  const report = buildStructuredCommunicationReport([line1, line2]);
  assert.equal(report.lines.length, 2);
  assert.match(report.lines[0].lineSummary, /^#1 Back & Spine/);
  assert.match(report.lines[1].lineSummary, /^#2 Stomach & Core/);
  assert.equal(report.patientNotice, PATIENT_COMMUNICATION_NOTICE);
  assert.match(report.patientNotice, /never diagnose/i);

  const refs = getDoctorAnonymizedReferences(report.lines);
  assert.equal(refs.some((r) => r.id === 'ref-back-gi'), true);
  assert.doesNotMatch(JSON.stringify(refs), /Aarav|Meera|FIN-PT/i);

  const mobileInterview = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/mobile/src/components/MobileGuidedInterview.tsx'),
    'utf8',
  );
  assert.match(mobileInterview, /Yes, Add Problem No\./);
  assert.match(mobileInterview, /MOBILE_COMMUNICATION_NOTICE/);

  const mobileLib = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/mobile/src/lib/guided-body.ts'),
    'utf8',
  );
  assert.match(mobileLib, /never diagnose/i);
});

test('Stomach and Head avoid muscle/bone questions, preserve written notes, and group priority levels with specialty categories', () => {
  const abdomenLabels = ZONE_INTERVIEW_CONFIG.abdomen.focusOptions
    .map((o) => o.label)
    .join(' ');
  const headLabels = ZONE_INTERVIEW_CONFIG.head.focusOptions
    .map((o) => o.label)
    .join(' ');

  assert.doesNotMatch(abdomenLabels, /muscle|bone/i);
  assert.doesNotMatch(headLabels, /muscle|bone/i);
  assert.match(abdomenLabels, /Acid Reflux/i);
  assert.match(headLabels, /Forehead|Sinus|Temple/i);

  const mildStomach = buildProblemReportLine(
    {
      zoneId: 'abdomen',
      focusId: 'upper_acid',
      triggerId: 'after_meals',
      painTypeIds: ['burning'],
      severity: 'Mild',
      duration: 'Today',
      patientOwnNote: 'After spicy lunch',
    },
    1,
  );
  const highHead = buildProblemReportLine(
    {
      zoneId: 'head',
      focusId: 'one_side_temple',
      triggerId: 'sudden_dizzy',
      painTypeIds: ['throbbing'],
      severity: 'Strong',
      duration: 'Today',
    },
    2,
  );
  const mediumBack = buildProblemReportLine(
    {
      zoneId: 'back_spine',
      focusId: 'muscle_stiff',
      triggerId: 'while_sitting',
      painTypeIds: ['cramp'],
      severity: 'Moderate',
      duration: '2-3 Days',
    },
    3,
  );

  assert.equal(mildStomach.patientOwnNote, 'After spicy lunch');
  assert.equal(mildStomach.priorityLevel, 'Mild');
  assert.match(mildStomach.recommendedSpecialty, /Gastroenterology/);

  assert.equal(highHead.priorityLevel, 'High');
  assert.match(highHead.recommendedSpecialty, /Neurology/);

  const grouped = groupProblemLinesByPriority([mildStomach, highHead, mediumBack]);
  assert.equal(grouped.high.length, 1);
  assert.equal(grouped.medium.length, 1);
  assert.equal(grouped.mild.length, 1);
  assert.equal(grouped.specialties.length, 3);
});

test('Emergency contacts editor enforces >=1 contact invariant and local sync + preview + records + i18n wiring exist', () => {
  let list = addEmergencyContactToPatient(DEFAULT_REGISTERED_PATIENTS, 'pat-1', {
    name: 'Ananya',
    relation: 'Sibling',
    phone: '+971-55-000-1111',
  });
  const p1AfterAdd = list.find((p) => p.id === 'pat-1');
  assert.equal(p1AfterAdd.emergencyContacts.length, 4);

  const firstId = p1AfterAdd.emergencyContacts[0].id;
  list = removeEmergencyContactFromPatient(list, 'pat-1', firstId);
  assert.equal(list.find((p) => p.id === 'pat-1').emergencyContacts.length, 3);

  const singleContactList = [
    {
      ...DEFAULT_REGISTERED_PATIENTS[0],
      emergencyContacts: [DEFAULT_REGISTERED_PATIENTS[0].emergencyContacts[0]],
    },
  ];
  assert.throws(
    () =>
      removeEmergencyContactFromPatient(
        singleContactList,
        singleContactList[0].id,
        singleContactList[0].emergencyContacts[0].id,
      ),
    /At least 1 emergency contact/,
  );

  const syncRoute = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/web/src/app/api/local-care-sync/route.ts'),
    'utf8',
  );
  assert.match(syncRoute, /force-dynamic/);

  const authGuard = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/web/src/features/auth/AuthGuard.tsx'),
    'utf8',
  );
  assert.match(authGuard, /Open Local Preview Console/);

  const recordsPage = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/web/src/app/records/page.tsx'),
    'utf8',
  );
  assert.match(recordsPage, /record-file-upload/);
  assert.match(recordsPage, /id="reminders"/);

  const webI18n = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/web/src/lib/i18n.tsx'),
    'utf8',
  );
  for (const key of ['turnTap', 'drawPain', 'drawSwelling', 'saveDailyRecord', 'noDiagnosisNotice']) {
    const matches = webI18n.match(new RegExp(`\\b${key}:`, 'g')) ?? [];
    assert.equal(matches.length >= 7, true, `Expected all 7 locales for key ${key}`);
  }
});
