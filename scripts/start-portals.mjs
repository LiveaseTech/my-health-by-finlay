import { spawn } from 'node:child_process';
import path from 'node:path';

const basePortRaw = Number.parseInt(process.env.PORTAL_BASE_PORT ?? '3000', 10);
const basePort = Number.isFinite(basePortRaw) && basePortRaw > 0 ? basePortRaw : 3000;

const PORTALS = [
  { name: 'Patient Portal', offset: 0, path: '/login', distDir: '.next-patient' },
  { name: 'Doctor Portal', offset: 1, path: '/partner/clinician/login', distDir: '.next-clinician' },
  { name: 'Pharmacy Portal', offset: 2, path: '/partner/pharmacy/login', distDir: '.next-pharmacy' },
  { name: 'Mobility Portal', offset: 3, path: '/partner/mobility/login', distDir: '.next-mobility' },
  { name: 'Platform Owner (Admin)', offset: 4, path: '/owner-console/login', distDir: '.next-owner' },
].map((portal) => ({
  ...portal,
  port: basePort + portal.offset,
}));

const webDir = path.resolve(process.cwd(), 'apps', 'web');
const nextBin = path.resolve(process.cwd(), 'node_modules', 'next', 'dist', 'bin', 'next');

console.log('Starting dedicated localhost portals for each user group:\n');
for (const portal of PORTALS) {
  console.log(`  - ${portal.name}: http://localhost:${portal.port}${portal.path}`);
}
console.log('');

const children = PORTALS.map((portal) => {
  const child = spawn(process.execPath, [nextBin, 'dev', '-p', String(portal.port)], {
    cwd: webDir,
    env: {
      ...process.env,
      NEXT_DIST_DIR: portal.distDir,
      NEXT_PUBLIC_PORTAL_BASE_PORT: String(basePort),
    },
    stdio: 'inherit',
  });
  return child;
});

function shutdown() {
  for (const child of children) {
    child.kill();
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
