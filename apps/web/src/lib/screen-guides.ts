export type GuideIconKey =
  | 'body'
  | 'daily'
  | 'records'
  | 'tips'
  | 'globe'
  | 'login'
  | 'home'
  | 'partners'
  | 'admin'
  | 'share'
  | 'shield'
  | 'heart';

export type GuideAccentTone =
  | 'blue'
  | 'cyan'
  | 'green'
  | 'amber'
  | 'coral'
  | 'indigo';

export interface GuideQuickOption {
  label: string;
  description: string;
  href: string;
  icon: GuideIconKey;
  accent: GuideAccentTone;
}

export interface ScreenSectionExplanation {
  name: string;
  whatItIs: string;
  howItHelps: string;
  icon: GuideIconKey;
  accent: GuideAccentTone;
}

export interface WebScreenGuideConfig {
  screenTitle: string;
  welcomeQuestion: string;
  quickOptions: GuideQuickOption[];
  sections: ScreenSectionExplanation[];
}

const DEFAULT_PUBLIC_GUIDE: WebScreenGuideConfig = {
  screenTitle: 'My Health by Finlay',
  welcomeQuestion: 'Where do you want to go?',
  quickOptions: [
    {
      label: '3D Body Check',
      description: 'Tap where it hurts',
      href: '/dashboard',
      icon: 'body',
      accent: 'blue',
    },
    {
      label: 'Daily Check-In',
      description: 'Log sleep, symptoms & food',
      href: '/daily-care',
      icon: 'daily',
      accent: 'green',
    },
    {
      label: 'Records & Share',
      description: 'Send history to doctor',
      href: '/records',
      icon: 'records',
      accent: 'indigo',
    },
    {
      label: 'Health Tips',
      description: 'Simple daily care cards',
      href: '/health-tips',
      icon: 'tips',
      accent: 'amber',
    },
  ],
  sections: [
    {
      name: 'Tap Navigation Icons',
      whatItIs: 'Home, Records, Daily Check-In, Health Tips',
      howItHelps: 'Jump in 1 tap',
      icon: 'home',
      accent: 'cyan',
    },
    {
      name: 'Private & Free',
      whatItIs: 'Encrypted Google health sign-in',
      howItHelps: 'Free worldwide launch',
      icon: 'shield',
      accent: 'green',
    },
  ],
};

const SCREEN_GUIDES: Record<string, WebScreenGuideConfig> = {
  '/': {
    screenTitle: 'Portal Directory',
    welcomeQuestion: 'Who is signing in?',
    quickOptions: [
      {
        label: 'Patient Sign-In',
        description: 'Records, 3D check & care',
        href: '/login',
        icon: 'heart',
        accent: 'blue',
      },
      {
        label: 'Doctor Sign-In',
        description: 'Clinic & follow-up portal',
        href: '/partner/clinician/login',
        icon: 'partners',
        accent: 'green',
      },
      {
        label: 'Pharmacy Sign-In',
        description: 'Approve medicine refills',
        href: '/partner/pharmacy/login',
        icon: 'share',
        accent: 'amber',
      },
      {
        label: 'Health Dashboard',
        description: 'Explore tools right now',
        href: '/dashboard',
        icon: 'body',
        accent: 'indigo',
      },
    ],
    sections: [
      {
        name: 'Separate Portals',
        whatItIs: 'Dedicated Patient and Partner spaces',
        howItHelps: 'Privacy per user group',
        icon: 'shield',
        accent: 'blue',
      },
      {
        name: 'Quick Preview',
        whatItIs: 'Direct tabs to patient care',
        howItHelps: 'Start before signing in',
        icon: 'home',
        accent: 'cyan',
      },
    ],
  },
  '/dashboard': {
    screenTitle: 'Health Dashboard',
    welcomeQuestion: 'Pick your next health step:',
    quickOptions: [
      {
        label: 'Daily Check-In',
        description: 'Tap sleep, symptoms & food',
        href: '/daily-care',
        icon: 'daily',
        accent: 'green',
      },
      {
        label: 'Records & Share',
        description: 'Share tests & prescriptions',
        href: '/records',
        icon: 'records',
        accent: 'indigo',
      },
      {
        label: 'Health Tips',
        description: 'Preventive wellness habits',
        href: '/health-tips',
        icon: 'tips',
        accent: 'amber',
      },
      {
        label: 'Sign In Safely',
        description: 'Save data with Google',
        href: '/login',
        icon: 'login',
        accent: 'blue',
      },
    ],
    sections: [
      {
        name: '3D Body Selector',
        whatItIs: 'Rotate and tap painful areas',
        howItHelps: 'Send clear spots to doctor',
        icon: 'body',
        accent: 'coral',
      },
      {
        name: 'Doctor Follow-Up Loop',
        whatItIs: 'Prescription & recovery review',
        howItHelps: 'Re-prescribe if pain remains',
        icon: 'heart',
        accent: 'green',
      },
    ],
  },
  '/records': {
    screenTitle: 'Records & Share',
    welcomeQuestion: 'Pick a quick action:',
    quickOptions: [
      {
        label: '3D Body Check',
        description: 'Tap where it hurts',
        href: '/dashboard',
        icon: 'body',
        accent: 'blue',
      },
      {
        label: 'Daily Check-In',
        description: 'Tap symptoms & food',
        href: '/daily-care',
        icon: 'daily',
        accent: 'green',
      },
      {
        label: 'Health Tips',
        description: 'Daily care picture cards',
        href: '/health-tips',
        icon: 'tips',
        accent: 'amber',
      },
      {
        label: 'Sign In',
        description: 'Unlock cloud records sync',
        href: '/login',
        icon: 'login',
        accent: 'indigo',
      },
    ],
    sections: [
      {
        name: 'Tap Records to Share',
        whatItIs: 'Labs, scans & prescriptions',
        howItHelps: 'Pick items in 1 tap',
        icon: 'records',
        accent: 'indigo',
      },
      {
        name: 'Pick Doctor or Family',
        whatItIs: 'Choose trusted viewer & send',
        howItHelps: 'Fast private sharing',
        icon: 'share',
        accent: 'green',
      },
    ],
  },
  '/login': {
    screenTitle: 'Patient Sign-In',
    welcomeQuestion: 'Need help getting started?',
    quickOptions: [
      {
        label: 'Country & Language',
        description: 'Pick region & ID method',
        href: '/more',
        icon: 'globe',
        accent: 'cyan',
      },
      {
        label: 'Explore Dashboard',
        description: 'Try 3D body check first',
        href: '/dashboard',
        icon: 'body',
        accent: 'blue',
      },
      {
        label: 'Daily Check-In',
        description: 'Tap symptoms without typing',
        href: '/daily-care',
        icon: 'daily',
        accent: 'green',
      },
      {
        label: 'Back to Home',
        description: 'Return to welcome screen',
        href: '/',
        icon: 'home',
        accent: 'amber',
      },
    ],
    sections: [
      {
        name: '3 Easy Steps',
        whatItIs: 'Sign in, verify, open space',
        howItHelps: 'Shows the exact next tap',
        icon: 'login',
        accent: 'blue',
      },
      {
        name: 'Google Sign-In Card',
        whatItIs: 'One-click Google account link',
        howItHelps: 'No new password needed',
        icon: 'shield',
        accent: 'green',
      },
    ],
  },
  '/daily-care': {
    screenTitle: 'Daily Health & Food Check-In',
    welcomeQuestion: 'Track today in 3 taps:',
    quickOptions: [
      {
        label: '3D Body Check',
        description: 'Pin painful spots on body',
        href: '/dashboard',
        icon: 'body',
        accent: 'blue',
      },
      {
        label: 'Records & Share',
        description: 'Share history with doctor',
        href: '/records',
        icon: 'records',
        accent: 'indigo',
      },
      {
        label: 'Health Tips',
        description: 'Sleep, food & exercise cards',
        href: '/health-tips',
        icon: 'tips',
        accent: 'amber',
      },
      {
        label: 'Region & Language',
        description: 'Switch app language anytime',
        href: '/more',
        icon: 'globe',
        accent: 'cyan',
      },
    ],
    sections: [
      {
        name: 'Symptom & Food Icons',
        whatItIs: 'Wake-up, sleep & meal taps',
        howItHelps: 'Spots quiet risks early',
        icon: 'daily',
        accent: 'coral',
      },
      {
        name: 'Care Directory',
        whatItIs: 'Doctor, Psychologist, Ayurveda, Gym',
        howItHelps: 'Care path you prefer',
        icon: 'heart',
        accent: 'green',
      },
    ],
  },
  '/insights': {
    screenTitle: 'Health Insights',
    welcomeQuestion: 'Where do you want to go?',
    quickOptions: [
      {
        label: '3D Body Check',
        description: 'Tap painful body zones',
        href: '/dashboard',
        icon: 'body',
        accent: 'blue',
      },
      {
        label: 'Daily Check-In',
        description: 'Log sleep, symptoms & meals',
        href: '/daily-care',
        icon: 'daily',
        accent: 'green',
      },
      {
        label: 'Health Tips',
        description: 'Daily wellness cards',
        href: '/health-tips',
        icon: 'tips',
        accent: 'amber',
      },
      {
        label: 'Sign In Safely',
        description: 'Sync records via Google',
        href: '/login',
        icon: 'login',
        accent: 'indigo',
      },
    ],
    sections: [
      {
        name: 'Care Summary Icons',
        whatItIs: 'Medicines, visits & doctor alerts',
        howItHelps: 'Spot missed refills fast',
        icon: 'heart',
        accent: 'blue',
      },
    ],
  },
  '/health-tips': {
    screenTitle: 'Daily Health Tips',
    welcomeQuestion: 'Explore free patient tools:',
    quickOptions: [
      {
        label: 'Daily Check-In',
        description: 'Log today with zero typing',
        href: '/daily-care',
        icon: 'daily',
        accent: 'green',
      },
      {
        label: '3D Body Check',
        description: 'Tap & send painful areas',
        href: '/dashboard',
        icon: 'body',
        accent: 'blue',
      },
      {
        label: 'Records & Share',
        description: 'Send tests to your doctor',
        href: '/records',
        icon: 'records',
        accent: 'indigo',
      },
      {
        label: 'Country Settings',
        description: 'Pick region & ID check',
        href: '/more',
        icon: 'globe',
        accent: 'cyan',
      },
    ],
    sections: [
      {
        name: 'Picture Care Cards',
        whatItIs: 'Sleep, water, movement & checks',
        howItHelps: 'Free healthy habits guide',
        icon: 'tips',
        accent: 'amber',
      },
    ],
  },
  '/more': {
    screenTitle: 'Region & Settings',
    welcomeQuestion: 'Pick what to adjust:',
    quickOptions: [
      {
        label: '3D Body Check',
        description: 'Return to body symptom view',
        href: '/dashboard',
        icon: 'body',
        accent: 'blue',
      },
      {
        label: 'Daily Check-In',
        description: 'Track symptoms & daily food',
        href: '/daily-care',
        icon: 'daily',
        accent: 'green',
      },
      {
        label: 'Records & Share',
        description: 'Share reports safely',
        href: '/records',
        icon: 'records',
        accent: 'indigo',
      },
      {
        label: 'Sign In',
        description: 'Connect Google account',
        href: '/login',
        icon: 'login',
        accent: 'amber',
      },
    ],
    sections: [
      {
        name: 'Country & ID Options',
        whatItIs: 'National verification preview',
        howItHelps: 'Matches your local region',
        icon: 'globe',
        accent: 'cyan',
      },
      {
        name: 'Free & Private Launch',
        whatItIs: 'No fees, Firestore audit logs',
        howItHelps: 'Data stays yours',
        icon: 'shield',
        accent: 'green',
      },
    ],
  },
  '/partners': {
    screenTitle: 'Partner Consoles',
    welcomeQuestion: 'Open a partner sign-in:',
    quickOptions: [
      {
        label: 'Doctor Sign-In',
        description: 'Clinic & follow-up portal',
        href: '/partner/clinician/login',
        icon: 'partners',
        accent: 'blue',
      },
      {
        label: 'Pharmacy Sign-In',
        description: 'Medicine refill queue',
        href: '/partner/pharmacy/login',
        icon: 'share',
        accent: 'green',
      },
      {
        label: 'Mobility Sign-In',
        description: 'Ambulance & escort dispatch',
        href: '/partner/mobility/login',
        icon: 'heart',
        accent: 'coral',
      },
    ],
    sections: [
      {
        name: '3-Step Queue',
        whatItIs: 'Pick tab, review, dispatch',
        howItHelps: 'Fast partner action',
        icon: 'partners',
        accent: 'blue',
      },
      {
        name: 'Workspace Isolation',
        whatItIs: 'Scoped to your approved clinic',
        howItHelps: 'Keeps patient records isolated',
        icon: 'shield',
        accent: 'indigo',
      },
    ],
  },
  '/admin': {
    screenTitle: 'Owner & Admin Console',
    welcomeQuestion: 'Choose an admin action:',
    quickOptions: [
      {
        label: 'Owner Sign-In',
        description: 'Platform administrator portal',
        href: '/owner-console/login',
        icon: 'admin',
        accent: 'indigo',
      },
      {
        label: 'Partner Consoles',
        description: 'Inspect partner request queues',
        href: '/partners',
        icon: 'partners',
        accent: 'blue',
      },
      {
        label: 'Portal Home',
        description: 'Return to portal directory',
        href: '/',
        icon: 'home',
        accent: 'amber',
      },
    ],
    sections: [
      {
        name: 'Compliance Queue',
        whatItIs: 'Verify official HTTPS schemes',
        howItHelps: 'Stops unsafe scheme links',
        icon: 'admin',
        accent: 'green',
      },
      {
        name: 'Partner Role Approvals & Audit Logs',
        whatItIs: 'Approve workspaces & trace actions',
        howItHelps: 'Keeps tenant isolation strict',
        icon: 'shield',
        accent: 'blue',
      },
    ],
  },
  '/caregiver': {
    screenTitle: 'Family Caregiver Hub',
    welcomeQuestion: 'Pick a family care action:',
    quickOptions: [
      { label: 'Daily Check-In', description: 'Log symptoms & food', href: '/daily-care', icon: 'daily', accent: 'green' },
      { label: '3D Body Check', description: 'Mark pain spots', href: '/dashboard', icon: 'body', accent: 'blue' },
    ],
    sections: [
      { name: 'Patient Identity Lock', whatItIs: 'Switch loved one safely', howItHelps: 'Zero mix-ups between patients', icon: 'shield', accent: 'blue' },
      { name: 'Biometric / OTP Consent', whatItIs: 'Face ID, Fingerprint or SMS OTP', howItHelps: 'Confirms patient approval', icon: 'heart', accent: 'green' },
    ],
  },
  '/partner/clinician': {
    screenTitle: 'Doctor & Assistant Console',
    welcomeQuestion: 'What do you want to review?',
    quickOptions: [
      { label: 'Wellness Clinic', description: 'Psychologist & gym referrals', href: '/partner/wellness', icon: 'tips', accent: 'green' },
    ],
    sections: [
      { name: 'Line-by-Line Reports', whatItIs: 'Separated symptoms by priority', howItHelps: 'Faster, clearer root-cause care', icon: 'partners', accent: 'blue' },
      { name: 'Assistant Recovery Desk', whatItIs: 'Post-course recovery check-ins', howItHelps: 'Catches unhealed cases early', icon: 'heart', accent: 'coral' },
    ],
  },
  '/partner/pharmacy': {
    screenTitle: 'Pharmacy Fulfillment Console',
    welcomeQuestion: 'Fulfilling safe medicines:',
    quickOptions: [],
    sections: [
      { name: 'Allergy Safety Shield', whatItIs: 'Matches Rx against allergies', howItHelps: 'Blocks unsafe dispensing', icon: 'shield', accent: 'coral' },
      { name: 'Packing & Delivery Bar', whatItIs: '1-tap order progression', howItHelps: 'Updates patient & doctor live', icon: 'records', accent: 'amber' },
    ],
  },
  '/partner/mobility': {
    screenTitle: 'Mobility & SOS Dispatch',
    welcomeQuestion: 'Responding to emergencies & rides:',
    quickOptions: [],
    sections: [
      { name: 'Priority 1 Silent SOS', whatItIs: 'Unresponsive patient alerts', howItHelps: 'Dispatches ambulance immediately', icon: 'shield', accent: 'coral' },
      { name: 'Wheelchair & Escorts', whatItIs: 'Scheduled medical rides', howItHelps: 'Tracks En Route -> Arrived', icon: 'partners', accent: 'blue' },
    ],
  },
  '/partner/wellness': {
    screenTitle: 'Wellness & Alternative Clinic',
    welcomeQuestion: 'Holistic care referrals:',
    quickOptions: [
      { label: 'Doctor Console', description: 'Return to clinician view', href: '/partner/clinician', icon: 'partners', accent: 'blue' },
    ],
    sections: [
      { name: 'Referral Queue', whatItIs: 'Psychologist, Yoga & Alternative', howItHelps: 'Supports complete recovery', icon: 'tips', accent: 'green' },
    ],
  },
};

export function getWebScreenGuide(pathname: string): WebScreenGuideConfig {
  if (pathname.startsWith('/partner/') && pathname.endsWith('/login')) {
    return {
      screenTitle: 'Partner Sign-In',
      welcomeQuestion: 'Need partner sign-in help?',
      quickOptions: [
        {
          label: 'Partner Consoles',
          description: 'Open clinic & refill queues',
          href: '/partners',
          icon: 'partners',
          accent: 'blue',
        },
        {
          label: 'Portal Directory',
          description: 'Return to role selector',
          href: '/',
          icon: 'home',
          accent: 'amber',
        },
      ],
      sections: [
        {
          name: '3 Sign-In Steps',
          whatItIs: 'Google login to role check',
          howItHelps: 'Clear workspace activation',
          icon: 'shield',
          accent: 'green',
        },
      ],
    };
  }

  return SCREEN_GUIDES[pathname] ?? DEFAULT_PUBLIC_GUIDE;
}
