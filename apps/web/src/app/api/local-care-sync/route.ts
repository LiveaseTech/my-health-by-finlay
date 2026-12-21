import { promises as fs } from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const ALLOWED_KEYS = new Set([
  'cases',
  'dailyCheckIns',
  'foodAllergies',
  'medicineAllergies',
  'emergencyBroadcasts',
  'registeredPatients',
  'prescriptions',
  'mobilityDispatches',
  'wellnessReferrals',
  'partnerRegistry',
  'auditEvents',
]);

function resolveSyncFilePath(): string {
  const cwd = process.cwd();
  if (cwd.endsWith(`${path.sep}apps${path.sep}web`) || cwd.endsWith('/apps/web')) {
    return path.join(cwd, '.local-care-sync.json');
  }
  return path.join(cwd, 'apps', 'web', '.local-care-sync.json');
}

function isLocalAuthorized(request: Request): boolean {
  if (process.env.NODE_ENV !== 'production') {
    return true;
  }
  const host = request.headers.get('host') ?? '';
  return host.startsWith('localhost:') || host.startsWith('127.0.0.1:');
}

async function readStore(): Promise<Record<string, unknown>> {
  try {
    const raw = await fs.readFile(resolveSyncFilePath(), 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export async function GET(request: Request) {
  if (!isLocalAuthorized(request)) {
    return NextResponse.json({ error: 'Local sync bridge disabled outside localhost.' }, { status: 403 });
  }
  const store = await readStore();
  return NextResponse.json(store, {
    headers: { 'Cache-Control': 'no-store' },
  });
}

export async function POST(request: Request) {
  if (!isLocalAuthorized(request)) {
    return NextResponse.json({ error: 'Local sync bridge disabled outside localhost.' }, { status: 403 });
  }
  try {
    const body = (await request.json()) as { key?: string; value?: unknown };
    if (!body?.key || !ALLOWED_KEYS.has(body.key)) {
      return NextResponse.json({ error: 'Invalid sync key.' }, { status: 400 });
    }
    const store = await readStore();
    store[body.key] = body.value;
    const target = resolveSyncFilePath();
    const tmp = `${target}.tmp-${Date.now()}`;
    await fs.writeFile(tmp, JSON.stringify(store, null, 2), 'utf8');
    await fs.rename(tmp, target);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Failed to update local sync store.' }, { status: 500 });
  }
}
