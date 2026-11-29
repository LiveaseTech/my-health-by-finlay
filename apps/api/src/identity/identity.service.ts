import { Injectable, NotFoundException } from '@nestjs/common';

export interface CountryVerificationMethod {
  methodCode: string;
  label: string;
  description: string;
  requiresExternalProvider: boolean;
}

export interface CountryVerificationProfile {
  countryCode: string;
  countryName: string;
  defaultLocale: string;
  methods: CountryVerificationMethod[];
}

const GLOBAL_COUNTRY_REGISTRY: CountryVerificationProfile[] = [
  {
    countryCode: 'GB',
    countryName: 'United Kingdom',
    defaultLocale: 'en-GB',
    methods: [
      {
        methodCode: 'UK_NHS_LOGIN',
        label: 'NHS Login / Government eID',
        description: 'Verify via accredited UK health or government identity provider.',
        requiresExternalProvider: true,
      },
      {
        methodCode: 'PASSPORT',
        label: 'Passport Verification',
        description: 'International passport document check via accredited KYC partner.',
        requiresExternalProvider: true,
      },
    ],
  },
  {
    countryCode: 'US',
    countryName: 'United States',
    defaultLocale: 'en-US',
    methods: [
      {
        methodCode: 'US_STATE_ID',
        label: 'State ID or Driver License',
        description: 'Verify via accredited US identity verification provider.',
        requiresExternalProvider: true,
      },
      {
        methodCode: 'PASSPORT',
        label: 'Passport Verification',
        description: 'US or international passport verification.',
        requiresExternalProvider: true,
      },
    ],
  },
  {
    countryCode: 'AE',
    countryName: 'United Arab Emirates',
    defaultLocale: 'en-AE',
    methods: [
      {
        methodCode: 'UAE_PASS',
        label: 'UAE PASS Digital Identity',
        description: 'Official national digital identity integration.',
        requiresExternalProvider: true,
      },
      {
        methodCode: 'EMIRATES_ID_KYC',
        label: 'Emirates ID / Passport',
        description: 'Document verification via licensed regional KYC provider.',
        requiresExternalProvider: true,
      },
    ],
  },
  {
    countryCode: 'SG',
    countryName: 'Singapore',
    defaultLocale: 'en-SG',
    methods: [
      {
        methodCode: 'SINGPASS',
        label: 'Singpass Digital ID',
        description: 'National digital identity verification.',
        requiresExternalProvider: true,
      },
      {
        methodCode: 'PASSPORT',
        label: 'Passport Verification',
        description: 'International passport verification.',
        requiresExternalProvider: true,
      },
    ],
  },
  {
    countryCode: 'DE',
    countryName: 'Germany',
    defaultLocale: 'de-DE',
    methods: [
      {
        methodCode: 'EU_EIDAS',
        label: 'eIDAS / Personalausweis eID',
        description: 'European Union eIDAS-compliant digital identity verification.',
        requiresExternalProvider: true,
      },
      {
        methodCode: 'PASSPORT',
        label: 'Passport Verification',
        description: 'EU or international passport check.',
        requiresExternalProvider: true,
      },
    ],
  },
  {
    countryCode: 'IN',
    countryName: 'India',
    defaultLocale: 'en-IN',
    methods: [
      {
        methodCode: 'IN_ABHA_DIGILOCKER',
        label: 'ABHA / DigiLocker Consent',
        description: 'Consent-based verification via official digital health/ID rails.',
        requiresExternalProvider: true,
      },
      {
        methodCode: 'PASSPORT',
        label: 'Passport Verification',
        description: 'International passport verification.',
        requiresExternalProvider: true,
      },
    ],
  },
  {
    countryCode: 'AU',
    countryName: 'Australia',
    defaultLocale: 'en-AU',
    methods: [
      {
        methodCode: 'AU_MYGOV_ID',
        label: 'myID / Australian Government ID',
        description: 'Digital identity verification via accredited Australian framework.',
        requiresExternalProvider: true,
      },
      {
        methodCode: 'PASSPORT',
        label: 'Passport Verification',
        description: 'International passport verification.',
        requiresExternalProvider: true,
      },
    ],
  },
];

@Injectable()
export class IdentityService {
  listSupportedCountries(): CountryVerificationProfile[] {
    return GLOBAL_COUNTRY_REGISTRY;
  }

  getVerificationMethodsForCountry(countryCode: string): CountryVerificationProfile {
    const normalized = countryCode.trim().toUpperCase();
    const match = GLOBAL_COUNTRY_REGISTRY.find(
      (item) => item.countryCode === normalized,
    );
    if (!match) {
      throw new NotFoundException(
        `Country '${normalized}' is not yet configured in the verification registry.`,
      );
    }
    return match;
  }
}
