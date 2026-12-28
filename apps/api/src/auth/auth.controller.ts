import {
  Controller,
  Get,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { PlatformRole } from '@prisma/client';
import type { Request } from 'express';
import { AuditService } from '../audit/audit.service';
import { AuthenticatedSelf, Public } from './auth.decorators';
import { AuthVerificationService } from './auth-verification.service';

export interface AuthenticatedSessionUser {
  id: string;
  role: PlatformRole;
  countryCode: string;
  issuer?: string;
}

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auditService: AuditService,
    private readonly authVerification: AuthVerificationService,
  ) {}

  @Get('providers')
  @Public()
  getAuthProvidersStatus() {
    const issuerConfigured = Boolean(process.env.AUTH_ISSUER?.trim());
    return {
      oidcConfigured: issuerConfigured,
      issuer: process.env.AUTH_ISSUER?.trim() || null,
      verificationMode: this.authVerification.getVerificationMode(),
      tokenStorage: {
        mobile: 'expo-secure-store',
        web: 'HttpOnly Secure Session Cookie',
      },
      note: 'Production authentication requires a configured external OIDC / Firebase Identity Provider verifier. Requests fail closed when no verifier is attached.',
    };
  }

  @Get('session')
  @AuthenticatedSelf()
  async getSession(@Req() request: Request & { user?: AuthenticatedSessionUser }) {
    const user =
      request.user?.id && request.user?.role
        ? request.user
        : await this.authVerification.verifyBearerHeader(request.headers.authorization);

    if (!user?.id || !user?.role) {
      throw new UnauthorizedException(
        'No verified authentication session is attached to this request.',
      );
    }

    this.auditService.recordEvent({
      actorUserId: user.id,
      action: 'AUTH_SESSION_CHECKED',
      resourceType: 'UserSession',
      resourceId: user.id,
    });

    return {
      authenticated: true,
      user,
    };
  }
}
