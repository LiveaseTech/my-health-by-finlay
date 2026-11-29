export type SupportedLocale = 'en' | 'es' | 'fr' | 'de' | 'ar';

export interface MobileStrings {
  tagline: string;
  freeLaunchBadge: string;
  getStarted: string;
  welcomeSubtitle: string;
  homeTitle: string;
  insightsTitle: string;
  healthTipsTitle: string;
  moreTitle: string;
}

const DICTIONARY: Record<SupportedLocale, MobileStrings> = {
  en: {
    tagline: 'Your Health. Our Priority.',
    freeLaunchBadge: '100% Free Global Launch',
    getStarted: 'Get Started',
    welcomeSubtitle:
      'Manage health records, book appointments, and care for your family anywhere in the world.',
    homeTitle: 'Health Dashboard',
    insightsTitle: 'Insights',
    healthTipsTitle: 'Health Tips',
    moreTitle: 'More',
  },
  es: {
    tagline: 'Tu Salud. Nuestra Prioridad.',
    freeLaunchBadge: 'Lanzamiento Global Gratuito',
    getStarted: 'Comenzar',
    welcomeSubtitle:
      'Gestiona tus registros médicos, reserva citas y cuida a tu familia en todo el mundo.',
    homeTitle: 'Panel de Salud',
    insightsTitle: 'Resumen',
    healthTipsTitle: 'Consejos',
    moreTitle: 'Más',
  },
  fr: {
    tagline: 'Votre Santé. Notre Priorité.',
    freeLaunchBadge: 'Lancement Mondial Gratuit',
    getStarted: 'Commencer',
    welcomeSubtitle:
      'Gérez vos dossiers médicaux, prenez rendez-vous et veillez sur votre famille partout.',
    homeTitle: 'Tableau de Santé',
    insightsTitle: 'Analyses',
    healthTipsTitle: 'Conseils',
    moreTitle: 'Plus',
  },
  de: {
    tagline: 'Ihre Gesundheit. Unsere Priorität.',
    freeLaunchBadge: 'Kostenloser Globaler Start',
    getStarted: 'Loslegen',
    welcomeSubtitle:
      'Verwalten Sie Gesundheitsdaten, buchen Sie Termine und begleiten Sie Ihre Familie weltweit.',
    homeTitle: 'Gesundheits-Dashboard',
    insightsTitle: 'Einblicke',
    healthTipsTitle: 'Tipps',
    moreTitle: 'Mehr',
  },
  ar: {
    tagline: 'صحتك. أولويتنا.',
    freeLaunchBadge: 'إطلاق عالمي مجاني',
    getStarted: 'ابدأ الآن',
    welcomeSubtitle:
      'إدارة السجلات الصحية، حجز المواعيد، ورعاية عائلتك في أي مكان في العالم.',
    homeTitle: 'لوحة الصحة',
    insightsTitle: 'التحليلات',
    healthTipsTitle: 'نصائح صحية',
    moreTitle: 'المزيد',
  },
};

export function getStrings(locale: SupportedLocale = 'en'): MobileStrings {
  return DICTIONARY[locale] ?? DICTIONARY.en;
}
