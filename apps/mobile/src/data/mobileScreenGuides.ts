import type { ComponentProps } from 'react';
import type { MaterialCommunityIcons } from '@expo/vector-icons';

export type MobileIconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

export interface MobileGuideOption {
  label: string;
  description: string;
  route: string;
  icon: MobileIconName;
  color: string;
}

export interface MobileSectionExplanation {
  name: string;
  whatItIs: string;
  howItHelps: string;
  icon: MobileIconName;
  color: string;
}

export interface MobileScreenGuideConfig {
  screenTitle: string;
  welcomeQuestion: string;
  quickOptions: MobileGuideOption[];
  sections: MobileSectionExplanation[];
}

const DEFAULT_MOBILE_GUIDE: MobileScreenGuideConfig = {
  screenTitle: 'My Health by Finlay',
  welcomeQuestion: 'Where do you want to go?',
  quickOptions: [
    {
      label: 'Home Hub',
      description: 'All care shortcuts',
      route: '/(tabs)/home',
      icon: 'home',
      color: '#0D47A1',
    },
    {
      label: '3D Body Check',
      description: 'Tap painful spots',
      route: '/services/body-check',
      icon: 'human-male-female',
      color: '#00A8E8',
    },
    {
      label: 'Daily Check-In',
      description: 'Sleep, food & pain',
      route: '/services/daily-checkin',
      icon: 'heart-pulse',
      color: '#10B981',
    },
    {
      label: 'Health Records',
      description: 'Share reports safely',
      route: '/services/records',
      icon: 'file-document-multiple-outline',
      color: '#6366F1',
    },
  ],
  sections: [
    {
      name: 'Step Banner',
      whatItIs: 'Shows your next tap',
      howItHelps: 'Simple 1-2-3 guidance',
      icon: 'compass-outline',
      color: '#00A8E8',
    },
    {
      name: 'Back to Home',
      whatItIs: 'Bottom quick button',
      howItHelps: 'Return home anytime',
      icon: 'home',
      color: '#0D47A1',
    },
  ],
};

const MOBILE_GUIDES: Record<string, MobileScreenGuideConfig> = {
  '/': {
    screenTitle: 'Welcome',
    welcomeQuestion: 'Pick a quick step:',
    quickOptions: [
      {
        label: 'Home Hub',
        description: 'Open patient tools',
        route: '/(tabs)/home',
        icon: 'home',
        color: '#0D47A1',
      },
      {
        label: 'Gov Schemes',
        description: 'Free national programs',
        route: '/services/schemes',
        icon: 'hospital-building',
        color: '#10B981',
      },
    ],
    sections: [
      {
        name: 'Country & ID',
        whatItIs: 'Local ID options',
        howItHelps: 'Free worldwide launch',
        icon: 'earth',
        color: '#00A8E8',
      },
    ],
  },
  '/home': {
    screenTitle: 'Home Hub',
    welcomeQuestion: 'What do you need today?',
    quickOptions: [
      {
        label: '3D Body Check',
        description: 'Tap painful spots',
        route: '/services/body-check',
        icon: 'human-male-female',
        color: '#0D47A1',
      },
      {
        label: 'Daily Check-In',
        description: 'Sleep, food & symptoms',
        route: '/services/daily-checkin',
        icon: 'heart-pulse',
        color: '#10B981',
      },
      {
        label: 'Health Records',
        description: 'Upload or share reports',
        route: '/services/records',
        icon: 'file-document-multiple-outline',
        color: '#6366F1',
      },
      {
        label: 'Family Doctor',
        description: 'Link doctor or SOS',
        route: '/services/family-doctor',
        icon: 'doctor',
        color: '#F5654A',
      },
    ],
    sections: [
      {
        name: 'Quick Care Icons',
        whatItIs: 'Body, Daily Care, Records',
        howItHelps: 'One-tap patient care',
        icon: 'heart-pulse',
        color: '#10B981',
      },
      {
        name: 'Service Tiles',
        whatItIs: 'Refills, Mobility & Schemes',
        howItHelps: 'Everything in one hub',
        icon: 'shield-check',
        color: '#0D47A1',
      },
    ],
  },
  '/more': {
    screenTitle: 'Settings',
    welcomeQuestion: 'Pick what to change:',
    quickOptions: [
      {
        label: 'Gov Schemes',
        description: 'View local health plans',
        route: '/services/schemes',
        icon: 'hospital-building',
        color: '#10B981',
      },
      {
        label: 'Home Hub',
        description: 'Return to main screen',
        route: '/(tabs)/home',
        icon: 'home',
        color: '#0D47A1',
      },
    ],
    sections: [
      {
        name: 'Language & Region',
        whatItIs: '7 languages & ID list',
        howItHelps: 'Fits your country',
        icon: 'earth',
        color: '#00A8E8',
      },
      {
        name: 'Cloud & Alerts',
        whatItIs: 'Reminders & sync status',
        howItHelps: 'Never miss medicine',
        icon: 'bell-ring-outline',
        color: '#F59E0B',
      },
    ],
  },
  '/services/body-check': {
    screenTitle: '3D Body Check',
    welcomeQuestion: 'Show where it hurts:',
    quickOptions: [
      {
        label: 'Daily Check-In',
        description: 'Tap sleep & food icons',
        route: '/services/daily-checkin',
        icon: 'heart-pulse',
        color: '#10B981',
      },
      {
        label: 'Family Doctor',
        description: 'Review or link doctor',
        route: '/services/family-doctor',
        icon: 'doctor',
        color: '#0D47A1',
      },
    ],
    sections: [
      {
        name: 'Tap Body Figure',
        whatItIs: 'Male / Female Front-Back',
        howItHelps: 'Mark pain spots cleanly',
        icon: 'human-male-female',
        color: '#F5654A',
      },
    ],
  },
  '/services/daily-checkin': {
    screenTitle: 'Daily Check-In',
    welcomeQuestion: 'Tap sleep, pain & meals:',
    quickOptions: [
      {
        label: '3D Body Check',
        description: 'Pin exact painful area',
        route: '/services/body-check',
        icon: 'human-male-female',
        color: '#0D47A1',
      },
      {
        label: 'Home Hub',
        description: 'All care shortcuts',
        route: '/(tabs)/home',
        icon: 'home',
        color: '#10B981',
      },
    ],
    sections: [
      {
        name: 'Symptom & Food Icons',
        whatItIs: 'Zero-typing picture tiles',
        howItHelps: 'Early warning detection',
        icon: 'heart-pulse',
        color: '#F59E0B',
      },
    ],
  },
  '/services/schemes': {
    screenTitle: 'Gov Schemes',
    welcomeQuestion: 'Need help finding a plan?',
    quickOptions: [
      {
        label: 'Change Country',
        description: 'Pick another country',
        route: '/(tabs)/more',
        icon: 'earth',
        color: '#00A8E8',
      },
      {
        label: 'Home Hub',
        description: 'Back to patient tools',
        route: '/(tabs)/home',
        icon: 'home',
        color: '#0D47A1',
      },
    ],
    sections: [
      {
        name: 'Verified Links',
        whatItIs: 'Official HTTPS portals',
        howItHelps: 'Safe public programs',
        icon: 'shield-check',
        color: '#10B981',
      },
    ],
  },
  '/services/pharmacy': {
    screenTitle: 'Pharmacy Refills',
    welcomeQuestion: 'Need a prescription refill?',
    quickOptions: [
      {
        label: 'Family Doctor',
        description: 'Link doctor for alerts',
        route: '/services/family-doctor',
        icon: 'doctor',
        color: '#0D47A1',
      },
      {
        label: 'Home Hub',
        description: 'Return to dashboard',
        route: '/(tabs)/home',
        icon: 'home',
        color: '#10B981',
      },
    ],
    sections: [
      {
        name: 'Smart Refills',
        whatItIs: '1-tap pharmacy + doctor alert',
        howItHelps: 'Never run out of meds',
        icon: 'pill',
        color: '#F5654A',
      },
    ],
  },
  '/services/family-doctor': {
    screenTitle: 'Family Doctor & SOS',
    welcomeQuestion: 'Looking for a doctor or ride?',
    quickOptions: [
      {
        label: 'Ambulance / Ride',
        description: 'Mobility dispatch',
        route: '/services/mobility',
        icon: 'ambulance',
        color: '#F5654A',
      },
      {
        label: 'Home Hub',
        description: 'Return to main screen',
        route: '/(tabs)/home',
        icon: 'home',
        color: '#0D47A1',
      },
    ],
    sections: [
      {
        name: 'Primary Doctor',
        whatItIs: 'Link trusted clinic',
        howItHelps: 'Instant follow-up alerts',
        icon: 'doctor',
        color: '#0D47A1',
      },
    ],
  },
  '/services/mobility': {
    screenTitle: 'Mobility & Escorts',
    welcomeQuestion: 'Need a ride or care escort?',
    quickOptions: [
      {
        label: 'Family Doctor',
        description: 'Urgent doctor SOS',
        route: '/services/family-doctor',
        icon: 'doctor',
        color: '#F5654A',
      },
      {
        label: 'Home Hub',
        description: 'Return to main screen',
        route: '/(tabs)/home',
        icon: 'home',
        color: '#0D47A1',
      },
    ],
    sections: [
      {
        name: '3 Ride Types',
        whatItIs: 'Ambulance, wheelchair, escort',
        howItHelps: 'Pick exact help needed',
        icon: 'ambulance',
        color: '#00A8E8',
      },
    ],
  },
  '/services/records': {
    screenTitle: 'Health Records',
    welcomeQuestion: 'Upload or share a report?',
    quickOptions: [
      {
        label: 'Family Doctor',
        description: 'Share with your doctor',
        route: '/services/family-doctor',
        icon: 'doctor',
        color: '#10B981',
      },
      {
        label: 'Home Hub',
        description: 'Return to main screen',
        route: '/(tabs)/home',
        icon: 'home',
        color: '#0D47A1',
      },
    ],
    sections: [
      {
        name: 'Camera & PDF',
        whatItIs: 'Snap photo or upload PDF',
        howItHelps: 'All tests in one place',
        icon: 'file-document-multiple-outline',
        color: '#6366F1',
      },
    ],
  },
  '/services/appointments': {
    screenTitle: 'Appointments',
    welcomeQuestion: 'Pick a clinic or video visit:',
    quickOptions: [
      {
        label: 'Family Doctor',
        description: 'Assign your primary doctor',
        route: '/services/family-doctor',
        icon: 'doctor',
        color: '#0D47A1',
      },
      {
        label: 'Home Hub',
        description: 'Return to main screen',
        route: '/(tabs)/home',
        icon: 'home',
        color: '#10B981',
      },
    ],
    sections: [
      {
        name: 'Time & Mode',
        whatItIs: 'In-clinic or video slots',
        howItHelps: 'Book in seconds',
        icon: 'calendar-check',
        color: '#00A8E8',
      },
    ],
  },
  '/services/family': {
    screenTitle: 'Family & Carers',
    welcomeQuestion: 'Adding a parent or child?',
    quickOptions: [
      {
        label: 'Pharmacy Refills',
        description: 'Carer refill approvals',
        route: '/services/pharmacy',
        icon: 'pill',
        color: '#10B981',
      },
      {
        label: 'Home Hub',
        description: 'Return to main screen',
        route: '/(tabs)/home',
        icon: 'home',
        color: '#0D47A1',
      },
    ],
    sections: [
      {
        name: 'Family Profiles',
        whatItIs: 'Manage loved ones care',
        howItHelps: 'Trusted carer access',
        icon: 'account-group',
        color: '#6366F1',
      },
    ],
  },
  '/roles/caregiver': {
    screenTitle: 'Caregiver Hub',
    welcomeQuestion: 'Helping a loved one today?',
    quickOptions: [
      { label: 'Daily Check-In', description: 'Log symptoms & food', route: '/services/daily-checkin', icon: 'heart-pulse', color: '#10B981' },
    ],
    sections: [
      { name: 'Patient Identity Lock', whatItIs: 'Face ID, Fingerprint or OTP', howItHelps: 'Zero patient mix-ups', icon: 'shield-account', color: '#6366F1' },
    ],
  },
  '/roles/clinician': {
    screenTitle: 'Doctor & Assistant',
    welcomeQuestion: 'Need clinical quick steps?',
    quickOptions: [
      { label: 'Wellness Clinic', description: 'Open holistic referrals', route: '/roles/wellness', icon: 'leaf', color: '#10B981' },
    ],
    sections: [
      { name: 'Allergy Check & E-Rx', whatItIs: 'Sends Rx straight to Pharmacy', howItHelps: 'Prevents allergic prescriptions', icon: 'stethoscope', color: '#00A8E8' },
    ],
  },
  '/roles/pharmacy': {
    screenTitle: 'Pharmacy Console',
    welcomeQuestion: 'Packing prescriptions safely:',
    quickOptions: [],
    sections: [
      { name: 'Allergy Shield & Refills', whatItIs: '1-tap Verify, Pack & Dispatch', howItHelps: 'Keeps medicines safe', icon: 'pill', color: '#F59E0B' },
    ],
  },
  '/roles/mobility': {
    screenTitle: 'Mobility & SOS',
    welcomeQuestion: 'Managing emergency dispatches:',
    quickOptions: [],
    sections: [
      { name: 'Silent SOS First', whatItIs: 'Top priority emergency banner', howItHelps: 'Instant ambulance dispatch', icon: 'ambulance', color: '#F5654A' },
    ],
  },
  '/roles/wellness': {
    screenTitle: 'Wellness Clinic',
    welcomeQuestion: 'Holistic recovery sessions:',
    quickOptions: [],
    sections: [
      { name: 'Safe Medical Escalation', whatItIs: '1-tap escalate to Doctor', howItHelps: 'Safety when symptoms worsen', icon: 'leaf', color: '#10B981' },
    ],
  },
};

export function getMobileScreenGuide(pathname: string): MobileScreenGuideConfig {
  return MOBILE_GUIDES[pathname] ?? DEFAULT_MOBILE_GUIDE;
}
