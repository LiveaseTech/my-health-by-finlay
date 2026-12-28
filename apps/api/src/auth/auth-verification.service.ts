import { Injectable, UnauthorizedException } from '@nestjs/common';
import type { AuthenticatedSessionUser } from './auth.controller';

export const TOKEN_VERIFIER = Symbol('TOKEN_VERIFIER');

export interface TokenVerifier {
  verifyIdToken(token: string): Promise<AuthenticatedSessionUser>;
}

/**
 * Fail-closed bearer-token verification boundary.
 *
 * No unverified JWT decoding, stubbed users, or hardcoded dev bypasses are accepted.
 * Live cryptographic verification (e.g., Firebase Admin SDK / JWKS verifier) must be
 * injected via the TOKEN_VERIFIER provider once the dependency is explicitly approved.
 */
@Injectable()
export class AuthVerificationService {
  private verifier?: TokenVerifier;

  registerVerifier(verifier: TokenVerifier): void {
    this.verifier = verifier;
  }

  getVerificationMode(): 'VERIFIER_CONFIGURED' | 'FAIL_CLOSED_UNCONFIGURED' {
    return this.verifier ? 'VERIFIER_CONFIGURED' : 'FAIL_CLOSED_UNCONFIGURED';
  }

  async verifyBearerHeader(authorizationHeader?: string): Promise<AuthenticatedSessionUser> {
    if (!authorizationHeader || !authorizationHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing or malformed Bearer authorization header.');
    }

    const token = authorizationHeader.slice('Bearer '.length).trim();
    if (!token) {
      throw new UnauthorizedException('Empty Bearer token.');
    }

    if (!this.verifier) {
      throw new UnauthorizedException(
        'Authentication verifier is not configured; request denied (fail-closed).',
      );
    }

    const user = await this.verifier.verifyIdToken(token);
    if (!user?.id || !user?.role) {
      throw new UnauthorizedException('Verified token missing required identity claims.');
    }

    return user;
  }
}
