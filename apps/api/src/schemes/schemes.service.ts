import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import { SchemeReviewStatus } from '@prisma/client';
import { IsIn, IsString, MaxLength, MinLength } from 'class-validator';
import { PrismaService } from '../prisma/prisma.service';

export interface VerifiedSchemeDto {
  id: string;
  countryCode: string;
  schemeName: string;
  regionLabel: string;
  eligibilitySummary: string;
  benefitsSummary: string;
  enrollmentWindow: string;
  officialDomain: string;
  officialSourceUrl: string;
  reviewStatus: SchemeReviewStatus;
}

export class SubmitDiscoveredSchemeDto {
  @IsString()
  @MinLength(2)
  @MaxLength(2)
  countryCode!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(160)
  schemeName!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(120)
  regionLabel!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(400)
  eligibilitySummary!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(400)
  benefitsSummary!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(120)
  enrollmentWindow!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(300)
  officialSourceUrl!: string;
}

export class ReviewSchemeDecisionDto {
  @IsIn(['VERIFIED_OFFICIAL', 'REJECTED'])
  decision!: 'VERIFIED_OFFICIAL' | 'REJECTED';
}

export class ScanOfficialPortalDto {
  @IsString()
  @MinLength(2)
  @MaxLength(2)
  countryCode!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(300)
  portalUrl!: string;
}

const ACCREDITED_GOV_HOST_SUFFIXES = [
  'nhs.uk',
  'gov.uk',
  'gov',
  'gov.ae',
  'gov.sg',
  'gov.in',
  'gov.au',
  'bundesgesundheitsministerium.de',
];

const INITIAL_VERIFIED_SCHEMES: VerifiedSchemeDto[] = [
  {
    id: 'uk-nhs-healthy-start',
    countryCode: 'GB',
    schemeName: 'NHS Health & Healthy Start Support',
    regionLabel: 'United Kingdom (National)',
    eligibilitySummary: 'UK residents and eligible families via NHS.',
    benefitsSummary: 'Universal clinical care, maternity/nutrition vouchers, and Rx support.',
    enrollmentWindow: 'Open year-round',
    officialDomain: 'nhs.uk',
    officialSourceUrl: 'https://www.nhs.uk/',
    reviewStatus: SchemeReviewStatus.VERIFIED_OFFICIAL,
  },
  {
    id: 'us-healthcare-gov',
    countryCode: 'US',
    schemeName: 'HealthCare.gov & Medicaid Welfare Coverage',
    regionLabel: 'United States (Federal / State)',
    eligibilitySummary: 'Income and household eligibility via official federal/state portal.',
    benefitsSummary: 'Preventive care subsidies, Medicaid/CHIP coverage.',
    enrollmentWindow: 'Open Enrollment & Qualifying Life Events',
    officialDomain: 'healthcare.gov',
    officialSourceUrl: 'https://www.healthcare.gov/',
    reviewStatus: SchemeReviewStatus.VERIFIED_OFFICIAL,
  },
  {
    id: 'ae-mohap-care',
    countryCode: 'AE',
    schemeName: 'MOHAP & Emirate Public Health Programs',
    regionLabel: 'United Arab Emirates (National)',
    eligibilitySummary: 'UAE citizens & residents verified with Emirates ID / UAE PASS.',
    benefitsSummary: 'Preventive screening, maternal welfare, and regional health coverage.',
    enrollmentWindow: 'Open via UAE PASS / MOHAP',
    officialDomain: 'mohap.gov.ae',
    officialSourceUrl: 'https://mohap.gov.ae/',
    reviewStatus: SchemeReviewStatus.VERIFIED_OFFICIAL,
  },
  {
    id: 'sg-chas-medishield',
    countryCode: 'SG',
    schemeName: 'CHAS & MediShield Life Health Subsidies',
    regionLabel: 'Singapore (National)',
    eligibilitySummary: 'Singapore Citizens & Permanent Residents via Singpass.',
    benefitsSummary: 'GP/dental subsidies and national hospital protection.',
    enrollmentWindow: 'Open year-round',
    officialDomain: 'moh.gov.sg',
    officialSourceUrl: 'https://www.moh.gov.sg/',
    reviewStatus: SchemeReviewStatus.VERIFIED_OFFICIAL,
  },
  {
    id: 'de-gkv-health',
    countryCode: 'DE',
    schemeName: 'Statutory Health & Preventive Care (GKV)',
    regionLabel: 'Germany (Federal)',
    eligibilitySummary: 'Residents enrolled in statutory health funds.',
    benefitsSummary: 'Preventive screenings, essential medicines, and hospital welfare.',
    enrollmentWindow: 'Open year-round',
    officialDomain: 'bundesgesundheitsministerium.de',
    officialSourceUrl: 'https://www.bundesgesundheitsministerium.de/',
    reviewStatus: SchemeReviewStatus.VERIFIED_OFFICIAL,
  },
  {
    id: 'in-ab-pmjay',
    countryCode: 'IN',
    schemeName: 'Ayushman Bharat (AB-PMJAY) & State Welfare',
    regionLabel: 'India (National / State)',
    eligibilitySummary: 'Eligible households & senior citizens via ABHA / official portal.',
    benefitsSummary: 'Cashless hospital coverage at empaneled facilities.',
    enrollmentWindow: 'Open year-round',
    officialDomain: 'pmjay.gov.in',
    officialSourceUrl: 'https://pmjay.gov.in/',
    reviewStatus: SchemeReviewStatus.VERIFIED_OFFICIAL,
  },
  {
    id: 'au-medicare',
    countryCode: 'AU',
    schemeName: 'Medicare & PBS Medicine Support',
    regionLabel: 'Australia (National)',
    eligibilitySummary: 'Australian citizens, permanent residents, and eligible visa holders.',
    benefitsSummary: 'Subsidized clinician visits, hospital care, and PBS prescriptions.',
    enrollmentWindow: 'Open via myGov / Services Australia',
    officialDomain: 'servicesaustralia.gov.au',
    officialSourceUrl: 'https://www.servicesaustralia.gov.au/',
    reviewStatus: SchemeReviewStatus.VERIFIED_OFFICIAL,
  },
];

@Injectable()
export class SchemesService {
  private readonly schemeStore: VerifiedSchemeDto[] = [...INITIAL_VERIFIED_SCHEMES];

  constructor(@Optional() private readonly prisma?: PrismaService) {}

  /**
   * Validates HTTPS and strict hostname suffix match for accredited government domains.
   */
  extractAccreditedGovernmentDomain(rawUrl: string): string | null {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.protocol !== 'https:') {
        return null;
      }
      const hostname = parsed.hostname.toLowerCase();
      const matched = ACCREDITED_GOV_HOST_SUFFIXES.some(
        (suffix) => hostname === suffix || hostname.endsWith(`.${suffix}`),
      );
      return matched ? hostname : null;
    } catch {
      return null;
    }
  }

  async listVerifiedSchemes(countryCode?: string): Promise<VerifiedSchemeDto[]> {
    const normalized = countryCode?.trim().toUpperCase();
    if (this.prisma && process.env.DATABASE_URL) {
      try {
        const dbRows = await this.prisma.governmentWelfareScheme.findMany({
          where: {
            reviewStatus: SchemeReviewStatus.VERIFIED_OFFICIAL,
            ...(normalized ? { countryCode: normalized } : {}),
          },
          orderBy: { createdAt: 'desc' },
        });
        if (dbRows.length > 0) {
          return dbRows;
        }
      } catch {
        // Fallback to verified baseline catalog if DB tables are not yet migrated
      }
    }

    return this.schemeStore.filter((scheme) => {
      if (scheme.reviewStatus !== SchemeReviewStatus.VERIFIED_OFFICIAL) {
        return false;
      }
      return normalized ? scheme.countryCode === normalized : true;
    });
  }

  listReviewQueue(): VerifiedSchemeDto[] {
    return this.schemeStore.filter(
      (scheme) => scheme.reviewStatus === SchemeReviewStatus.PENDING_REVIEW,
    );
  }

  queueDiscoveredScheme(input: SubmitDiscoveredSchemeDto): VerifiedSchemeDto {
    const officialDomain = this.extractAccreditedGovernmentDomain(
      input.officialSourceUrl,
    );
    if (!officialDomain) {
      throw new BadRequestException(
        'Discovered government schemes require an HTTPS accredited official government domain.',
      );
    }

    const candidate: VerifiedSchemeDto = {
      id: `pending-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      countryCode: input.countryCode.trim().toUpperCase().slice(0, 2),
      schemeName: input.schemeName.trim(),
      regionLabel: input.regionLabel.trim(),
      eligibilitySummary: input.eligibilitySummary.trim(),
      benefitsSummary: input.benefitsSummary.trim(),
      enrollmentWindow: input.enrollmentWindow.trim(),
      officialDomain,
      officialSourceUrl: input.officialSourceUrl.trim(),
      reviewStatus: SchemeReviewStatus.PENDING_REVIEW,
    };

    this.schemeStore.unshift(candidate);
    return candidate;
  }

  async scanOfficialPortal(input: ScanOfficialPortalDto): Promise<VerifiedSchemeDto> {
    const officialDomain = this.extractAccreditedGovernmentDomain(input.portalUrl);
    if (!officialDomain) {
      throw new BadRequestException(
        'Portal scanner only accepts HTTPS URLs from accredited official government domains.',
      );
    }

    const response = await fetch(input.portalUrl, {
      method: 'GET',
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
      headers: {
        'User-Agent': 'MyHealthByFinlay-ComplianceDiscoveryBot/1.0',
      },
    });

    if (!response.ok) {
      throw new BadRequestException(
        `Official portal returned HTTP ${response.status}`,
      );
    }

    const html = (await response.text()).slice(0, 120000);
    const titleMatch = /<title[^>]*>([^<]{3,160})<\/title>/i.exec(html);
    const title = titleMatch?.[1]?.replace(/\s+/g, ' ').trim() ?? `Public Health Portal (${officialDomain})`;

    return this.queueDiscoveredScheme({
      countryCode: input.countryCode,
      schemeName: title,
      regionLabel: `${input.countryCode.toUpperCase()} Official Discovery`,
      eligibilitySummary: 'Verify specific eligibility criteria on the official government portal.',
      benefitsSummary: `Discovered directly from ${officialDomain} awaiting Compliance Officer sign-off.`,
      enrollmentWindow: 'Check official portal announcement',
      officialSourceUrl: input.portalUrl,
    });
  }

  reviewScheme(
    schemeId: string,
    decision: 'VERIFIED_OFFICIAL' | 'REJECTED',
  ): VerifiedSchemeDto {
    const target = this.schemeStore.find((item) => item.id === schemeId);
    if (!target) {
      throw new NotFoundException('Queued government scheme was not found.');
    }

    target.reviewStatus =
      decision === 'VERIFIED_OFFICIAL'
        ? SchemeReviewStatus.VERIFIED_OFFICIAL
        : SchemeReviewStatus.REJECTED;
    return target;
  }
}
