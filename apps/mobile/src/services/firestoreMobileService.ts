import {
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  where,
  type DocumentData,
} from 'firebase/firestore';
import {
  VERIFIED_GOVERNMENT_SCHEMES,
  type VerifiedGovScheme,
} from '../data/servicesCatalog';
import {
  getMobileFirebaseConfigStatus,
  getMobileFirestore,
} from './firebaseClient';

export interface MobileSchemesResult {
  source: 'firestore' | 'offline-fallback';
  schemes: VerifiedGovScheme[];
  helperNote: string;
}

function isValidHttpsSchemeUrl(url: unknown): url is string {
  return typeof url === 'string' && url.startsWith('https://');
}

function mapDocToScheme(
  id: string,
  data: DocumentData,
  fallbackCountryCode: string,
): VerifiedGovScheme | null {
  if (!isValidHttpsSchemeUrl(data.officialSourceUrl)) {
    return null;
  }
  if (
    typeof data.schemeName !== 'string' ||
    typeof data.officialDomain !== 'string'
  ) {
    return null;
  }

  return {
    id,
    countryCode:
      typeof data.countryCode === 'string'
        ? data.countryCode
        : fallbackCountryCode,
    schemeName: data.schemeName,
    regionLabel:
      typeof data.regionLabel === 'string'
        ? data.regionLabel
        : `${fallbackCountryCode} Official Portal`,
    eligibilitySummary:
      typeof data.eligibilitySummary === 'string'
        ? data.eligibilitySummary
        : 'Check eligibility directly on the official government website.',
    benefitsSummary:
      typeof data.benefitsSummary === 'string'
        ? data.benefitsSummary
        : 'Official public health and welfare support.',
    enrollmentWindow:
      typeof data.enrollmentWindow === 'string'
        ? data.enrollmentWindow
        : 'Check official enrollment dates',
    officialDomain: data.officialDomain,
    officialSourceUrl: data.officialSourceUrl,
    verificationStatus: 'VERIFIED_OFFICIAL',
  };
}

export async function fetchVerifiedMobileSchemes(
  countryCode: string,
): Promise<MobileSchemesResult> {
  const fallback = VERIFIED_GOVERNMENT_SCHEMES.filter(
    (item) => item.countryCode === countryCode,
  );

  const db = getMobileFirestore();
  if (!db) {
    return {
      source: 'offline-fallback',
      schemes: fallback,
      helperNote:
        'Showing built-in verified government links. Connect Firebase in apps/mobile/.env to load live updates.',
    };
  }

  try {
    const schemesQuery = query(
      collection(db, 'governmentSchemes'),
      where('countryCode', '==', countryCode),
      where('reviewStatus', '==', 'VERIFIED_OFFICIAL'),
      orderBy('updatedAt', 'desc'),
      limit(20),
    );
    const snapshot = await getDocs(schemesQuery);
    const mapped = snapshot.docs
      .map((doc) => mapDocToScheme(doc.id, doc.data(), countryCode))
      .filter((item): item is VerifiedGovScheme => item !== null);

    if (mapped.length > 0) {
      return {
        source: 'firestore',
        schemes: mapped,
        helperNote:
          'Loaded live verified official schemes from Cloud Firestore.',
      };
    }

    return {
      source: 'offline-fallback',
      schemes: fallback,
      helperNote:
        'No custom live schemes added for this country yet, so we are showing verified built-in government portals.',
    };
  } catch {
    return {
      source: 'offline-fallback',
      schemes: fallback,
      helperNote:
        'Cloud Firestore could not be reached right now, so we are showing verified offline government links.',
    };
  }
}

export function getMobileFirebaseReadinessNote(): {
  connected: boolean;
  label: string;
  detail: string;
} {
  const status = getMobileFirebaseConfigStatus();
  if (status.configured) {
    return {
      connected: true,
      label: 'Connected',
      detail: `Cloud Firestore is configured for project ${status.projectId}. Live verified schemes sync automatically.`,
    };
  }

  return {
    connected: false,
    label: 'Preview Mode',
    detail:
      'Add your EXPO_PUBLIC_FIREBASE_* keys in apps/mobile/.env to turn on live Cloud Firestore sync. All built-in offline previews continue working safely.',
  };
}
