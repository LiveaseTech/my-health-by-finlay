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
    const requiredRoles = this.reflector.getAllAndOverride<
      PlatformRole[] | undefined
    >(ROLES_METADATA_KEY, [context.getHandler(), context.getClass()]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<{
      user?: { id?: string; role?: PlatformRole };
    }>();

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
