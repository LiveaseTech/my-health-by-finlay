import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { PlatformRole } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { Public } from '../auth/auth.decorators';
import { RequireRoles, RolesGuard } from '../rbac/roles';
import {
  ReviewSchemeDecisionDto,
  ScanOfficialPortalDto,
  SchemesService,
  SubmitDiscoveredSchemeDto,
} from './schemes.service';

@Controller('schemes')
export class SchemesController {
  constructor(
    private readonly schemesService: SchemesService,
    private readonly auditService: AuditService,
  ) {}

  @Get()
  @Public()
  async listVerifiedSchemes(@Query('countryCode') countryCode?: string) {
    const schemes = await this.schemesService.listVerifiedSchemes(countryCode);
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

  @Get('review-queue')
  @UseGuards(RolesGuard)
  @RequireRoles(
    PlatformRole.SUPER_ADMIN,
    PlatformRole.COMPLIANCE_ADMIN,
    PlatformRole.OPS_ADMIN,
  )
  getReviewQueue() {
    const pending = this.schemesService.listReviewQueue();
    return {
      count: pending.length,
      pendingSchemes: pending,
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

  @Post('discovery/scan')
  @UseGuards(RolesGuard)
  @RequireRoles(PlatformRole.SUPER_ADMIN, PlatformRole.COMPLIANCE_ADMIN)
  async scanOfficialPortal(@Body() body: ScanOfficialPortalDto) {
    const queued = await this.schemesService.scanOfficialPortal(body);
    this.auditService.recordEvent({
      action: 'GOVERNMENT_PORTAL_SCANNED',
      resourceType: 'GovernmentWelfareScheme',
      resourceId: queued.officialDomain,
    });
    return {
      queuedForComplianceReview: true,
      scheme: queued,
    };
  }

  @Post(':id/review')
  @UseGuards(RolesGuard)
  @RequireRoles(PlatformRole.SUPER_ADMIN, PlatformRole.COMPLIANCE_ADMIN)
  reviewScheme(
    @Param('id') schemeId: string,
    @Body() body: ReviewSchemeDecisionDto,
  ) {
    const updated = this.schemesService.reviewScheme(schemeId, body.decision);
    this.auditService.recordEvent({
      action: `GOVERNMENT_SCHEME_${body.decision}`,
      resourceType: 'GovernmentWelfareScheme',
      resourceId: updated.id,
    });
    return {
      updated,
      pushNotificationEligible:
        updated.reviewStatus === 'VERIFIED_OFFICIAL',
    };
  }
}
