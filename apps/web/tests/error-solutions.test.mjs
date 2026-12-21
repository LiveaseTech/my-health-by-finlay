import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  buildAuthErrorSolution,
  buildFirestoreErrorSolution,
} from '../src/lib/error-solutions.ts';
import {
  BODY_ZONES,
  getAngleForSide,
  getSideFromAngle,
} from '../src/lib/care-loop.ts';
import { CARE_DIRECTORY_OPTIONS } from '../src/lib/daily-checkin.ts';
import { getWebScreenGuide } from '../src/lib/screen-guides.ts';

const REPO_ROOT = path.resolve(process.cwd());

test('buildAuthErrorSolution returns step-by-step steps for cancelled, expired, permission, config, and network errors', () => {
  for (const category of [
    'cancelled',
    'expired',
    'permission',
    'configuration',
    'network',
    'unknown',
  ]) {
    const solution = buildAuthErrorSolution(
      category,
      'Sample error message',
      category === 'expired',
    );
    assert.ok(solution.title.length > 0);
    assert.ok(solution.whatHappened.length > 0);
    assert.ok(solution.whyItHappened.length > 0);
    assert.equal(solution.steps.length >= 3, true, `Expected >=3 steps for ${category}`);
  }
});

test('buildFirestoreErrorSolution provides clear offline, permission, and fallback steps', () => {
  const offline = buildFirestoreErrorSolution({
    isOffline: true,
    isPermissionDenied: false,
    message: 'Offline',
  });
  assert.equal(offline.steps.length >= 3, true);
  assert.equal(offline.secondaryLink?.href, '/');

  const denied = buildFirestoreErrorSolution({
    isOffline: false,
    isPermissionDenied: true,
    message: 'Denied',
  });
  assert.equal(denied.steps.length >= 3, true);
  assert.equal(denied.secondaryLink?.href, '/login');
});

test('ErrorGuidanceModal is wired into web auth, query banner, dashboard tiles, and mobile screens', () => {
  const wiredFiles = [
    'apps/web/src/features/auth/AuthPanel.tsx',
    'apps/web/src/components/ui/QueryStateBanner.tsx',
    'apps/web/src/components/dashboard/DashboardTilesGrid.tsx',
    'apps/web/src/app/error.tsx',
    'apps/mobile/app/services/schemes.tsx',
    'apps/mobile/app/services/records.tsx',
    'apps/mobile/app/services/family.tsx',
    'apps/mobile/app/services/mobility.tsx',
  ];

  for (const relPath of wiredFiles) {
    const content = fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8');
    assert.match(
      content,
      /<ErrorGuidanceModal\b/,
      `Expected <ErrorGuidanceModal> in ${relPath}`,
    );
  }
});

test('getWebScreenGuide provides quick navigation options and section explanations for every route', () => {
  for (const route of [
    '/',
    '/dashboard',
    '/records',
    '/daily-care',
    '/login',
    '/partner/clinician/login',
    '/insights',
    '/health-tips',
    '/more',
    '/partners',
    '/admin',
  ]) {
    const guide = getWebScreenGuide(route);
    assert.ok(guide.screenTitle.length > 0);
    assert.ok(guide.welcomeQuestion.length > 0);
    assert.equal(guide.quickOptions.length >= 2, true, `Missing quickOptions for ${route}`);
    assert.equal(guide.sections.length >= 1, true, `Missing sections for ${route}`);
  }

  for (const patientRoute of [
    '/dashboard',
    '/records',
    '/daily-care',
    '/login',
    '/insights',
    '/health-tips',
    '/more',
    '/unknown-patient-route',
  ]) {
    const guide = getWebScreenGuide(patientRoute);
    for (const option of guide.quickOptions) {
      assert.doesNotMatch(
        option.href,
        /\/partners|\/partner\/|\/admin|\/owner-console/,
        `Patient route ${patientRoute} leaked restricted link ${option.href}`,
      );
    }
  }

  for (const careOption of CARE_DIRECTORY_OPTIONS) {
    assert.doesNotMatch(
      careOption.href,
      /\/partners|\/partner\/|\/admin|\/owner-console/,
      `CARE_DIRECTORY_OPTIONS.${careOption.id} leaked restricted link ${careOption.href}`,
    );
  }

  const appShell = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/web/src/components/layout/AppShell.tsx'),
    'utf8',
  );
  assert.match(appShell, /<SmartScreenGuide\b/);

  const mobileLayout = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/mobile/app/_layout.tsx'),
    'utf8',
  );
  assert.match(mobileLayout, /<MobileScreenGuide\b/);
});

test('AppShell isolates navigation per portal and Records Share page exists', () => {
  const appShell = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/web/src/components/layout/AppShell.tsx'),
    'utf8',
  );
  assert.match(appShell, /PATIENT_NAV_ITEMS/);
  assert.match(appShell, /PATIENT_NAV_ITEMS[\s\S]{0,120}href:\s*'\/daily-care'/);
  assert.match(appShell, /PARTNER_NAV_ITEMS/);
  assert.match(appShell, /OWNER_NAV_ITEMS/);
  assert.doesNotMatch(appShell, /PUBLIC_USER_PORTALS/);

  const recordsPage = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/web/src/app/records/page.tsx'),
    'utf8',
  );
  assert.match(recordsPage, /Share Safely Now/);
});

test('3D BodyExplorer supports touch drag-and-tap without organ pictures, and DoctorFollowUpPanel covers Re-Prescribe states', () => {
  assert.equal(BODY_ZONES.length >= 6, true);
  assert.equal(getSideFromAngle(getAngleForSide('front')), 'front');
  assert.equal(getSideFromAngle(getAngleForSide('right')), 'right');
  assert.equal(getSideFromAngle(getAngleForSide('back')), 'back');
  assert.equal(getSideFromAngle(getAngleForSide('left')), 'left');

  const bodyExplorer = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/web/src/components/care/BodyExplorer3D.tsx'),
    'utf8',
  );
  assert.match(bodyExplorer, /onPointerDown/);
  assert.match(bodyExplorer, /onAddPin/);
  assert.match(bodyExplorer, /ZoomIn/);
  assert.match(bodyExplorer, /ZoomOut/);
  assert.match(bodyExplorer, /male-organs-xray\.jpg/);
  assert.match(bodyExplorer, /male-side-right\.jpg/);
  assert.match(bodyExplorer, /male-back\.jpg/);
  assert.match(bodyExplorer, /female-xray-full\.jpg/);
  assert.match(bodyExplorer, /female-side-right\.jpg/);
  assert.match(bodyExplorer, /female-back\.jpg/);
  assert.doesNotMatch(bodyExplorer, /rotateY\(/);
  assert.doesNotMatch(bodyExplorer, /ORGAN_PICTORIALS/);

  const doctorPanel = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/web/src/components/care/DoctorFollowUpPanel.tsx'),
    'utf8',
  );
  assert.match(doctorPanel, /Re-Prescribe/);
  assert.match(doctorPanel, /Ask for Visit/);

  const mobileBodyCheck = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/mobile/app/services/body-check.tsx'),
    'utf8',
  );
  assert.match(mobileBodyCheck, /<MobileBodyStage\b/);
  assert.match(mobileBodyCheck, /Still Problem/);

  const mobileGuidedLib = fs.readFileSync(
    path.join(REPO_ROOT, 'apps/mobile/src/lib/guided-body.ts'),
    'utf8',
  );
  assert.match(mobileGuidedLib, /male-side-right\.jpg/);
  assert.match(mobileGuidedLib, /female-side-right\.jpg/);
  assert.doesNotMatch(mobileGuidedLib, /scaleX:\s*0\.72/);
});
