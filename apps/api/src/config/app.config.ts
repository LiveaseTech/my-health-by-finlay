export interface AppConfig {
  nodeEnv: string;
  port: number;
  corsOrigin: string;
  authIssuer: string | null;
  paymentsEnabled: boolean;
  subscriptionsEnforced: boolean;
}

export function loadAppConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const nodeEnv = env.NODE_ENV ?? 'development';
  const isStrictEnv = nodeEnv === 'production' || nodeEnv === 'staging';

  const config: AppConfig = {
    nodeEnv,
    port: Number(env.API_PORT ?? 4000),
    corsOrigin: env.CORS_ORIGIN ?? (isStrictEnv ? '' : 'http://localhost:3000'),
    authIssuer: env.AUTH_ISSUER?.trim() || null,
    // Safeguard: Launch features are free; payment collection stays disabled unless explicitly enabled
    paymentsEnabled: env.PAYMENTS_ENABLED === 'true',
    subscriptionsEnforced: env.SUBSCRIPTIONS_ENFORCED === 'true',
  };

  validateSecurityConfig(config, env);
  return config;
}

/**
 * Fail-closed startup guard for staging and production environments.
 * Never falls back to localhost CORS, missing DB URLs, or weak encryption secrets.
 */
export function validateSecurityConfig(
  config: AppConfig,
  env: NodeJS.ProcessEnv = process.env,
): void {
  const isStrictEnv =
    config.nodeEnv === 'production' || config.nodeEnv === 'staging';
  if (!isStrictEnv) {
    return;
  }

  const errors: string[] = [];

  if (!env.DATABASE_URL?.trim()) {
    errors.push('DATABASE_URL is required in staging/production.');
  }

  if (
    !config.corsOrigin ||
    config.corsOrigin === '*' ||
    /localhost|127\.0\.0\.1/i.test(config.corsOrigin)
  ) {
    errors.push(
      'CORS_ORIGIN must be explicitly set to non-wildcard, non-localhost origin(s) in staging/production.',
    );
  }

  if (!config.authIssuer) {
    errors.push('AUTH_ISSUER is required in staging/production.');
  }

  const encryptionKey = env.AI_ENCRYPTION_KEY?.trim();
  if (encryptionKey !== undefined && encryptionKey.length > 0 && encryptionKey.length < 32) {
    errors.push('AI_ENCRYPTION_KEY must be at least 32 characters when configured.');
  }

  if (errors.length > 0) {
    throw new Error(
      `Fail-closed security configuration check failed:\n- ${errors.join('\n- ')}`,
    );
  }
}
