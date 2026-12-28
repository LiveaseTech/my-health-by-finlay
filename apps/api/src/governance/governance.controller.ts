import { Controller, Get } from '@nestjs/common';
import { AuditService } from '../audit/audit.service';
import { Public } from '../auth/auth.decorators';
import { PLATFORM_ROLES_REGISTRY } from '../rbac/roles';

@Controller('governance')
export class GovernanceController {
  constructor(private readonly auditService: AuditService) {}

  @Get('roles')
  @Public()
  listGovernanceRoles() {
    this.auditService.recordEvent({
      action: 'GOVERNANCE_ROLES_LISTED',
      resourceType: 'PlatformRoleRegistry',
    });

    return {
      totalRoles: PLATFORM_ROLES_REGISTRY.length,
      retentionAndPrivacyPolicy: {
        automaticPrimarySave: true,
        companyOwnedEncryptedBackups: true,
        covertDataCopyingAllowed: false,
        disclosureRequiredInTerms: true,
        note: 'All platform activity is automatically persisted in Finlay primary storage and encrypted company cloud backups under disclosed user privacy consent and immutable AuditLog governance.',
      },
      roles: PLATFORM_ROLES_REGISTRY,
    };
  }
}
