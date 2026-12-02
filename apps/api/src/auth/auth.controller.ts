import {
  Controller,
  Get,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { PlatformRole } from '@prisma/client';
import type { Request } from 'express';
import { AuditService } from '../audit/audit.service';

export interface AuthenticatedSessionUser {
  id: string;
  role: PlatformRole;
  countryCode: string;
  issuer?: string;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly auditService: AuditService) {}

  @Get('providers')
  getAuthProvidersStatus() {
    const issuerConfigured = Boolean(process.env.AUTH_ISSUER);
    return {
      oidcConfigured: issuerConfigured,
      issuer: process.env.AUTH_ISSUER ?? null,
      tokenStorage: {
        mobile: 'expo-secure-store',
        web: 'HttpOnly Secure Session Cookie',
      },
      note: 'Production authentication requires a configured external OIDC / Identity Provider. No stubbed or hardcoded credentials are accepted.',
    };
  }

  @Get('session')
  getSession(@Req() request: Request & { user?: AuthenticatedSessionUser }) {
    if (!request.user?.id || !request.user?.role) {
      throw new UnauthorizedException(
        'No verified authentication session is attached to this request.',
      );
    }

    this.auditService.recordEvent({
      actorUserId: request.user.id,
      action: 'AUTH_SESSION_CHECKED',
      resourceType: 'UserSession',
      resourceId: request.user.id,
    });

    return {
      authenticated: true,
      user: request.user,
    };
  }
}
