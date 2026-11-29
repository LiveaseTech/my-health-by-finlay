export interface CountryOption {
  code: string;
  name: string;
  verificationMethods: string[];
}

export const GLOBAL_COUNTRIES: CountryOption[] = [
  {
    code: 'GB',
    name: 'United Kingdom',
    verificationMethods: ['NHS Login / Government eID', 'Passport Verification'],
  },
  {
    code: 'US',
    name: 'United States',
    verificationMethods: ['State ID or Driver License', 'Passport Verification'],
  },
  {
    code: 'AE',
    name: 'United Arab Emirates',
    verificationMethods: ['UAE PASS Digital Identity', 'Emirates ID / Passport'],
  },
  {
    code: 'SG',
    name: 'Singapore',
    verificationMethods: ['Singpass Digital ID', 'Passport Verification'],
  },
  {
    code: 'DE',
    name: 'Germany',
    verificationMethods: ['eIDAS / Personalausweis eID', 'Passport Verification'],
  },
  {
    code: 'IN',
    name: 'India',
    verificationMethods: ['ABHA / DigiLocker Consent', 'Passport Verification'],
  },
  {
    code: 'AU',
    name: 'Australia',
    verificationMethods: ['myID / Australian Government ID', 'Passport Verification'],
  },
];

export type FeatureTileId =
  | 'records'
  | 'appointments'
  | 'family'
  | 'find-care'
  | 'reminders'
  | 'wellness';

export interface DashboardFeature {
  id: FeatureTileId;
  title: string;
  subtitle: string;
  gradientClass: string;
  badgeText: string;
}

export const DASHBOARD_FEATURES: DashboardFeature[] = [
  {
    id: 'records',
    title: 'My Health Records',
    subtitle: 'Lab results, prescriptions & clinical summaries',
    gradientClass: 'from-[#073B8C] via-[#0A5EB8] to-[#00B8E6]',
    badgeText: 'Encrypted Vault',
  },
  {
    id: 'appointments',
    title: 'Book Appointments',
    subtitle: 'Schedule clinic or video consultations',
    gradientClass: 'from-[#00B8E6] to-[#39D353]',
    badgeText: 'Global Clinics',
  },
  {
    id: 'family',
    title: 'Family Health',
    subtitle: 'Coordinate care for loved ones worldwide',
    gradientClass: 'from-[#FFB800] to-[#FF8A00]',
    badgeText: 'Together',
  },
  {
    id: 'find-care',
    title: 'Find a Doctor or Hospital',
    subtitle: 'Trusted specialists & facilities near you',
    gradientClass: 'from-[#00B8E6] to-[#073B8C]',
    badgeText: 'Global Access',
  },
  {
    id: 'reminders',
    title: 'Health Reminders',
    subtitle: 'Medication schedules & check-up alerts',
    gradientClass: 'from-[#073B8C] to-[#1E6CE0]',
    badgeText: 'Daily Care',
  },
  {
    id: 'wellness',
    title: 'Wellness & Rewards',
    subtitle: 'Healthy habits, milestones & daily goals',
    gradientClass: 'from-[#39D353] to-[#00B8E6]',
    badgeText: 'Free Wellness',
  },
];
