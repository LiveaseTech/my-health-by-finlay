export interface ErrorSolutionGuide {
  title: string;
  whatHappened: string;
  whyItHappened: string;
  steps: string[];
  secondaryLink?: {
    label: string;
    href: string;
  };
}

export function buildAuthErrorSolution(
  category: string,
  userMessage: string,
  requiresReauth: boolean,
): ErrorSolutionGuide {
  if (category === 'cancelled') {
    return {
      title: 'Google sign-in window was closed',
      whatHappened: userMessage,
      whyItHappened:
        'The Google pop-up window closed before you finished picking your account, or your browser blocked pop-ups.',
      steps: [
        'Check your browser address bar for a "Pop-up blocked" icon and allow pop-ups for localhost.',
        'Click "Continue with Google" again and choose your Google account.',
        'Stay on the window until it closes automatically and opens your dashboard.',
      ],
    };
  }

  if (category === 'expired' || requiresReauth) {
    return {
      title: 'Your sign-in session timed out',
      whatHappened: userMessage,
      whyItHappened:
        'For your safety, login tokens expire after a while so nobody else can use an old session.',
      steps: [
        'Click "Continue with Google" or "Try Again" below.',
        'Pick your Google account to confirm it is still you.',
        'You will return right back to your page.',
      ],
    };
  }

  if (category === 'permission') {
    return {
      title: 'This account does not have access here',
      whatHappened: userMessage,
      whyItHappened:
        'Your current Google account is either disabled or has a different role (for example, Patient instead of Doctor or Admin).',
      steps: [
        'Click "Choose Another Account" if you have a work or partner Google email.',
        'If this is your only email, ask your Platform Owner to approve your role in Cloud Firestore.',
        'You can also go back to the Home page to use Patient & Family tools.',
      ],
      secondaryLink: { label: 'Back to Home', href: '/' },
    };
  }

  if (category === 'configuration') {
    return {
      title: 'Firebase setup needs one quick setting',
      whatHappened: userMessage,
      whyItHappened:
        'Either Google Sign-In is not turned on yet in Firebase Console, or this website address (localhost port) is not in Authorized Domains.',
      steps: [
        'Open Firebase Console -> Authentication -> Sign-in method and enable Google.',
        'Under Authentication -> Settings -> Authorized domains, make sure "localhost" is listed.',
        'Verify your keys in apps/web/.env.local match your Firebase project, then restart and try again.',
      ],
      secondaryLink: { label: 'Back to Home', href: '/' },
    };
  }

  if (category === 'network') {
    return {
      title: 'Cannot reach Google Sign-In right now',
      whatHappened: userMessage,
      whyItHappened:
        'Your internet connection dropped or a firewall/VPN blocked Google authentication.',
      steps: [
        'Check that your Wi-Fi or mobile internet is connected.',
        'Turn off strict VPN or ad-blockers for localhost if they block accounts.google.com.',
        'Click "Try Again" below.',
      ],
    };
  }

  return {
    title: 'We could not finish signing you in',
    whatHappened: userMessage,
    whyItHappened:
      'An unexpected authentication issue stopped the sign-in request.',
    steps: [
      'Click "Try Again" to open the Google sign-in window again.',
      'If it repeats, check that Firebase keys are saved in apps/web/.env.local.',
      'Or return to the Home page and use the link for your user group.',
    ],
    secondaryLink: { label: 'Back to Home', href: '/' },
  };
}

export function buildFirestoreErrorSolution(error: {
  isOffline: boolean;
  isPermissionDenied: boolean;
  message: string;
}): ErrorSolutionGuide {
  if (error.isOffline) {
    return {
      title: 'No internet or database connection right now',
      whatHappened: error.message,
      whyItHappened:
        'Your device is offline, or Cloud Firestore could not be reached from this browser.',
      steps: [
        'Check that your Wi-Fi or internet connection is working.',
        'Confirm Firebase keys in apps/web/.env.local point to your live project.',
        'Click "Try Again" below to reload your records.',
      ],
      secondaryLink: { label: 'Back to Home', href: '/' },
    };
  }

  if (error.isPermissionDenied) {
    return {
      title: 'This account cannot view these records yet',
      whatHappened: error.message,
      whyItHappened:
        'Cloud Firestore Security Rules blocked this request because your account needs an approved role or workspace ID.',
      steps: [
        'Confirm you signed in on the right portal for your role (Patient, Doctor, Pharmacy, Mobility, or Owner).',
        'Ask your Platform Owner to assign your role or workspaceId in Cloud Firestore.',
        'Sign out and sign back in after your role is updated, then click "Try Again".',
      ],
      secondaryLink: { label: 'Open Sign-In', href: '/login' },
    };
  }

  return {
    title: 'We could not load this list right now',
    whatHappened: error.message,
    whyItHappened:
      'A required database index may still be building, or a temporary query issue occurred.',
    steps: [
      'Wait 30 seconds and click "Try Again".',
      'If you are the admin, confirm firestore.indexes.json and firestore.rules are deployed.',
      'You can return to Home anytime without losing your place.',
    ],
    secondaryLink: { label: 'Back to Home', href: '/' },
  };
}
