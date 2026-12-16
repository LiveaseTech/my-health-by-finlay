import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  CARE_DIRECTORY_OPTIONS,
  FOOD_ALLERGY_TRIGGERS,
  FOOD_OPTIONS,
  KNOWN_SYMPTOMS,
  MEDICINE_ALLERGY_CLASSES,
  analyzeSymptomPersistence,
  detectDefaultWindow,
  evaluateDailyPatterns,
  getSymptomsForBodyZone,
} from '../src/lib/daily-checkin.ts';
import {
  NEARBY_DOCTORS_DIRECTORY,
  filterNearbyDoctors,
  mapRecommendedSpecialtyToId,
} from '../src/lib/nearby-doctors.ts';
import { getWebScreenGuide } from '../src/lib/screen-guides.ts';

const REPO_ROOT = path.resolve(process.cwd());

function makeEntry(overrides = {}) {
  return {
    id: `entry-${Math.random()}`,
    timestamp: '08:00 AM',
    dateKey: '2026-12-16',
    responder: 'patient',
    windowId: 'wake_up',
    symptomIds: [],
    feelingGood: false,
    resolution: 'none',
    foodIds: [],
    carePreference: 'medical_doctor',
    optionalNote: '',
    ...overrides,
  };
}

test('daily-checkin catalogs provide comprehensive tap-only symptoms, foods, and care directory entries', () => {
  assert.equal(KNOWN_SYMPTOMS.length >= 18, true);
  assert.equal(FOOD_OPTIONS.length >= 10, true);
  assert.equal(CARE_DIRECTORY_OPTIONS.length >= 8, true);

  assert.equal(
    fs.existsSync(path.join(REPO_ROOT, 'apps/web/src/app/daily-care/page.tsx')),
    true,
  );
  assert.equal(
    fs.existsSync(
      path.join(REPO_ROOT, 'apps/mobile/app/services/daily-checkin.tsx'),
    ),
    true,
  );
  const dailyGuide = getWebScreenGuide('/daily-care');
  assert.equal(dailyGuide.screenTitle, 'Daily Health & Food Check-In');
});

test('evaluateDailyPatterns escalates red-flag symptoms immediately and recommends medical_doctor', () => {
  const entries = [
    makeEntry({
      symptomIds: ['chest_tightness'],
      resolution: 'went_away_alone',
    }),
  ];
  const result = evaluateDailyPatterns(entries, 'ayurveda_traditional');
  assert.equal(result.urgency, 'urgent');
  assert.equal(result.recommendedCareIds.includes('medical_doctor'), true);
  assert.equal(result.recommendedCareIds.includes('ayurveda_traditional'), true);
  assert.equal(result.redFlagSymptoms.includes('Chest Tightness'), true);
});

test('evaluateDailyPatterns detects recurring self-resolved small symptoms for early clinical check-up', () => {
  const entries = [
    makeEntry({
      windowId: 'while_sleeping',
      symptomIds: ['stomach_pain'],
      resolution: 'went_away_alone',
      foodIds: ['spicy_fried'],
    }),
    makeEntry({
      windowId: 'evening',
      symptomIds: ['stomach_pain'],
      resolution: 'eased_by_home_remedy',
      foodIds: ['late_night_meal'],
    }),
  ];
  const result = evaluateDailyPatterns(entries, 'ayurveda_traditional');
  assert.equal(result.urgency, 'early_check');
  assert.equal(
    result.recurringSelfResolvedSymptoms.includes('Stomach / Abdominal Pain'),
    true,
  );
  assert.equal(result.recommendedCareIds.includes('medical_doctor'), true);
  assert.equal(result.recommendedCareIds.includes('nutritionist'), true);
  assert.equal(result.recommendedCareIds.includes('ayurveda_traditional'), true);
});

test('evaluateDailyPatterns suggests psychologist and exercise when stress or poor sleep appear', () => {
  const entries = [
    makeEntry({
      symptomIds: ['stress', 'poor_sleep'],
      resolution: 'still_present',
    }),
  ];
  const result = evaluateDailyPatterns(entries, 'psychologist');
  assert.equal(result.recommendedCareIds.includes('psychologist'), true);
  assert.equal(result.recommendedCareIds.includes('gym_exercise'), true);
});

test('analyzeSymptomPersistence calculates duration in days, cured state, and escalates non-medical symptoms lasting >=3 days', () => {
  const entries = [
    makeEntry({
      dateKey: '2026-12-10',
      symptomIds: ['headache'],
      medicalCareRequired: 'not_required',
      outcomeStatus: 'ongoing',
    }),
    makeEntry({
      dateKey: '2026-12-14',
      symptomIds: ['headache'],
      medicalCareRequired: 'not_required',
      outcomeStatus: 'ongoing',
    }),
    makeEntry({
      dateKey: '2026-12-11',
      symptomIds: ['fever'],
      medicalCareRequired: 'medical_needed',
      outcomeStatus: 'cured',
      curedDateKey: '2026-12-12',
    }),
  ];

  const persistence = analyzeSymptomPersistence(entries, '2026-12-16');
  const headache = persistence.find((p) => p.symptomId === 'headache');
  const fever = persistence.find((p) => p.symptomId === 'fever');

  assert.ok(headache);
  assert.equal(headache.daysPersisted, 7);
  assert.equal(headache.status, 'ongoing');
  assert.equal(headache.nonMedicalCount, 2);
  assert.equal(headache.needsAttention, true);

  assert.ok(fever);
  assert.equal(fever.status, 'cured');
  assert.equal(fever.curedDate, '2026-12-12');
  assert.equal(fever.daysPersisted, 2);
});

test('evaluateDailyPatterns flags continuing food allergies and unsafe still_taking medicine allergies', () => {
  assert.equal(FOOD_ALLERGY_TRIGGERS.length >= 8, true);
  assert.equal(MEDICINE_ALLERGY_CLASSES.length >= 6, true);

  const urgentMed = evaluateDailyPatterns(
    [],
    'medical_doctor',
    [],
    [
      {
        id: 'ma-1',
        classId: 'penicillin_antibiotics',
        medicineName: 'Amoxicillin',
        reactions: ['skin_rash'],
        status: 'still_taking',
        notedDate: '2026-12-16',
      },
    ],
  );
  assert.equal(urgentMed.urgency, 'urgent');

  const foodCheck = evaluateDailyPatterns(
    [],
    'medical_doctor',
    [
      {
        id: 'fa-1',
        triggerId: 'dairy',
        label: 'Milk / Dairy',
        reactions: ['stomach_pain'],
        status: 'continuing',
        notedDate: '2026-12-16',
      },
    ],
    [],
  );
  assert.equal(foodCheck.urgency, 'early_check');
  assert.equal(foodCheck.recommendedCareIds.includes('nutritionist'), true);
});

test('filterNearbyDoctors filters by specialty, availability, distance, and query', () => {
  const allAvail = filterNearbyDoctors(NEARBY_DOCTORS_DIRECTORY, {
    query: '',
    specialty: 'all',
    availableOnly: true,
    videoOnly: false,
    maxDistanceKm: 5,
  });
  assert.equal(allAvail.length >= 2, true);
  assert.equal(
    allAvail.every((d) => d.availability === 'available_now' && d.distanceKm <= 5),
    true,
  );

  const gastro = filterNearbyDoctors(NEARBY_DOCTORS_DIRECTORY, {
    query: 'noor',
    specialty: 'gastro',
    availableOnly: false,
    videoOnly: true,
    maxDistanceKm: null,
  });
  assert.equal(gastro.length, 1);
  assert.equal(gastro[0].specialtyId, 'gastro');
});

test('Daily Check-In embeds 3D Body pain-pin selector and maps zones to quick symptoms cleanly', () => {
  const abdomen = getSymptomsForBodyZone('abdomen').map((s) => s.id);
  assert.equal(abdomen.includes('stomach_pain'), true);
  assert.equal(abdomen.includes('acid_reflux'), true);

  const head = getSymptomsForBodyZone('head').map((s) => s.id);
  assert.equal(head.includes('headache'), true);

  const chest = getSymptomsForBodyZone('chest').map((s) => s.id);
  assert.equal(chest.includes('chest_tightness'), true);

  const fallback = getSymptomsForBodyZone('');
  assert.equal(fallback.length >= 6, true);

  assert.equal(detectDefaultWindow(7), 'wake_up');
  assert.equal(detectDefaultWindow(13), 'midday');
  assert.equal(detectDefaultWindow(19), 'evening');
  assert.equal(detectDefaultWindow(23), 'while_sleeping');

  const webDaily = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/web/src/components/care/DailyCheckInHub.tsx'),
    'utf8',
  );
  assert.match(webDaily, /<BodyExplorer3D\b/);
  assert.match(webDaily, /<GuidedDoctorInterview\b/);

  const mobileDaily = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/mobile/app/services/daily-checkin.tsx'),
    'utf8',
  );
  assert.match(mobileDaily, /<MobileBodyStage\b/);
  assert.match(mobileDaily, /<MobileGuidedInterview\b/);

  const mobileGuided = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/mobile/src/lib/guided-body.ts'),
    'utf8',
  );
  assert.match(mobileGuided, /male-side-right\.jpg/);
  assert.match(mobileGuided, /ZONE_INTERVIEW/);
});

test('Expanded 12 nearby specialties include Neurology, ENT, Dermatology, and Pulmonology', () => {
  for (const spec of ['neurology', 'ent', 'dermatology', 'pulmonology']) {
    const matches = filterNearbyDoctors(NEARBY_DOCTORS_DIRECTORY, {
      query: '',
      specialty: spec,
      availableOnly: false,
      videoOnly: false,
      maxDistanceKm: null,
    });
    assert.equal(matches.length >= 1, true, `Expected doctors for specialty ${spec}`);
  }
  assert.equal(mapRecommendedSpecialtyToId('Gastroenterology / General Physician'), 'gastro');
  assert.equal(mapRecommendedSpecialtyToId('Neurology / ENT / General Physician'), 'neurology');
  assert.equal(mapRecommendedSpecialtyToId('Dermatology / Internal Medicine'), 'dermatology');
});
