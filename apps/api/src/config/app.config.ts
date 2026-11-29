export interface AppConfig {
  nodeEnv: string;
  port: number;
  corsOrigin: string;
  paymentsEnabled: boolean;
  subscriptionsEnforced: boolean;
}

export function loadAppConfig(): AppConfig {
  return {
    nodeEnv: process.env.NODE_ENV ?? 'development',
    port: Number(process.env.API_PORT ?? 4000),
    corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
    // Safeguard: Launch features are free; payment collection stays disabled unless explicitly enabled
    paymentsEnabled: process.env.PAYMENTS_ENABLED === 'true',
    subscriptionsEnforced: process.env.SUBSCRIPTIONS_ENFORCED === 'true',
  };
}
