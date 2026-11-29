import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuditModule } from './audit/audit.module';
import { BillingModule } from './billing/billing.module';
import { loadAppConfig } from './config/app.config';
import { HealthController } from './health/health.controller';
import { IdentityModule } from './identity/identity.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [loadAppConfig],
    }),
    PrismaModule,
    AuditModule,
    IdentityModule,
    BillingModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
