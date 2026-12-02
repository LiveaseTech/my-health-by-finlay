import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuditModule } from './audit/audit.module';
import { BillingModule } from './billing/billing.module';
import { CareNetworkModule } from './care-network/care-network.module';
import { loadAppConfig } from './config/app.config';
import { GovernanceModule } from './governance/governance.module';
import { HealthController } from './health/health.controller';
import { IdentityModule } from './identity/identity.module';
import { PrismaModule } from './prisma/prisma.module';
import { SchemesModule } from './schemes/schemes.module';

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
    GovernanceModule,
    SchemesModule,
    CareNetworkModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
