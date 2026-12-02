import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { PlatformRole } from '@prisma/client';
import { RequireRoles, RolesGuard } from '../rbac/roles';
import { AuditService } from './audit.service';

@Controller('audit')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get('logs')
  @UseGuards(RolesGuard)
  @RequireRoles(
    PlatformRole.SUPER_ADMIN,
    PlatformRole.COMPLIANCE_ADMIN,
    PlatformRole.OPS_ADMIN,
  )
  async getRecentLogs(@Query('limit') limit?: string) {
    const parsedLimit = limit ? Number(limit) : 50;
    const logs = await this.auditService.listRecentEvents(
      Number.isFinite(parsedLimit) ? parsedLimit : 50,
    );
    return {
      totalReturned: logs.length,
      retentionPolicy:
        'Immutable AuditLog events exclude raw PHI and unconsented identity documents.',
      logs,
    };
  }
}
