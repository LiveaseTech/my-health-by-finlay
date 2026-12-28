import {
  Controller,
  Get,
  Optional,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Public } from '../auth/auth.decorators';
import { PrismaService } from '../prisma/prisma.service';

@Controller('health')
export class HealthController {
  constructor(@Optional() private readonly prisma?: PrismaService) {}

  @Get()
  @Public()
  getHealth() {
    return {
      status: 'ok',
      service: 'my-health-by-finlay-api',
      apiVersion: 'v1',
      launchAccess: 'FREE',
      paymentsEnabled: process.env.PAYMENTS_ENABLED === 'true',
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Dependency-aware readiness endpoint (Videos Tips outage-resilience check).
   * Returns 503 if the authoritative database is configured but unreachable.
   * Never exposes connection strings, credentials, or internal stack traces.
   */
  @Get('ready')
  @Public()
  async getReadiness() {
    let databaseStatus: 'ok' | 'unconfigured' | 'unavailable' = 'unconfigured';

    if (process.env.DATABASE_URL && this.prisma) {
      try {
        await this.prisma.$queryRaw`SELECT 1`;
        databaseStatus = 'ok';
      } catch {
        databaseStatus = 'unavailable';
      }
    }

    const objectStorageStatus = process.env.OBJECT_STORAGE_BUCKET
      ? 'configured'
      : 'not_configured';

    const payload = {
      status: databaseStatus === 'unavailable' ? 'degraded' : 'ready',
      service: 'my-health-by-finlay-api',
      apiVersion: 'v1',
      dependencies: {
        database: databaseStatus,
        objectStorage: objectStorageStatus,
      },
      launchAccess: 'FREE',
      paymentsEnabled: process.env.PAYMENTS_ENABLED === 'true',
      timestamp: new Date().toISOString(),
    };

    if (databaseStatus === 'unavailable') {
      throw new ServiceUnavailableException(payload);
    }

    return payload;
  }
}
