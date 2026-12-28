import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'finlay_is_public';
export const IS_AUTHENTICATED_SELF_KEY = 'finlay_is_authenticated_self';
export const IS_TEMP_DISABLED_KEY = 'finlay_is_temp_disabled_503';

/**
 * Marks a single route handler as publicly accessible without a Bearer token.
 * Apply at handler level only — never on mixed controllers.
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

/**
 * Marks a route handler as requiring a verified authenticated user acting on their own session.
 */
export const AuthenticatedSelf = () => SetMetadata(IS_AUTHENTICATED_SELF_KEY, true);

/**
 * Temporary fail-closed 503 gate for endpoints still backed by shared in-memory stores.
 * Prevents cross-patient/cross-tenant exposure until PostgreSQL ownership & consent enforcement is live.
 */
export const TempDisabledPendingPersistence = () => SetMetadata(IS_TEMP_DISABLED_KEY, true);
