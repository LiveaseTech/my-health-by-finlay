import { BadRequestException, Injectable } from '@nestjs/common';
import { SchemeReviewStatus } from '@prisma/client';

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

export interface SubmitDiscoveredSchemeDto {
  countryCode: string;
  schemeName: string;
  regionLabel: string;
  eligibilitySummary: string;
  benefitsSummary: string;
  enrollmentWindow: string;
  officialSourceUrl: string;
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

const VERIFIED_SCHEMES_CATALOG: VerifiedSchemeDto[] = [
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

  listVerifiedSchemes(countryCode?: string): VerifiedSchemeDto[] {
    const normalized = countryCode?.trim().toUpperCase();
    return VERIFIED_SCHEMES_CATALOG.filter((scheme) => {
      if (scheme.reviewStatus !== SchemeReviewStatus.VERIFIED_OFFICIAL) {
        return false;
      }
      return normalized ? scheme.countryCode === normalized : true;
    });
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

    return {
      id: `pending-${Date.now()}`,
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
  }
}
