export type AuthErrorCategory =
  | 'cancelled'
  | 'expired'
  | 'permission'
  | 'network'
  | 'configuration'
  | 'unknown';

export interface MappedAuthError {
  code: string;
  category: AuthErrorCategory;
  userMessage: string;
  canRetry: boolean;
  requiresReauth: boolean;
}

const AUTH_ERROR_MAP: Record<string, Omit<MappedAuthError, 'code'>> = {
  'auth/popup-closed-by-user': {
    category: 'cancelled',
    userMessage: 'Google sign-in was cancelled before finishing. You can try again anytime.',
    canRetry: true,
    requiresReauth: false,
  },
  'auth/cancelled-popup-request': {
    category: 'cancelled',
    userMessage: 'Sign-in window was superseded by another request. Please try once.',
    canRetry: true,
    requiresReauth: false,
  },
  'auth/popup-blocked': {
    category: 'cancelled',
    userMessage: 'Your browser blocked the Google sign-in window. Allow pop-ups and try again.',
    canRetry: true,
    requiresReauth: false,
  },
  'auth/user-token-expired': {
    category: 'expired',
    userMessage: 'Your session expired for security. Please sign in again with Google.',
    canRetry: true,
    requiresReauth: true,
  },
  'auth/invalid-credential': {
    category: 'expired',
    userMessage: 'Authentication credentials are no longer valid. Please sign in again.',
    canRetry: true,
    requiresReauth: true,
  },
  'auth/requires-recent-login': {
    category: 'expired',
    userMessage: 'Please sign in again with Google to confirm this action.',
    canRetry: true,
    requiresReauth: true,
  },
  'auth/user-disabled': {
    category: 'permission',
    userMessage: 'This account has been disabled. Contact a Finlay platform administrator.',
    canRetry: false,
    requiresReauth: false,
  },
  'auth/unauthorized-domain': {
    category: 'configuration',
    userMessage: 'This domain is not authorized in Firebase Authentication settings.',
    canRetry: false,
    requiresReauth: false,
  },
  'auth/operation-not-allowed': {
    category: 'configuration',
    userMessage: 'Google Sign-In is not enabled in the Firebase Authentication provider list.',
    canRetry: false,
    requiresReauth: false,
  },
  'auth/network-request-failed': {
    category: 'network',
    userMessage: 'Network error while contacting Google sign-in. Check your connection and retry.',
    canRetry: true,
    requiresReauth: false,
  },
  'permission-denied': {
    category: 'permission',
    userMessage: 'Access denied: your account lacks permission for this resource.',
    canRetry: false,
    requiresReauth: false,
  },
};

export function extractFirebaseErrorCode(error: unknown): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof (error as { code: unknown }).code === 'string'
  ) {
    return (error as { code: string }).code;
  }
  return 'auth/unknown';
}

export function mapAuthError(error: unknown): MappedAuthError {
  const code = extractFirebaseErrorCode(error);
  const mapped = AUTH_ERROR_MAP[code];
  if (mapped) {
    return { code, ...mapped };
  }

  return {
    code,
    category: 'unknown',
    userMessage: 'Unable to complete authentication right now. Please try again.',
    canRetry: true,
    requiresReauth: false,
  };
}
