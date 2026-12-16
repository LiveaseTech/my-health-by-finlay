import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const REPO_ROOT = path.resolve(process.cwd());
const MOBILE_ROOT = fs.existsSync(path.join(REPO_ROOT, 'app'))
  ? REPO_ROOT
  : path.join(REPO_ROOT, 'apps/mobile');

test('all five non-patient mobile role screens exist with StepGuideBanner and zero passwords', () => {
  const roleScreens = [
    'app/roles/caregiver.tsx',
    'app/roles/clinician.tsx',
    'app/roles/pharmacy.tsx',
    'app/roles/mobility.tsx',
    'app/roles/wellness.tsx',
  ];

  for (const rel of roleScreens) {
    const full = path.join(MOBILE_ROOT, rel);
    assert.equal(fs.existsSync(full), true, `Missing mobile role screen: ${rel}`);
    const content = fs.readFileSync(full, 'utf8');
    assert.match(content, /<StepGuideBanner\b/, `Missing StepGuideBanner in ${rel}`);
    assert.doesNotMatch(content, /secureTextEntry/, `Password input disallowed in ${rel}`);
    assert.doesNotMatch(content, /owner-console|\/admin/, `Owner console must not appear in ${rel}`);
  }
});

test('biometric resume lock and role switching are wired safely into _layout, index, home, and more', () => {
  const layoutContent = fs.readFileSync(path.join(MOBILE_ROOT, 'app/_layout.tsx'), 'utf8');
  const indexContent = fs.readFileSync(path.join(MOBILE_ROOT, 'app/index.tsx'), 'utf8');
  const homeContent = fs.readFileSync(path.join(MOBILE_ROOT, 'app/(tabs)/home.tsx'), 'utf8');
  const moreContent = fs.readFileSync(path.join(MOBILE_ROOT, 'app/(tabs)/more.tsx'), 'utf8');

  assert.match(layoutContent, /BiometricResumeGate/);
  assert.match(layoutContent, /promptBiometricUnlock/);
  assert.match(indexContent, /ROLE_OPTIONS/);
  assert.doesNotMatch(indexContent, /owner-console|Platform Owner/);
  assert.match(homeContent, /ROLE_ROUTE_MAP/);
  assert.match(moreContent, /Switch Workspace Role/);
});
