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

export interface MobileDashboardFeature {
  id: FeatureTileId;
  title: string;
  subtitle: string;
  gradientColors: [string, string];
  badgeText: string;
  iconName:
    | 'file-document-outline'
    | 'calendar-check'
    | 'account-group'
    | 'hospital-building'
    | 'bell-ring'
    | 'trophy-award';
}

export const MOBILE_DASHBOARD_FEATURES: MobileDashboardFeature[] = [
  {
    id: 'records',
    title: 'My Health Records',
    subtitle: 'Lab results, prescriptions & summaries',
    gradientColors: ['#073B8C', '#00B8E6'],
    badgeText: 'Encrypted Vault',
    iconName: 'file-document-outline',
  },
  {
    id: 'appointments',
    title: 'Book Appointments',
    subtitle: 'Clinic or video consultations',
    gradientColors: ['#00B8E6', '#39D353'],
    badgeText: 'Global Clinics',
    iconName: 'calendar-check',
  },
  {
    id: 'family',
    title: 'Family Health',
    subtitle: 'Care for loved ones worldwide',
    gradientColors: ['#FFB800', '#FF8A00'],
    badgeText: 'Together',
    iconName: 'account-group',
  },
  {
    id: 'find-care',
    title: 'Find a Doctor or Hospital',
    subtitle: 'Trusted specialists near you',
    gradientColors: ['#00B8E6', '#073B8C'],
    badgeText: 'Global Access',
    iconName: 'hospital-building',
  },
  {
    id: 'reminders',
    title: 'Health Reminders',
    subtitle: 'Medications & check-up alerts',
    gradientColors: ['#073B8C', '#1E6CE0'],
    badgeText: 'Daily Care',
    iconName: 'bell-ring',
  },
  {
    id: 'wellness',
    title: 'Wellness & Rewards',
    subtitle: 'Healthy habits & daily goals',
    gradientColors: ['#39D353', '#00B8E6'],
    badgeText: 'Free Wellness',
    iconName: 'trophy-award',
  },
];
