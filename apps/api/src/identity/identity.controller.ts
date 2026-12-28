import { Controller, Get, Param } from '@nestjs/common';
import { AuditService } from '../audit/audit.service';
import { Public } from '../auth/auth.decorators';
import { IdentityService } from './identity.service';

@Controller('identity')
export class IdentityController {
  constructor(
    private readonly identityService: IdentityService,
    private readonly auditService: AuditService,
  ) {}

  @Get('countries')
  @Public()
  listCountries() {
    this.auditService.recordEvent({
      action: 'IDENTITY_COUNTRIES_LISTED',
      resourceType: 'CountryVerificationProfile',
    });
    return {
      countries: this.identityService.listSupportedCountries(),
      verificationStateNote:
        'Identity verification requires accredited external provider integration; no fake or stubbed verification is performed.',
    };
  }

  @Get('countries/:countryCode/methods')
  @Public()
  getCountryMethods(@Param('countryCode') countryCode: string) {
    const profile =
      this.identityService.getVerificationMethodsForCountry(countryCode);
    this.auditService.recordEvent({
      action: 'IDENTITY_METHODS_READ',
      resourceType: 'CountryVerificationProfile',
      resourceId: profile.countryCode,
    });
    return profile;
  }
}
