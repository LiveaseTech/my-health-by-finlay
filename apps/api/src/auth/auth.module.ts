import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthVerificationService } from './auth-verification.service';
import { FirebaseAdminTokenVerifier } from './firebase-admin-token-verifier.service';

@Module({
  controllers: [AuthController],
  providers: [AuthVerificationService, FirebaseAdminTokenVerifier],
  exports: [AuthVerificationService, FirebaseAdminTokenVerifier],
})
export class AuthModule {}
