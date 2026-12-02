import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { PlatformRole } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { RequireRoles, RolesGuard } from '../rbac/roles';
import {
  SchemesService,
  type SubmitDiscoveredSchemeDto,
} from './schemes.service';

@Controller('schemes')
export class SchemesController {
  constructor(
    private readonly schemesService: SchemesService,
    private readonly auditService: AuditService,
  ) {}

  @Get()
  listVerifiedSchemes(@Query('countryCode') countryCode?: string) {
    const schemes = this.schemesService.listVerifiedSchemes(countryCode);
    this.auditService.recordEvent({
      action: 'GOVERNMENT_SCHEMES_LISTED',
      resourceType: 'GovernmentWelfareScheme',
      resourceId: countryCode?.toUpperCase() ?? 'ALL',
    });

    return {
      verificationPolicy:
        'Only schemes verified against accredited official government portals are returned to end-users.',
      count: schemes.length,
      schemes,
    };
  }

  @Post('discovery/submit')
  @UseGuards(RolesGuard)
  @RequireRoles(
    PlatformRole.SUPER_ADMIN,
    PlatformRole.COMPLIANCE_ADMIN,
    PlatformRole.OPS_ADMIN,
  )
  submitDiscoveredScheme(@Body() body: SubmitDiscoveredSchemeDto) {
    const queued = this.schemesService.queueDiscoveredScheme(body);
    this.auditService.recordEvent({
      action: 'GOVERNMENT_SCHEME_QUEUED_FOR_REVIEW',
      resourceType: 'GovernmentWelfareScheme',
      resourceId: queued.officialDomain,
    });
    return {
      queuedForComplianceReview: true,
      scheme: queued,
    };
  }
}
