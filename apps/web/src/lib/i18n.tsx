'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type LocaleId = 'en' | 'ar' | 'hi' | 'ta' | 'ml' | 'es' | 'de';

export const LOCALES: Array<{ id: LocaleId; label: string; rtl: boolean }> = [
  { id: 'en', label: 'English', rtl: false },
  { id: 'ar', label: 'العربية', rtl: true },
  { id: 'hi', label: 'हिन्दी', rtl: false },
  { id: 'ta', label: 'தமிழ்', rtl: false },
  { id: 'ml', label: 'മലയാളം', rtl: false },
  { id: 'es', label: 'Español', rtl: false },
  { id: 'de', label: 'Deutsch', rtl: false },
];

export type MessageKey =
  | 'navHome'
  | 'navDailyCare'
  | 'navRecords'
  | 'navInsights'
  | 'navTips'
  | 'navMore'
  | 'signIn'
  | 'bodyTitle'
  | 'bodyHint'
  | 'male'
  | 'female'
  | 'front'
  | 'back'
  | 'left'
  | 'right'
  | 'spin'
  | 'undo'
  | 'clear'
  | 'painSpots'
  | 'noSpots'
  | 'mild'
  | 'moderate'
  | 'strong'
  | 'submit'
  | 'sentOk'
  | 'language'
  | 'turnTap'
  | 'drawPain'
  | 'drawSwelling'
  | 'saveDailyRecord'
  | 'shareWithDoctor'
  | 'highPriority'
  | 'mediumPriority'
  | 'mildPriority'
  | 'addAnotherProblem'
  | 'noDiagnosisNotice'
  | 'navCaregiver'
  | 'navDoctor'
  | 'navPharmacy'
  | 'navMobility'
  | 'navWellness'
  | 'navOwner';

type Dict = Record<MessageKey, string>;

const EN: Dict = {
  navHome: 'Home',
  navDailyCare: 'Daily Check-In',
  navRecords: 'Records & Share',
  navInsights: 'Insights',
  navTips: 'Health Tips',
  navMore: 'More',
  signIn: 'Sign In',
  bodyTitle: 'Where does it hurt?',
  bodyHint: 'Drag to turn the body. Tap the painful spot.',
  male: 'Male',
  female: 'Female',
  front: 'Front',
  back: 'Back',
  left: 'Left',
  right: 'Right',
  spin: 'Spin',
  undo: 'Undo',
  clear: 'Clear',
  painSpots: 'Marked spots',
  noSpots: 'No spot marked yet',
  mild: 'Mild',
  moderate: 'Medium',
  strong: 'Strong',
  submit: 'Send to Doctor',
  sentOk: 'Sent to your doctor',
  language: 'Language',
  turnTap: 'Turn / Tap',
  drawPain: 'Draw Pain',
  drawSwelling: 'Draw Swelling',
  saveDailyRecord: 'Save All Daily Records',
  shareWithDoctor: 'Share With Doctor (Optional)',
  highPriority: 'High Priority',
  mediumPriority: 'Medium Priority',
  mildPriority: 'Mild Priority',
  addAnotherProblem: '+ Yes, Add Another Problem',
  noDiagnosisNotice:
    'My Health organizes each concern clearly for better communication with your Doctor. We never diagnose or give medical conclusions — only your qualified Doctor decides the root cause and treatment.',
  navCaregiver: 'Caregiver Hub',
  navDoctor: 'Doctor & Assistant',
  navPharmacy: 'Pharmacy Orders',
  navMobility: 'SOS & Dispatch',
  navWellness: 'Wellness Clinic',
  navOwner: 'Owner Console',
};

const DICTIONARY: Record<LocaleId, Dict> = {
  en: EN,
  ar: {
    navHome: 'الرئيسية',
    navDailyCare: 'الفحص اليومي',
    navRecords: 'السجلات والمشاركة',
    navInsights: 'التحليلات',
    navTips: 'نصائح صحية',
    navMore: 'المزيد',
    signIn: 'تسجيل الدخول',
    bodyTitle: 'أين يوجد الألم؟',
    bodyHint: 'اسحب لتدوير الجسم. المس مكان الألم.',
    male: 'ذكر',
    female: 'أنثى',
    front: 'أمام',
    back: 'خلف',
    left: 'يسار',
    right: 'يمين',
    spin: 'تدوير',
    undo: 'تراجع',
    clear: 'مسح',
    painSpots: 'المواضع المحددة',
    noSpots: 'لم يتم تحديد موضع بعد',
    mild: 'خفيف',
    moderate: 'متوسط',
    strong: 'شديد',
    submit: 'إرسال إلى الطبيب',
    sentOk: 'تم الإرسال إلى طبيبك',
    language: 'اللغة',
    turnTap: 'تدوير / لمس',
    drawPain: 'رسم الألم',
    drawSwelling: 'رسم التورم',
    saveDailyRecord: 'حفظ السجلات اليومية',
    shareWithDoctor: 'مشاركة مع الطبيب (اختياري)',
    highPriority: 'أولوية عالية',
    mediumPriority: 'أولوية متوسطة',
    mildPriority: 'أولوية خفيفة',
    addAnotherProblem: '+ نعم، أضف مشكلة أخرى',
    noDiagnosisNotice:
      'ينظم تطبيق صحتي كل مشكلة بوضوح لتواصل أفضل مع طبيبك. نحن لا نشخّص ولا نصدر استنتاجات طبية — طبيبك المؤهل وحده يحدد السبب والعلاج.',
    navCaregiver: 'مركز مقدم الرعاية',
    navDoctor: 'الطبيب والمساعد',
    navPharmacy: 'طلبات الصيدلية',
    navMobility: 'الطوارئ والتنقل',
    navWellness: 'عيادة العافية',
    navOwner: 'لوحة المالك',
  },
  hi: {
    navHome: 'होम',
    navDailyCare: 'दैनिक जांच',
    navRecords: 'रिकॉर्ड और शेयर',
    navInsights: 'जानकारी',
    navTips: 'स्वास्थ्य सुझाव',
    navMore: 'और',
    signIn: 'साइन इन',
    bodyTitle: 'दर्द कहाँ है?',
    bodyHint: 'शरीर घुमाने के लिए खींचें। दर्द की जगह छुएँ।',
    male: 'पुरुष',
    female: 'महिला',
    front: 'सामने',
    back: 'पीछे',
    left: 'बायाँ',
    right: 'दायाँ',
    spin: 'घुमाएँ',
    undo: 'वापस',
    clear: 'मिटाएँ',
    painSpots: 'चिह्नित जगहें',
    noSpots: 'अभी कोई जगह चिह्नित नहीं',
    mild: 'हल्का',
    moderate: 'मध्यम',
    strong: 'तेज़',
    submit: 'डॉक्टर को भेजें',
    sentOk: 'आपके डॉक्टर को भेज दिया गया',
    language: 'भाषा',
    turnTap: 'घुमाएँ / छुएँ',
    drawPain: 'दर्द रेखा खींचें',
    drawSwelling: 'सूजन रेखा खींचें',
    saveDailyRecord: 'दैनिक रिकॉर्ड सहेजें',
    shareWithDoctor: 'डॉक्टर के साथ साझा करें (वैकल्पिक)',
    highPriority: 'उच्च प्राथमिकता',
    mediumPriority: 'मध्यम प्राथमिकता',
    mildPriority: 'हल्की प्राथमिकता',
    addAnotherProblem: '+ हाँ, एक और समस्या जोड़ें',
    noDiagnosisNotice:
      'माय हेल्थ आपके डॉक्टर से बेहतर संवाद के लिए हर समस्या को स्पष्ट रूप से व्यवस्थित करता है। हम कोई निदान या चिकित्सीय निष्कर्ष नहीं देते — केवल आपके डॉक्टर ही मूल कारण तय करते हैं।',
    navCaregiver: 'देखभालकर्ता केंद्र',
    navDoctor: 'डॉक्टर और सहायक',
    navPharmacy: 'फार्मेसी ऑर्डर',
    navMobility: 'एम्बुलेंस व SOS',
    navWellness: 'वेलनेस क्लिनिक',
    navOwner: 'ओनर कंसोल',
  },
  ta: {
    navHome: 'முகப்பு',
    navDailyCare: 'தினசரி சோதனை',
    navRecords: 'பதிவுகள் & பகிர்வு',
    navInsights: 'நுண்ணறிவு',
    navTips: 'சுகாதார குறிப்புகள்',
    navMore: 'மேலும்',
    signIn: 'உள்நுழை',
    bodyTitle: 'எங்கே வலி?',
    bodyHint: 'உடலைத் திருப்ப இழுக்கவும். வலி உள்ள இடத்தைத் தொடவும்.',
    male: 'ஆண்',
    female: 'பெண்',
    front: 'முன்',
    back: 'பின்',
    left: 'இடது',
    right: 'வலது',
    spin: 'சுழற்று',
    undo: 'திரும்பு',
    clear: 'அழி',
    painSpots: 'குறித்த இடங்கள்',
    noSpots: 'இடம் எதுவும் குறிக்கப்படவில்லை',
    mild: 'லேசான',
    moderate: 'நடுத்தர',
    strong: 'கடுமையான',
    submit: 'மருத்துவருக்கு அனுப்பு',
    sentOk: 'உங்கள் மருத்துவருக்கு அனுப்பப்பட்டது',
    language: 'மொழி',
    turnTap: 'திருப்பு / தொடு',
    drawPain: 'வலி வரை',
    drawSwelling: 'வீக்கம் வரை',
    saveDailyRecord: 'தினசரி பதிவைச் சேமி',
    shareWithDoctor: 'மருத்துவருடன் பகிர் (விருப்பம்)',
    highPriority: 'அதிக முன்னுரிமை',
    mediumPriority: 'நடுத்தர முன்னுரிமை',
    mildPriority: 'குறைந்த முன்னுரிமை',
    addAnotherProblem: '+ ஆம், மற்றொரு பிரச்சனை சேர்',
    noDiagnosisNotice:
      'மருத்துவருடன் தெளிவான தொடர்புக்காக ஒவ்வொரு பிரச்சனையையும் My Health வரிசைப்படுத்துகிறது. நாங்கள் மருத்துவ முடிவுகளை வழங்குவதில்லை — தகுதியான மருத்துவரே காரணத்தைத் தீர்மானிப்பார்.',
    navCaregiver: 'பராமரிப்பாளர் மையம்',
    navDoctor: 'மருத்துவர் & உதவியாளர்',
    navPharmacy: 'மருந்தக ஆர்டர்கள்',
    navMobility: 'அவசர & போக்குவரத்து',
    navWellness: 'நலவாழ்வு மையம்',
    navOwner: 'உரிமையாளர் முகப்பு',
  },
  ml: {
    navHome: 'ഹോം',
    navDailyCare: 'ദിവസേന പരിശോധന',
    navRecords: 'രേഖകൾ & പങ്കിടൽ',
    navInsights: 'ഉൾക്കാഴ്ച',
    navTips: 'ആരോഗ്യ നുറുങ്ങുകൾ',
    navMore: 'കൂടുതൽ',
    signIn: 'സൈൻ ഇൻ',
    bodyTitle: 'എവിടെയാണ് വേദന?',
    bodyHint: 'ശരീരം തിരിക്കാൻ വലിക്കുക. വേദനയുള്ള ഭാഗത്ത് തൊടുക.',
    male: 'പുരുഷൻ',
    female: 'സ്ത്രീ',
    front: 'മുൻവശം',
    back: 'പിൻവശം',
    left: 'ഇടത്',
    right: 'വലത്',
    spin: 'തിരിക്കുക',
    undo: 'തിരികെ',
    clear: 'മായ്ക്കുക',
    painSpots: 'അടയാളപ്പെടുത്തിയ ഭാഗങ്ങൾ',
    noSpots: 'ഒരു ഭാഗവും അടയാളപ്പെടുത്തിയിട്ടില്ല',
    mild: 'നേരിയ',
    moderate: 'ഇടത്തരം',
    strong: 'ശക്തമായ',
    submit: 'ഡോക്ടർക്ക് അയയ്ക്കുക',
    sentOk: 'നിങ്ങളുടെ ഡോക്ടർക്ക് അയച്ചു',
    language: 'ഭാഷ',
    turnTap: 'തിരിക്കുക / തൊടുക',
    drawPain: 'വേദന വരയ്ക്കുക',
    drawSwelling: 'വീക്കം വരയ്ക്കുക',
    saveDailyRecord: 'ദൈനംദിന രേഖ സംരക്ഷിക്കുക',
    shareWithDoctor: 'ഡോക്ടറുമായി പങ്കിടുക (ഐച്ഛികം)',
    highPriority: 'ഉയർന്ന മുൻഗണന',
    mediumPriority: 'ഇടത്തരം മുൻഗണന',
    mildPriority: 'നേരിയ മുൻഗണന',
    addAnotherProblem: '+ അതെ, മറ്റൊരു പ്രശ്നം ചേർക്കുക',
    noDiagnosisNotice:
      'മികച്ച ആശയവിനിമയത്തിനായി ഓരോ പ്രശ്നവും വ്യക്തമായി ക്രമീകരിക്കുകയാണ് ചെയ്യുന്നത്. ഞങ്ങൾ രോഗനിർണ്ണയം നടത്തുന്നില്ല — യോഗ്യനായ ഡോക്ടർ മാത്രമാണ് കാരണം തീരുമാനിക്കുന്നത്.',
    navCaregiver: 'കെയർഗിവർ ഹബ്',
    navDoctor: 'ഡോക്ടർ & അസിസ്റ്റന്റ്',
    navPharmacy: 'ഫാർമസി ഓർഡറുകൾ',
    navMobility: 'മൊബിലിറ്റി & SOS',
    navWellness: 'വെൽനസ് ക്ലിനിക്',
    navOwner: 'ഓണർ കൺസോൾ',
  },
  es: {
    navHome: 'Inicio',
    navDailyCare: 'Chequeo Diario',
    navRecords: 'Registros y Compartir',
    navInsights: 'Resumen',
    navTips: 'Consejos',
    navMore: 'Más',
    signIn: 'Iniciar sesión',
    bodyTitle: '¿Dónde le duele?',
    bodyHint: 'Arrastre para girar el cuerpo. Toque el punto de dolor.',
    male: 'Hombre',
    female: 'Mujer',
    front: 'Frente',
    back: 'Espalda',
    left: 'Izquierda',
    right: 'Derecha',
    spin: 'Girar',
    undo: 'Deshacer',
    clear: 'Borrar',
    painSpots: 'Puntos marcados',
    noSpots: 'Aún no hay puntos marcados',
    mild: 'Leve',
    moderate: 'Medio',
    strong: 'Fuerte',
    submit: 'Enviar al médico',
    sentOk: 'Enviado a su médico',
    language: 'Idioma',
    turnTap: 'Girar / Tocar',
    drawPain: 'Dibujar Dolor',
    drawSwelling: 'Dibujar Hinchazón',
    saveDailyRecord: 'Guardar Registro Diario',
    shareWithDoctor: 'Compartir con Médico (Opcional)',
    highPriority: 'Prioridad Alta',
    mediumPriority: 'Prioridad Media',
    mildPriority: 'Prioridad Leve',
    addAnotherProblem: '+ Sí, Agregar Otro Problema',
    noDiagnosisNotice:
      'My Health organiza cada molestia claramente para comunicar mejor con su médico. Nunca damos diagnósticos ni conclusiones médicas.',
    navCaregiver: 'Centro de Cuidadores',
    navDoctor: 'Médico y Asistente',
    navPharmacy: 'Órdenes de Farmacia',
    navMobility: 'Movilidad y SOS',
    navWellness: 'Clínica de Bienestar',
    navOwner: 'Consola Propietario',
  },
  de: {
    navHome: 'Start',
    navDailyCare: 'Täglicher Check',
    navRecords: 'Akten & Teilen',
    navInsights: 'Einblicke',
    navTips: 'Tipps',
    navMore: 'Mehr',
    signIn: 'Anmelden',
    bodyTitle: 'Wo tut es weh?',
    bodyHint: 'Ziehen, um den Körper zu drehen. Schmerzstelle antippen.',
    male: 'Männlich',
    female: 'Weiblich',
    front: 'Vorne',
    back: 'Hinten',
    left: 'Links',
    right: 'Rechts',
    spin: 'Drehen',
    undo: 'Zurück',
    clear: 'Löschen',
    painSpots: 'Markierte Stellen',
    noSpots: 'Noch keine Stelle markiert',
    mild: 'Leicht',
    moderate: 'Mittel',
    strong: 'Stark',
    submit: 'An Arzt senden',
    sentOk: 'An Ihren Arzt gesendet',
    language: 'Sprache',
    turnTap: 'Drehen / Tippen',
    drawPain: 'Schmerz zeichnen',
    drawSwelling: 'Schwellung zeichnen',
    saveDailyRecord: 'Tagesbericht speichern',
    shareWithDoctor: 'Mit Arzt teilen (Optional)',
    highPriority: 'Hohe Priorität',
    mediumPriority: 'Mittlere Priorität',
    mildPriority: 'Leichte Priorität',
    addAnotherProblem: '+ Ja, weiteres Problem hinzufügen',
    noDiagnosisNotice:
      'My Health ordnet jedes Anliegen übersichtlich für bessere Kommunikation mit Ihrem Arzt. Wir stellen keine medizinischen Diagnosen.',
    navCaregiver: 'Pflege-Hub',
    navDoctor: 'Arzt & Assistenz',
    navPharmacy: 'Apotheken-Aufträge',
    navMobility: 'Mobilität & SOS',
    navWellness: 'Wellness-Klinik',
    navOwner: 'Eigentümer-Konsole',
  },
};

const STORAGE_KEY = 'finlay_locale_v1';

interface I18nValue {
  locale: LocaleId;
  setLocale: (locale: LocaleId) => void;
  t: (key: MessageKey) => string;
}

const I18nContext = createContext<I18nValue>({
  locale: 'en',
  setLocale: () => undefined,
  t: (key) => EN[key],
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<LocaleId>('en');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as LocaleId | null;
      if (saved && LOCALES.some((l) => l.id === saved)) {
        setLocaleState(saved);
      }
    } catch {
      // storage unavailable
    }
  }, []);

  useEffect(() => {
    const meta = LOCALES.find((l) => l.id === locale);
    document.documentElement.lang = locale;
    document.documentElement.dir = meta?.rtl ? 'rtl' : 'ltr';
  }, [locale]);

  const setLocale = useCallback((next: LocaleId) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // storage unavailable
    }
  }, []);

  const value = useMemo<I18nValue>(
    () => ({
      locale,
      setLocale,
      t: (key) => DICTIONARY[locale][key] ?? EN[key],
    }),
    [locale, setLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  return useContext(I18nContext);
}
