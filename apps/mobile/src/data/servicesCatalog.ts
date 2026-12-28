export interface QuickCarePillar {
  id: string;
  route: string;
  title: string;
  subtitle: string;
  badgeText: string;
  iconName:
    | 'pill'
    | 'doctor'
    | 'ambulance'
    | 'shield-account'
    | 'bell-ring-outline';
  accentColor: string;
}

export const MOBILE_QUICK_PILLARS: QuickCarePillar[] = [
  {
    id: 'schemes',
    route: '/services/schemes',
    title: 'Gov Health & Welfare Schemes',
    subtitle: 'Official verified local plans, alerts & Join/Apply',
    badgeText: 'Auto-Verified',
    iconName: 'shield-account',
    accentColor: '#10B981',
  },
  {
    id: 'pharmacy',
    route: '/services/pharmacy',
    title: 'Pharmacy & Smart Refills',
    subtitle: 'Search pharmacies, order online & approve refills',
    badgeText: 'Rx + Doctor Alert',
    iconName: 'pill',
    accentColor: '#00A8E8',
  },
  {
    id: 'family-doctor',
    route: '/services/family-doctor',
    title: 'Family Doctor & Emergency Guide',
    subtitle: 'Link your primary doctor & view manual emergency tools + local EMS numbers',
    badgeText: 'Manual Guide',
    iconName: 'doctor',
    accentColor: '#0D47A1',
  },
  {
    id: 'mobility',
    route: '/services/mobility',
    title: 'Mobility & Helpful Hands',
    subtitle: 'Scheduled medical transport, wheelchair cars & care escorts',
    badgeText: 'Partner Network',
    iconName: 'ambulance',
    accentColor: '#F5654A',
  },
];

export const TILE_ROUTE_MAP: Record<string, string> = {
  records: '/services/records',
  appointments: '/services/appointments',
  family: '/services/family',
  'find-care': '/services/find-care',
  reminders: '/services/reminders',
  wellness: '/services/wellness',
};

export interface VerifiedGovScheme {
  id: string;
  countryCode: string;
  schemeName: string;
  regionLabel: string;
  eligibilitySummary: string;
  benefitsSummary: string;
  enrollmentWindow: string;
  officialDomain: string;
  officialSourceUrl: string;
  verificationStatus: 'VERIFIED_OFFICIAL';
}

export const VERIFIED_GOVERNMENT_SCHEMES: VerifiedGovScheme[] = [
  {
    id: 'uk-nhs-healthy-start',
    countryCode: 'GB',
    schemeName: 'NHS Health & Healthy Start Support',
    regionLabel: 'United Kingdom (National)',
    eligibilitySummary: 'UK residents & eligible low-income/pregnant families via NHS.',
    benefitsSummary: 'Universal NHS clinical care, maternity/nutrition vouchers, and prescription exemptions.',
    enrollmentWindow: 'Open year-round',
    officialDomain: 'nhs.uk',
    officialSourceUrl: 'https://www.nhs.uk/',
    verificationStatus: 'VERIFIED_OFFICIAL',
  },
  {
    id: 'us-healthcare-gov',
    countryCode: 'US',
    schemeName: 'HealthCare.gov & Medicaid Welfare Coverage',
    regionLabel: 'United States (Federal / State)',
    eligibilitySummary: 'Income- and household-based eligibility verified via federal or state exchange.',
    benefitsSummary: 'Preventive care subsidies, Medicaid/CHIP child & family coverage.',
    enrollmentWindow: 'Open Enrollment & Qualifying Life Events',
    officialDomain: 'healthcare.gov',
    officialSourceUrl: 'https://www.healthcare.gov/',
    verificationStatus: 'VERIFIED_OFFICIAL',
  },
  {
    id: 'ae-mohap-care',
    countryCode: 'AE',
    schemeName: 'MOHAP & Emirate Public Health Programs',
    regionLabel: 'United Arab Emirates (National)',
    eligibilitySummary: 'UAE citizens & residents with Emirates ID / UAE PASS.',
    benefitsSummary: 'Preventive screening, maternal welfare, and regional health coverage programs.',
    enrollmentWindow: 'Open via UAE PASS / MOHAP',
    officialDomain: 'mohap.gov.ae',
    officialSourceUrl: 'https://mohap.gov.ae/',
    verificationStatus: 'VERIFIED_OFFICIAL',
  },
  {
    id: 'sg-chas-medishield',
    countryCode: 'SG',
    schemeName: 'CHAS & MediShield Life Health Subsidies',
    regionLabel: 'Singapore (National)',
    eligibilitySummary: 'Singapore Citizens & Permanent Residents via Singpass.',
    benefitsSummary: 'Primary care GP/dental subsidies and national hospital protection.',
    enrollmentWindow: 'Open year-round',
    officialDomain: 'moh.gov.sg',
    officialSourceUrl: 'https://www.moh.gov.sg/',
    verificationStatus: 'VERIFIED_OFFICIAL',
  },
  {
    id: 'de-gkv-health',
    countryCode: 'DE',
    schemeName: 'Statutory Health & Preventive Care (GKV)',
    regionLabel: 'Germany (Federal)',
    eligibilitySummary: 'Residents covered under statutory public health funds.',
    benefitsSummary: 'Preventive check-ups, essential medications, and hospital welfare.',
    enrollmentWindow: 'Open year-round',
    officialDomain: 'bundesgesundheitsministerium.de',
    officialSourceUrl: 'https://www.bundesgesundheitsministerium.de/',
    verificationStatus: 'VERIFIED_OFFICIAL',
  },
  {
    id: 'in-ab-pmjay',
    countryCode: 'IN',
    schemeName: 'Ayushman Bharat (AB-PMJAY) & State Welfare',
    regionLabel: 'India (National / State)',
    eligibilitySummary: 'Eligible families & senior citizens verified via ABHA / official beneficiary portal.',
    benefitsSummary: 'Cashless secondary and tertiary hospital care at empaneled facilities.',
    enrollmentWindow: 'Open year-round',
    officialDomain: 'pmjay.gov.in',
    officialSourceUrl: 'https://pmjay.gov.in/',
    verificationStatus: 'VERIFIED_OFFICIAL',
  },
  {
    id: 'au-medicare',
    countryCode: 'AU',
    schemeName: 'Medicare & PBS Medicine Support',
    regionLabel: 'Australia (National)',
    eligibilitySummary: 'Australian citizens, permanent residents, and eligible visa holders.',
    benefitsSummary: 'Subsidized doctor visits, hospital care, and PBS essential prescriptions.',
    enrollmentWindow: 'Open via myGov / Services Australia',
    officialDomain: 'servicesaustralia.gov.au',
    officialSourceUrl: 'https://www.servicesaustralia.gov.au/',
    verificationStatus: 'VERIFIED_OFFICIAL',
  },
];

export interface DirectoryProviderPreview {
  id: string;
  name: string;
  specialty: string;
  countryCode: string;
  languages: string;
  consultationMode: string;
}

export const DIRECTORY_PROVIDERS_PREVIEW: DirectoryProviderPreview[] = [
  {
    id: 'prov-gp-global',
    name: 'Verified Primary Care & Family GP Clinic (Preview)',
    specialty: 'Family Medicine / General Practice',
    countryCode: 'GLOBAL',
    languages: 'English, Multi-lingual',
    consultationMode: 'Telehealth & In-Clinic',
  },
  {
    id: 'prov-cardio-uk',
    name: 'Partner Cardiovascular & Preventive Center (Preview)',
    specialty: 'Cardiology & Internal Medicine',
    countryCode: 'GB',
    languages: 'English',
    consultationMode: 'In-Clinic & Video',
  },
  {
    id: 'prov-peds-ae',
    name: 'Global Family & Pediatric Health Hub (Preview)',
    specialty: 'Pediatrics & Family Care',
    countryCode: 'AE',
    languages: 'English, Arabic',
    consultationMode: 'Telehealth & In-Clinic',
  },
];

export interface PharmacyItemPreview {
  id: string;
  name: string;
  category: 'OTC Supplement' | 'Prescription Refill Item';
  packSize: string;
  requiresRx: boolean;
}

export const PHARMACY_ITEMS_PREVIEW: PharmacyItemPreview[] = [
  {
    id: 'rx-maintenance',
    name: 'Daily Maintenance Prescription (Doctor-Verified Refill)',
    category: 'Prescription Refill Item',
    packSize: '30-Day Supply',
    requiresRx: true,
  },
  {
    id: 'otc-vitd3',
    name: 'Vitamin D3 + Daily Wellness Supplement',
    category: 'OTC Supplement',
    packSize: '60 Capsules',
    requiresRx: false,
  },
  {
    id: 'otc-ors',
    name: 'Electrolyte Hydration & Recovery Pack',
    category: 'OTC Supplement',
    packSize: '20 Sachets',
    requiresRx: false,
  },
];

export interface MobilityOption {
  id: 'ambulance' | 'wheelchair-car' | 'helpful-hands';
  title: string;
  subtitle: string;
  badge: string;
  icon: 'ambulance' | 'wheelchair-accessibility' | 'hand-heart';
}

export const MOBILITY_OPTIONS: MobilityOption[] = [
  {
    id: 'ambulance',
    title: 'Scheduled Medical Transport',
    subtitle: 'Pre-booked non-emergency partner medical vehicle coordination. This app does not dispatch an ambulance. Contact local emergency services directly.',
    badge: 'Partner Preview',
    icon: 'ambulance',
  },
  {
    id: 'wheelchair-car',
    title: 'Wheelchair & Accessible Medical Car',
    subtitle: 'Safe door-to-clinic assisted transport for seniors & recovery visits',
    badge: 'Accessible Ride',
    icon: 'wheelchair-accessibility',
  },
  {
    id: 'helpful-hands',
    title: 'Helpful-Hands Care Escort',
    subtitle: 'Verified companion for hospital check-ins, pharmacy pickups & mobility help',
    badge: 'Care Support',
    icon: 'hand-heart',
  },
];

export const GOVERNANCE_GROUPS = [
  {
    group: 'Platform Admin & Business Control (5 Roles)',
    roles: 'Super Admin / Owner • Operations Manager • Compliance & Verification Officer • Finance & Billing Admin • Customer Support Agent',
  },
  {
    group: 'Developer & Infrastructure Team (4 Roles)',
    roles: 'Lead Architect • Backend/Security Engineer • Mobile/Web Developer • DevOps/SRE (company-owned encrypted backups; zero secret PHI copying)',
  },
  {
    group: 'Healthcare & Service Partners (7 Roles)',
    roles: 'Family Doctor / Clinician • Doctor Assistant / Nurse Coordinator • Clinic / Hospital Admin • Pharmacy Vendor • Mobility & Helpful-Hands Vendor • Wellness, Psychology & Allied Provider • Independent Solo Practitioner',
  },
  {
    group: 'End-Users / Citizens (2 Roles)',
    roles: 'Patient / Citizen • Authorized Family Carer / Guardian',
  },
];
