import type { AccountRole, Lang, StructureCategory } from './types';

export interface TrText {
  fr: string;
  ar: string;
  en: string;
}

export function t(lang: Lang, text: TrText): string {
  return text[lang];
}

export const UI = {
  brandName: { fr: 'Qadirin', ar: 'قادرين', en: 'Qadirin' },
  brandSub: {
    fr: 'Nous sommes capables · Open Data',
    ar: 'نحن قادرون · بيانات مفتوحة',
    en: 'We are capable · Open Data',
  },
  skipToContent: {
    fr: 'Aller au contenu principal',
    ar: 'انتقل إلى المحتوى الرئيسي',
    en: 'Skip to main content',
  },
  openDataNotice: {
    fr: '1 414 structures officielles issues de data.gov.ma (licence ODbL)',
    ar: '1 414 بنية رسمية مستخرجة من data.gov.ma (رخصة ODbL)',
    en: '1,414 official centers from data.gov.ma (ODbL license)',
  },
  readAloud: { fr: 'Lire à voix haute', ar: 'قراءة صوتية', en: 'Read aloud' },
  stopReading: { fr: 'Arrêter', ar: 'إيقاف', en: 'Stop' },
  contrast: { fr: 'Contraste élevé', ar: 'تباين عالٍ', en: 'High contrast' },
  textSize: { fr: 'Taille du texte', ar: 'حجم الخط', en: 'Text size' },
  switchAccount: { fr: 'Changer de compte', ar: 'تغيير الحساب', en: 'Switch account' },
  categories: {
    coaph: { fr: 'Centres COAPH (80)', ar: 'مراكز COAPH (80)', en: 'COAPH centers (80)' },
    handicap_assoc: { fr: 'Associations PSH (47)', ar: 'جمعيات الإعاقة (47)', en: 'Disability associations (47)' },
    mjcc: { fr: 'Maisons de jeunes MJCC (687)', ar: 'دور الشباب MJCC (687)', en: 'Youth centers MJCC (687)' },
    ofppt: { fr: 'OFPPT / ISTA (157)', ar: 'التكوين المهني OFPPT (157)', en: 'OFPPT / ISTA training (157)' },
    anapec: { fr: 'Agences ANAPEC (109)', ar: 'وكالات أنابيك (109)', en: 'ANAPEC agencies (109)' },
    entraide: { fr: 'Entraide Nationale (100)', ar: 'التعاون الوطني (100)', en: 'Entraide Nationale (100)' },
    hospital: { fr: 'Hôpitaux publics (184)', ar: 'المستشفيات العمومية (184)', en: 'Public hospitals (184)' },
    bts: { fr: 'Centres BTS 2026 (50)', ar: 'مؤسسات BTS 2026 (50)', en: 'BTS colleges 2026 (50)' },
  } as Record<StructureCategory, TrText>,
  roles: {
    jeune: {
      title: { fr: 'Jeune PSH (Hiba)', ar: 'شاب(ة) في وضعية إعاقة (هبة)', en: 'Young jobseeker (Hiba)' },
      desc: {
        fr: 'Droits, lieux proches, assistant vocal, passeport QR et signalement en 5 questions.',
        ar: 'الحقوق، الأماكن القريبة، المساعد الصوتي، جواز QR والتبليغ في 5 أسئلة.',
        en: 'Rights, nearby support, voice assistant, QR passport, and 5-question reporting.',
      },
      cta: { fr: 'Entrer sans inscription', ar: 'دخول مباشر بدون تسجيل', en: 'Enter without sign-up' },
    },
    employer: {
      title: { fr: 'Employeur / Entreprise', ar: 'الشركة / المشغّل', en: 'Employer / Company' },
      desc: {
        fr: 'Lire les passeports reçus, adapter un poste (Loi 10-03), publier une offre accessible.',
        ar: 'قراءة الجوازات الواردة، تكييف المناصب (قانون 10-03)، ونشر عرض شغل ولوج.',
        en: 'Review received passports, adapt jobs (Law 10-03), and post accessible roles.',
      },
      cta: { fr: 'Ouvrir l’espace employeur', ar: 'فتح حساب الشركة', en: 'Open employer portal' },
    },
    association: {
      title: { fr: 'Association / Centre COAPH', ar: 'الجمعية / مركز COAPH', en: 'Association / COAPH' },
      desc: {
        fr: 'Valider les signalements terrain (« déclaré » → « vérifié ») et suivre les demandes.',
        ar: 'التصديق الميداني على التبليغات («مصرّح به» ← «مؤكد») ومتابعة المرافقة.',
        en: 'Verify field reports ("reported" to "verified") and coordinate local support.',
      },
      cta: { fr: 'Ouvrir l’espace COAPH', ar: 'فتح حساب الجمعية', en: 'Open association portal' },
    },
    decider: {
      title: { fr: 'Décideur public', ar: 'صانع القرار العمومي', en: 'Policymaker' },
      desc: {
        fr: 'Zones blanches (Midelt, Tanger-Tétouan), RGPH 2024, concours et signaux anonymisés.',
        ar: 'المناطق البيضاء (ميدلت، طنجة-تطوان)، إحصاء 2024، المباريات والبيانات المجهولة.',
        en: 'Coverage gaps (Midelt, Tangier-Tetouan), Census 2024, quotas, and anonymous signals.',
      },
      cta: { fr: 'Ouvrir le tableau de bord', ar: 'فتح لوحة القرار', en: 'Open dashboard' },
    },
    opendata: {
      title: { fr: 'Système data.gov.ma', ar: 'نظام data.gov.ma', en: 'data.gov.ma System' },
      desc: {
        fr: 'Audit de synchronisation des 10 fichiers officiels et republication CSV/JSON (ODbL).',
        ar: 'مراقبة مزامنة الـ10 ملفات رسمية وإعادة النشر المفتوح (CSV/JSON ODbL).',
        en: 'Sync audit for 10 official datasets and ODbL CSV/JSON republication.',
      },
      cta: { fr: 'Ouvrir la console Open Data', ar: 'فتح وحدة البيانات المفتوحة', en: 'Open data console' },
    },
  } as Record<AccountRole, { title: TrText; desc: TrText; cta: TrText }>,
};
