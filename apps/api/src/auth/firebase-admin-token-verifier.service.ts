import { Injectable, Logger, OnModuleInit, UnauthorizedException } from '@nestjs/common';
import { PlatformRole } from '@prisma/client';
import {
  App,
  applicationDefault,
  cert,
  getApps,
  initializeApp,
} from 'firebase-admin/app';
import { Auth, DecodedIdToken, getAuth } from 'firebase-admin/auth';
import type { AuthenticatedSessionUser } from './auth.controller';
import { AuthVerificationService, TokenVerifier } from './auth-verification.service';

export interface FirebaseAdminAuthLike {
  verifyIdToken(idToken: string, checkRevoked?: boolean): Promise<DecodedIdToken>;
}

const VALID_PLATFORM_ROLES = new Set<string>(Object.values(PlatformRole));

@Injectable()
export class FirebaseAdminTokenVerifier implements TokenVerifier, OnModuleInit {
  private readonly logger = new Logger(FirebaseAdminTokenVerifier.name);
  private firebaseAuth: FirebaseAdminAuthLike | null = null;
  private expectedProjectId: string | null = null;

  constructor(private readonly authVerification: AuthVerificationService) {}

  onModuleInit(): void {
    const initialized = this.tryInitializeFromEnv();
    if (initialized) {
      this.authVerification.registerVerifier(this);
      this.logger.log('Firebase Admin token verifier registered (checkRevoked=true).');
    } else {
      this.logger.warn(
        'Firebase Admin credentials not configured; authentication remains FAIL_CLOSED_UNCONFIGURED.',
      );
    }
  }

  /**
   * Used by automated tests to attach a controlled verifier double without touching live credentials.
   */
  configureAuthForTest(auth: FirebaseAdminAuthLike, projectId: string): void {
    this.firebaseAuth = auth;
    this.expectedProjectId = projectId;
    this.authVerification.registerVerifier(this);
  }

  private tryInitializeFromEnv(): boolean {
    const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
    const privateKeyRaw = process.env.FIREBASE_PRIVATE_KEY?.trim();
    const hasAdc = Boolean(process.env.GOOGLE_APPLICATION_CREDENTIALS?.trim());

    if (!projectId) {
      return false;
    }

    if (!hasAdc && !(clientEmail && privateKeyRaw)) {
      return false;
    }

    let app: App;
    const existing = getApps().find((candidate) => candidate.name === 'finlay-auth');
    if (existing) {
      app = existing;
    } else if (clientEmail && privateKeyRaw) {
      app = initializeApp(
        {
          credential: cert({
            projectId,
            clientEmail,
            privateKey: privateKeyRaw.replace(/\\n/g, '\n'),
          }),
          projectId,
        },
        'finlay-auth',
      );
    } else {
      app = initializeApp(
        {
          credential: applicationDefault(),
          projectId,
        },
        'finlay-auth',
      );
    }

    const auth: Auth = getAuth(app);
    this.firebaseAuth = auth;
    this.expectedProjectId = projectId;
    return true;
  }

  async verifyIdToken(token: string): Promise<AuthenticatedSessionUser> {
    if (!this.firebaseAuth || !this.expectedProjectId) {
      throw new UnauthorizedException(
        'Firebase Admin verifier is not configured; request denied (fail-closed).',
      );
    }

    let decoded: DecodedIdToken;
    try {
      // checkRevoked = true enforces immediate server-side rejection of revoked sessions.
      decoded = await this.firebaseAuth.verifyIdToken(token, true);
    } catch {
      throw new UnauthorizedException('Invalid, expired, or revoked authentication token.');
    }

    if (!decoded.uid || typeof decoded.uid !== 'string') {
      throw new UnauthorizedException('Verified token missing uid claim.');
    }

    const expectedIssuer = `https://securetoken.google.com/${this.expectedProjectId}`;
    if (decoded.iss !== expectedIssuer) {
      throw new UnauthorizedException('Verified token issuer mismatch.');
    }

    if (typeof decoded.aud !== 'string' || decoded.aud.trim() === '' || decoded.aud !== this.expectedProjectId) {
      throw new UnauthorizedException('Verified token audience mismatch.');
    }

    const claimedRole = decoded.role;
    if (typeof claimedRole !== 'string' || !VALID_PLATFORM_ROLES.has(claimedRole)) {
      throw new UnauthorizedException(
        'Verified token missing a valid canonical PlatformRole claim.',
      );
    }

    const countryCode =
      typeof decoded.countryCode === 'string' && decoded.countryCode.trim().length > 0
        ? decoded.countryCode.trim().toUpperCase()
        : 'UNSET';

    return {
      id: decoded.uid,
      role: claimedRole as PlatformRole,
      countryCode,
      issuer: decoded.iss,
    };
  }
}
