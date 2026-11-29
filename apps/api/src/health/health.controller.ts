import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get()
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
}
