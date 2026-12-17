import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const REPO_ROOT = path.resolve(process.cwd());
const MOBILE_ROOT = fs.existsSync(path.join(REPO_ROOT, 'app'))
  ? REPO_ROOT
  : path.join(REPO_ROOT, 'apps/mobile');

function listMobileSourceFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listMobileSourceFiles(full));
    } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

function readMobileFile(relPath) {
  return fs.readFileSync(path.join(MOBILE_ROOT, relPath), 'utf8');
}

const FORBIDDEN_PATTERNS = [
  { label: 'unresponsive emergency claim', pattern: /\bUnresponsive Emergency\b/i },
  { label: 'unresponsive patient safety heading', pattern: /\bUnresponsive Patient Safety\b/i },
  { label: 'unconscious silent emergency prompt', pattern: /Silent Emergency if unconscious/i },
  { label: 'silent emergency SOS button', pattern: /Send Silent Emergency SOS/i },
  { label: 'trigger silent SOS claim', pattern: /trigger Silent SOS/i },
  { label: 'check silent SOS claim', pattern: /Check Silent SOS/i },
  { label: 'silent SOS dispatched/sent/active/ambulances claim', pattern: /Silent SOS\s+(Sent|Active|dispatched|ambulances|Patient Location)/i },
  { label: 'automatic 7-day relative alert claim', pattern: /7-Day Relative Alert Active/i },
  { label: 'automatic doctor alert claim', pattern: /urgent trips alert your doctor automatically/i },
  { label: 'unverified doctor/carer notification claim', pattern: /logged so your linked doctor and carers see your urgent request/i },
  { label: 'dispatch ambulance action claim', pattern: /\bDispatch Ambulance Now\b/i },
  { label: 'straight to ambulance dispatch claim', pattern: /links straight to ambulance dispatch/i },
  { label: 'live hospital EMS dispatch claim', pattern: /live hospital\s*&\s*Family Doctor dispatch link/i },
  { label: 'book verified ambulance claim', pattern: /Book verified ambulance/i },
  { label: 'guaranteed notification wording', pattern: /guaranteed (notification|delivery|ambulance|rescue)/i },
  { label: 'false local persistence claim on in-memory demo', pattern: /Manual SOS recorded locally/i },
];

test('mobile app/ and src/ contain zero unsupported emergency, silent SOS, or auto-alert claims', () => {
  const sourceFiles = [
    ...listMobileSourceFiles(path.join(MOBILE_ROOT, 'app')),
    ...listMobileSourceFiles(path.join(MOBILE_ROOT, 'src')),
  ];

  assert.ok(sourceFiles.length > 0, 'Expected mobile source files to scan');

  for (const filePath of sourceFiles) {
    const content = fs.readFileSync(filePath, 'utf8');
    const rel = path.relative(MOBILE_ROOT, filePath);
    for (const rule of FORBIDDEN_PATTERNS) {
      assert.doesNotMatch(
        content,
        rule.pattern,
        `Forbidden ${rule.label} found in ${rel}`,
      );
    }
  }
});

test('CareStateContext keeps scheduled transport data separate from in-memory SOS demo state', () => {
  const contextSrc = readMobileFile('src/context/CareStateContext.tsx');

  assert.match(contextSrc, /export interface ManualSosDemoState/);
  assert.match(contextSrc, /manualSosDemoState:\s*ManualSosDemoState \| null/);
  assert.match(contextSrc, /persistenceMode:\s*'IN_MEMORY_SESSION_DEMO'/);
  assert.match(contextSrc, /persistedLocally:\s*false/);
  assert.match(contextSrc, /externalNotificationSent:\s*false/);
  assert.match(contextSrc, /deliveryVerified:\s*false/);

  // Preserved public context APIs
  for (const exportedMember of [
    'sosSentAt',
    'triggerEmergencySos',
    'triggerMobileSosDispatch',
    'mobileMobilityJobs',
    'advanceMobileMobilityJob',
  ]) {
    assert.ok(
      contextSrc.includes(exportedMember),
      `Expected CareStateContext to preserve ${exportedMember}`,
    );
  }

  // triggerMobileSosDispatch must not push SOS records into mobileMobilityJobs
  const dispatchFnMatch = contextSrc.match(
    /function triggerMobileSosDispatch[\s\S]*?\n  \}/,
  );
  assert.ok(dispatchFnMatch, 'Expected triggerMobileSosDispatch function');
  assert.doesNotMatch(
    dispatchFnMatch[0],
    /setMobileMobilityJobs/,
    'triggerMobileSosDispatch must not repurpose transport jobs for SOS state',
  );
});

test('affected emergency, caregiver, and mobility files include honest EMS and local-preview disclosures', () => {
  const nonDispatchDisclaimer =
    'This app does not dispatch an ambulance. Contact local emergency services directly.';
  const externalPreviewNotice = 'Not sent externally in this local preview.';

  for (const rel of [
    'app/services/daily-checkin.tsx',
    'app/roles/caregiver.tsx',
    'src/data/servicesCatalog.ts',
    'app/roles/mobility.tsx',
    'app/services/mobility.tsx',
    'app/services/family-doctor.tsx',
  ]) {
    const content = readMobileFile(rel);
    assert.ok(
      content.includes(nonDispatchDisclaimer),
      `Missing ambulance non-dispatch disclaimer in ${rel}`,
    );
  }

  for (const rel of [
    'app/services/daily-checkin.tsx',
    'app/roles/caregiver.tsx',
    'app/services/mobility.tsx',
    'app/services/family-doctor.tsx',
  ]) {
    const content = readMobileFile(rel);
    assert.ok(
      content.includes(externalPreviewNotice),
      `Missing honest local-preview notification notice in ${rel}`,
    );
  }
});

test('legitimate manual emergency contacts, user-triggered SOS, caregiver consent, and mobility workflows remain preserved', () => {
  const dailyCheckIn = readMobileFile('app/services/daily-checkin.tsx');
  assert.ok(dailyCheckIn.includes('Emergency Contacts:'), 'Manual emergency contacts missing');
  assert.ok(dailyCheckIn.includes('+ Contact'), 'Add emergency contact control missing');
  assert.match(dailyCheckIn, /promptBiometricUnlock/, 'Biometric caregiver confirmation missing');
  assert.ok(dailyCheckIn.includes("I'm Okay"), "Manual 'I'm Okay' check-in missing");
  assert.match(dailyCheckIn, /Trigger Manual SOS Demo/, 'Manual SOS trigger missing');

  const caregiver = readMobileFile('app/roles/caregiver.tsx');
  assert.match(caregiver, /CARE_PATIENTS/, 'Multi-patient switcher missing');
  assert.match(caregiver, /promptBiometricUnlock/, 'Caregiver consent gate missing');
  assert.match(caregiver, /advanceMobilePrescription/, 'Caregiver refill approval missing');
  assert.match(caregiver, /triggerMobileSosDispatch/, 'User-triggered caregiver SOS missing');

  const catalog = readMobileFile('src/data/servicesCatalog.ts');
  for (const id of ["'ambulance'", "'wheelchair-car'", "'helpful-hands'"]) {
    assert.ok(catalog.includes(id), `Missing MOBILITY_OPTIONS id ${id} in servicesCatalog.ts`);
  }

  const mobilityRole = readMobileFile('app/roles/mobility.tsx');
  for (const status of ["'EN_ROUTE'", "'ARRIVED'", "'COMPLETED'"]) {
    assert.ok(mobilityRole.includes(status), `Missing partner progression ${status} in roles/mobility.tsx`);
  }

  const mobilityService = readMobileFile('app/services/mobility.tsx');
  assert.match(mobilityService, /ErrorGuidanceModal/, 'ErrorGuidanceModal missing in services/mobility.tsx');
  assert.ok(mobilityService.includes('Preview Mobility Request'), 'Mobility request preview button missing');

  const familyDoctor = readMobileFile('app/services/family-doctor.tsx');
  assert.match(familyDoctor, /assignFamilyDoctor/, 'Doctor assignment missing in services/family-doctor.tsx');
  assert.match(familyDoctor, /triggerEmergencySos/, 'Manual SOS trigger missing in services/family-doctor.tsx');
});
