import {
  CANONICAL_ROLE_CATALOGUE,
  type CanonicalRoleGroup,
} from '@finlay/shared-domain';
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PlatformRole } from '@prisma/client';
import {
  IS_AUTHENTICATED_SELF_KEY,
  IS_PUBLIC_KEY,
  IS_TEMP_DISABLED_KEY,
} from '../auth/auth.decorators';

export const ROLES_METADATA_KEY = 'finlay_required_roles';

export const RequireRoles = (...roles: PlatformRole[]) =>
  SetMetadata(ROLES_METADATA_KEY, roles);

export type RoleGroup = CanonicalRoleGroup;

export interface RoleDefinition {
  role: PlatformRole;
  group: RoleGroup;
  title: string;
  responsibilities: string;
  dataAccessPolicy: string;
  defaultClinicalChartAccess: boolean;
}

export const PLATFORM_ROLES_REGISTRY: RoleDefinition[] =
  CANONICAL_ROLE_CATALOGUE.map((entry) => ({
    role: entry.role as PlatformRole,
    group: entry.group,
    title: entry.title,
    responsibilities: entry.responsibilities,
    dataAccessPolicy: entry.dataAccessPolicy,
    defaultClinicalChartAccess: entry.defaultClinicalChartAccess,
  }));

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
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
      throw new ForbiddenException(
        'Endpoint disabled pending authoritative persistence and access controls.',
      );
    }

    const isAuthenticatedSelf = this.reflector.get<boolean | undefined>(
      IS_AUTHENTICATED_SELF_KEY,
      context.getHandler(),
    );

    const requiredRoles = this.reflector.getAllAndOverride<
      PlatformRole[] | undefined
    >(ROLES_METADATA_KEY, [context.getHandler(), context.getClass()]);

    const request = context.switchToHttp().getRequest<{
      user?: { id?: string; role?: PlatformRole };
    }>();

    // Fail closed: default-deny any non-public route lacking explicit authorization metadata.
    if (!requiredRoles || requiredRoles.length === 0) {
      if (isAuthenticatedSelf === true && request.user?.id && request.user?.role) {
        return true;
      }
      throw new ForbiddenException(
        'Missing explicit authorisation metadata on protected route (default-deny).',
      );
    }

    // Fail closed: role must come from a verified server-side session, never client headers
    const authenticatedRole = request.user?.role;
    if (!authenticatedRole || !requiredRoles.includes(authenticatedRole)) {
      throw new ForbiddenException(
        'Authenticated platform role is required for this governance action.',
      );
    }

    return true;
  }
}
