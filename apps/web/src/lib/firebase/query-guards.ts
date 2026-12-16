export const DEFAULT_FIRESTORE_PAGE_SIZE = 20;
export const MAX_FIRESTORE_PAGE_SIZE = 50;

const ACCREDITED_GOV_HOST_SUFFIXES = [
  'nhs.uk',
  'gov.uk',
  'gov',
  'gov.ae',
  'gov.sg',
  'gov.in',
  'gov.au',
  'bundesgesundheitsministerium.de',
];

export function clampPageSize(requested?: number): number {
  if (!requested || !Number.isFinite(requested) || requested < 1) {
    return DEFAULT_FIRESTORE_PAGE_SIZE;
  }
  return Math.min(Math.floor(requested), MAX_FIRESTORE_PAGE_SIZE);
}

/**
 * Ensures every multi-tenant partner query carries a non-empty workspaceId.
 */
export function assertWorkspaceScope(workspaceId: string | undefined | null): string {
  const cleaned = workspaceId?.trim() ?? '';
  if (!cleaned) {
    const err = new Error('Workspace assignment is required to access partner data.');
    (err as Error & { code: string }).code = 'permission-denied';
    throw err;
  }
  return cleaned;
}

export function extractAccreditedOfficialDomain(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') {
      return null;
    }
    const hostname = parsed.hostname.toLowerCase();
    const validSuffix = ACCREDITED_GOV_HOST_SUFFIXES.some(
      (suffix) => hostname === suffix || hostname.endsWith(`.${suffix}`),
    );
    return validSuffix ? hostname : null;
  } catch {
    return null;
  }
}

export function validateOfficialSchemeUrl(rawUrl: string): {
  officialDomain: string;
  normalizedUrl: string;
} {
  const officialDomain = extractAccreditedOfficialDomain(rawUrl);
  if (!officialDomain) {
    throw new Error(
      'Official scheme URL must use https:// on an accredited government or health ministry domain.',
    );
  }
  return {
    officialDomain,
    normalizedUrl: rawUrl.trim(),
  };
}

export interface MappedFirestoreError {
  code: string;
  isOffline: boolean;
  isPermissionDenied: boolean;
  message: string;
}

export function mapFirestoreOperationError(error: unknown): MappedFirestoreError {
  const code =
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof (error as { code: unknown }).code === 'string'
      ? (error as { code: string }).code
      : 'unknown';

  if (code === 'permission-denied') {
    return {
      code,
      isOffline: false,
      isPermissionDenied: true,
      message:
        'Access denied by Cloud Firestore Security Rules. Verify your assigned role or workspace membership.',
    };
  }

  if (code === 'unavailable' || code === 'network-request-failed') {
    return {
      code,
      isOffline: true,
      isPermissionDenied: false,
      message: 'Cloud Firestore is unreachable right now. Check your network connection and retry.',
    };
  }

  if (code === 'failed-precondition') {
    return {
      code,
      isOffline: false,
      isPermissionDenied: false,
      message:
        'A required composite index is still building or missing. Deploy firestore.indexes.json and retry.',
    };
  }

  if (error instanceof Error && error.message) {
    return {
      code,
      isOffline: false,
      isPermissionDenied: false,
      message: error.message,
    };
  }

  return {
    code,
    isOffline: false,
    isPermissionDenied: false,
    message: 'Unable to complete the Firestore operation. Please retry.',
  };
}
