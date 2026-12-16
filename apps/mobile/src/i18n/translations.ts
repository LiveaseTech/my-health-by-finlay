export type SupportedLocale = 'en' | 'ar' | 'hi' | 'ta' | 'ml' | 'es' | 'de';

export const MOBILE_LOCALES: Array<{ id: SupportedLocale; label: string }> = [
  { id: 'en', label: 'English' },
  { id: 'ar', label: 'العربية' },
  { id: 'hi', label: 'हिन्दी' },
  { id: 'ta', label: 'தமிழ்' },
  { id: 'ml', label: 'മലയാളം' },
  { id: 'es', label: 'Español' },
  { id: 'de', label: 'Deutsch' },
];

export interface MobileStrings {
  tagline: string;
  freeLaunchBadge: string;
  getStarted: string;
  welcomeSubtitle: string;
  homeTitle: string;
  insightsTitle: string;
  healthTipsTitle: string;
  moreTitle: string;
  dailyCheckTitle: string;
  bodyCheckTitle: string;
  sendToDoctor: string;
  male: string;
  female: string;
  front: string;
  back: string;
  side: string;
  mild: string;
  moderate: string;
  strong: string;
  languageLabel: string;
  tapPainSpot: string;
  saveDailyRecord: string;
  highPriority: string;
  mediumPriority: string;
  mildPriority: string;
  caregiverHub: string;
  doctorDesk: string;
  pharmacyQueue: string;
  mobilitySos: string;
  wellnessClinic: string;
}

const EN_STRINGS: MobileStrings = {
  tagline: 'Your Health. Our Priority.',
  freeLaunchBadge: '100% Free Global Launch',
  getStarted: 'Get Started',
  welcomeSubtitle:
    'Manage health records, book appointments, and care for your family anywhere in the world.',
  homeTitle: 'Health Dashboard',
  insightsTitle: 'Insights',
  healthTipsTitle: 'Health Tips',
  moreTitle: 'More',
  dailyCheckTitle: 'Daily Health & Food Check-In',
  bodyCheckTitle: '3D Body Pain Check',
  sendToDoctor: 'Send to Doctor',
  male: 'Male',
  female: 'Female',
  front: 'Front',
  back: 'Back',
  side: 'Side',
  mild: 'Mild',
  moderate: 'Medium',
  strong: 'Strong',
  languageLabel: 'App Language',
  tapPainSpot: 'Tap on the body where it hurts',
  saveDailyRecord: 'Save All Daily Records',
  highPriority: 'High Priority',
  mediumPriority: 'Medium Priority',
  mildPriority: 'Mild Priority',
  caregiverHub: 'Caregiver Hub',
  doctorDesk: 'Doctor & Assistant Desk',
  pharmacyQueue: 'Pharmacy Queue',
  mobilitySos: 'Mobility & SOS',
  wellnessClinic: 'Wellness Clinic',
};

const DICTIONARY: Record<SupportedLocale, MobileStrings> = {
  en: EN_STRINGS,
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
    dailyCheckTitle: 'Chequeo Diario de Salud y Comida',
    bodyCheckTitle: 'Chequeo Corporal 3D',
    sendToDoctor: 'Enviar al médico',
    male: 'Hombre',
    female: 'Mujer',
    front: 'Frente',
    back: 'Espalda',
    side: 'Lado',
    mild: 'Leve',
    moderate: 'Medio',
    strong: 'Fuerte',
    languageLabel: 'Idioma de la app',
    tapPainSpot: 'Toque el punto de dolor en el cuerpo',
    saveDailyRecord: 'Guardar Registros Diarios',
    highPriority: 'Prioridad Alta',
    mediumPriority: 'Prioridad Media',
    mildPriority: 'Prioridad Leve',
    caregiverHub: 'Centro de Cuidadores',
    doctorDesk: 'Médico y Asistente',
    pharmacyQueue: 'Cola de Farmacia',
    mobilitySos: 'Movilidad y SOS',
    wellnessClinic: 'Clínica de Bienestar',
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
    dailyCheckTitle: 'Täglicher Gesundheits- & Essens-Check',
    bodyCheckTitle: '3D-Körpercheck',
    sendToDoctor: 'An Arzt senden',
    male: 'Männlich',
    female: 'Weiblich',
    front: 'Vorne',
    back: 'Hinten',
    side: 'Seite',
    mild: 'Leicht',
    moderate: 'Mittel',
    strong: 'Stark',
    languageLabel: 'App-Sprache',
    tapPainSpot: 'Tippen Sie auf die schmerzende Stelle',
    saveDailyRecord: 'Tagesberichte speichern',
    highPriority: 'Hohe Priorität',
    mediumPriority: 'Mittlere Priorität',
    mildPriority: 'Leichte Priorität',
    caregiverHub: 'Pflege-Hub',
    doctorDesk: 'Arzt & Assistenz',
    pharmacyQueue: 'Apotheken-Aufträge',
    mobilitySos: 'Mobilität & SOS',
    wellnessClinic: 'Wellness-Klinik',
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
    dailyCheckTitle: 'الفحص اليومي للصحة والطعام',
    bodyCheckTitle: 'فحص الجسم ثلاثي الأبعاد',
    sendToDoctor: 'إرسال إلى الطبيب',
    male: 'ذكر',
    female: 'أنثى',
    front: 'أمام',
    back: 'خلف',
    side: 'جانب',
    mild: 'خفيف',
    moderate: 'متوسط',
    strong: 'شديد',
    languageLabel: 'لغة التطبيق',
    tapPainSpot: 'المس موضع الألم على الجسم',
    saveDailyRecord: 'حفظ السجلات اليومية',
    highPriority: 'أولوية عالية',
    mediumPriority: 'أولوية متوسطة',
    mildPriority: 'أولوية خفيفة',
    caregiverHub: 'مركز مقدم الرعاية',
    doctorDesk: 'مكتب الطبيب والمساعد',
    pharmacyQueue: 'طلبات الصيدلية',
    mobilitySos: 'الطوارئ والتنقل',
    wellnessClinic: 'عيادة العافية',
  },
  hi: {
    tagline: 'आपका स्वास्थ्य। हमारी प्राथमिकता।',
    freeLaunchBadge: '100% मुफ़्त वैश्विक लॉन्च',
    getStarted: 'शुरू करें',
    welcomeSubtitle:
      'दुनिया में कहीं भी स्वास्थ्य रिकॉर्ड संभालें, अपॉइंटमेंट बुक करें और परिवार की देखभाल करें।',
    homeTitle: 'स्वास्थ्य डैशबोर्ड',
    insightsTitle: 'जानकारी',
    healthTipsTitle: 'स्वास्थ्य सुझाव',
    moreTitle: 'और',
    dailyCheckTitle: 'दैनिक स्वास्थ्य और भोजन जांच',
    bodyCheckTitle: '3D बॉडी दर्द जांच',
    sendToDoctor: 'डॉक्टर को भेजें',
    male: 'पुरुष',
    female: 'महिला',
    front: 'सामने',
    back: 'पीछे',
    side: 'बगल',
    mild: 'हल्का',
    moderate: 'मध्यम',
    strong: 'तेज़',
    languageLabel: 'ऐप भाषा',
    tapPainSpot: 'शरीर पर दर्द की जगह छुएँ',
    saveDailyRecord: 'दैनिक रिकॉर्ड सहेजें',
    highPriority: 'उच्च प्राथमिकता',
    mediumPriority: 'मध्यम प्राथमिकता',
    mildPriority: 'हल्की प्राथमिकता',
    caregiverHub: 'देखभालकर्ता केंद्र',
    doctorDesk: 'डॉक्टर और सहायक डेस्क',
    pharmacyQueue: 'फार्मेसी कतार',
    mobilitySos: 'एम्बुलेंस व SOS',
    wellnessClinic: 'वेलनेस क्लिनिक',
  },
  ta: {
    tagline: 'உங்கள் நலம். எங்கள் முன்னுரிமை.',
    freeLaunchBadge: '100% இலவச உலக வெளியீடு',
    getStarted: 'தொடங்குங்கள்',
    welcomeSubtitle:
      'மருத்துவ பதிவுகள், மருத்துவர் நேரம் மற்றும் குடும்ப நலனை எங்கிருந்தும் நிர்வகிக்கவும்.',
    homeTitle: 'சுகாதார முகப்பு',
    insightsTitle: 'நுண்ணறிவு',
    healthTipsTitle: 'குறிப்புகள்',
    moreTitle: 'மேலும்',
    dailyCheckTitle: 'தினசரி உடல் & உணவு சோதனை',
    bodyCheckTitle: '3D உடல் வலி சோதனை',
    sendToDoctor: 'மருத்துவருக்கு அனுப்பு',
    male: 'ஆண்',
    female: 'பெண்',
    front: 'முன்',
    back: 'பின்',
    side: 'பக்கம்',
    mild: 'லேசான',
    moderate: 'நடுத்தர',
    strong: 'கடுமையான',
    languageLabel: 'செயலி மொழி',
    tapPainSpot: 'உடலில் வலி உள்ள இடத்தைத் தொடவும்',
    saveDailyRecord: 'தினசரி பதிவைச் சேமி',
    highPriority: 'அதிக முன்னுரிமை',
    mediumPriority: 'நடுத்தர முன்னுரிமை',
    mildPriority: 'குறைந்த முன்னுரிமை',
    caregiverHub: 'பராமரிப்பாளர் மையம்',
    doctorDesk: 'மருத்துவர் & உதவியாளர்',
    pharmacyQueue: 'மருந்தக வரிசை',
    mobilitySos: 'அவசர & போக்குவரத்து',
    wellnessClinic: 'நலவாழ்வு மையம்',
  },
  ml: {
    tagline: 'നിങ്ങളുടെ ആരോഗ്യം. ഞങ്ങളുടെ മുൻഗണന.',
    freeLaunchBadge: '100% സൗജന്യ ലോഞ്ച്',
    getStarted: 'ആരംഭിക്കുക',
    welcomeSubtitle:
      'ആരോഗ്യ രേഖകൾ സൂക്ഷിക്കാനും ഡോക്ടറെ കാണാനും കുടുംബത്തെ കരുതാനും എളുപ്പവഴി.',
    homeTitle: 'ഹെൽത്ത് ഡാഷ്ബോർഡ്',
    insightsTitle: 'ഉൾക്കാഴ്ച',
    healthTipsTitle: 'നുറുങ്ങുകൾ',
    moreTitle: 'കൂടുതൽ',
    dailyCheckTitle: 'ദിവസേന ആരോഗ്യ & ഭക്ഷണ പരിശോധന',
    bodyCheckTitle: '3D ശരീര വേദന പരിശോധന',
    sendToDoctor: 'ഡോക്ടർക്ക് അയയ്ക്കുക',
    male: 'പുരുഷൻ',
    female: 'സ്ത്രീ',
    front: 'മുൻവശം',
    back: 'പിൻവശം',
    side: 'വശം',
    mild: 'നേരിയ',
    moderate: 'ഇടത്തരം',
    strong: 'ശക്തമായ',
    languageLabel: 'ആപ്പ് ഭാഷ',
    tapPainSpot: 'ശരീരത്തിൽ വേദനയുള്ള ഭാഗത്ത് തൊടുക',
    saveDailyRecord: 'ദൈനംദിന രേഖ സംരക്ഷിക്കുക',
    highPriority: 'ഉയർന്ന മുൻഗണന',
    mediumPriority: 'ഇടത്തരം മുൻഗണന',
    mildPriority: 'നേരിയ മുൻഗണന',
    caregiverHub: 'കെയർഗിവർ ഹബ്',
    doctorDesk: 'ഡോക്ടർ & അസിസ്റ്റന്റ്',
    pharmacyQueue: 'ഫാർമസി നിര',
    mobilitySos: 'മൊബിലിറ്റി & SOS',
    wellnessClinic: 'വെൽനസ് ക്ലിനിക്',
  },
};

export function getStrings(locale: SupportedLocale = 'en'): MobileStrings {
  return DICTIONARY[locale] ?? EN_STRINGS;
}
