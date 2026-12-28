import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { AppointmentsModule } from './appointments/appointments.module';
import { AuditModule } from './audit/audit.module';
import { AuthModule } from './auth/auth.module';
import { FirebaseAuthGuard } from './auth/firebase-auth.guard';
import { BillingModule } from './billing/billing.module';
import { CareNetworkModule } from './care-network/care-network.module';
import { loadAppConfig } from './config/app.config';
import { FamilyModule } from './family/family.module';
import { GovernanceModule } from './governance/governance.module';
import { HealthController } from './health/health.controller';
import { IdentityModule } from './identity/identity.module';
import { PrismaModule } from './prisma/prisma.module';
import { RolesGuard } from './rbac/roles';
import { RecordsModule } from './records/records.module';
import { SchemesModule } from './schemes/schemes.module';
import { SecurityModule } from './security/security.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [loadAppConfig],
    }),
    PrismaModule,
    SecurityModule,
    AuditModule,
    AuthModule,
    IdentityModule,
    BillingModule,
    GovernanceModule,
    SchemesModule,
    CareNetworkModule,
    RecordsModule,
    AppointmentsModule,
    FamilyModule,
  ],
  controllers: [HealthController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: FirebaseAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
