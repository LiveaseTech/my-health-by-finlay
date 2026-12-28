import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import type { AuthenticatedSessionUser } from './auth.controller';
import { IS_PUBLIC_KEY, IS_TEMP_DISABLED_KEY } from './auth.decorators';
import { AuthVerificationService } from './auth-verification.service';

@Injectable()
export class FirebaseAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authVerification: AuthVerificationService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.get<boolean | undefined>(
      IS_PUBLIC_KEY,
      context.getHandler(),
    );
    if (isPublic === true) {
      return true;
    }

    const isTempDisabled = this.reflector.get<boolean | undefined>(
      IS_TEMP_DISABLED_KEY,
      context.getHandler(),
    );
    if (isTempDisabled === true) {
      throw new ServiceUnavailableException(
        'This endpoint is temporarily disabled (fail-closed) until authoritative PostgreSQL ownership, tenant isolation, and consent controls are enabled.',
      );
    }

    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: AuthenticatedSessionUser }>();

    if (request.user?.id && request.user?.role) {
      return true;
    }

    const verifiedUser = await this.authVerification.verifyBearerHeader(
      request.headers.authorization,
    );
    request.user = verifiedUser;
    return true;
  }
}
