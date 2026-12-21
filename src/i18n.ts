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
    fr: 'Nous sommes capables',
    ar: 'نحن قادرون',
    en: 'We are capable',
  },
  skipToContent: {
    fr: 'Aller au contenu principal',
    ar: 'انتقل إلى المحتوى الرئيسي',
    en: 'Skip to main content',
  },
  readAloud: { fr: 'Lire à voix haute', ar: 'قراءة صوتية', en: 'Read aloud' },
  stopReading: { fr: 'Arrêter', ar: 'إيقاف', en: 'Stop' },
  contrast: { fr: 'Contraste élevé', ar: 'تباين عالٍ', en: 'High contrast' },
  textSize: { fr: 'Taille du texte', ar: 'حجم الخط', en: 'Text size' },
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
      title: { fr: 'Mon espace', ar: 'فضائي الشخصي', en: 'My space' },
      desc: {
        fr: 'Droits, lieux proches, assistant vocal, passeport QR et signalement en 5 questions.',
        ar: 'الحقوق، الأماكن القريبة، المساعد الصوتي، جواز QR والتبليغ في 5 أسئلة.',
        en: 'Rights, nearby support, voice assistant, QR passport, and 5-question reporting.',
      },
    },
    employer: {
      title: { fr: 'Entreprise', ar: 'الشركة', en: 'Company' },
      desc: {
        fr: 'Lire les passeports reçus, adapter un poste (Loi 10-03), publier une offre accessible.',
        ar: 'قراءة الجوازات الواردة، تكييف المناصب (قانون 10-03)، ونشر عرض شغل ولوج.',
        en: 'Review received passports, adapt jobs (Law 10-03), and post accessible roles.',
      },
    },
    association: {
      title: { fr: 'Association ou centre COAPH', ar: 'جمعية أو مركز COAPH', en: 'Association or COAPH center' },
      desc: {
        fr: 'Vérifier sur le terrain les signalements d’accessibilité.',
        ar: 'التحقق ميدانيًا من التبليغات حول الولوجيات.',
        en: 'Check accessibility reports on site.',
      },
    },
    decider: {
      title: { fr: 'Ministère ou décideur public', ar: 'الوزارة أو صانع القرار', en: 'Ministry or policymaker' },
      desc: {
        fr: 'Suivre les besoins par région et prioriser les projets.',
        ar: 'تتبع الحاجيات حسب الجهات وتحديد أولويات المشاريع.',
        en: 'Track needs by region and prioritise projects.',
      },
    },
    opendata: {
      title: { fr: 'Gestion des données ouvertes', ar: 'تدبير البيانات المفتوحة', en: 'Open data management' },
      desc: {
        fr: 'Contrôler les 10 fichiers officiels et exporter les données.',
        ar: 'مراقبة الملفات الرسمية العشرة وتصدير البيانات.',
        en: 'Check the 10 official datasets and export data.',
      },
    },
  } as Record<AccountRole, { title: TrText; desc: TrText }>,
};
