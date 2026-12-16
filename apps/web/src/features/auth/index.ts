export { AuthGuard } from './AuthGuard';
export { AuthProvider, useAuth } from './AuthContext';
export { AuthPanel } from './AuthPanel';
export { PUBLIC_USER_PORTALS, USER_PORTALS, type PortalId, type UserPortalConfig } from './portals';
export { RoleLoginLayout } from './RoleLoginLayout';
export type {
  AuthLifecycleStatus,
  AuthSessionState,
  PlatformUserRole,
  UserProfileRecord,
  VerificationStatus,
} from './types';
